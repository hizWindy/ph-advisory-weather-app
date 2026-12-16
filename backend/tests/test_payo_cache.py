from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from threading import Event
from unittest.mock import Mock
from zoneinfo import ZoneInfo
import pytest
from app.ai.cache import PayoCache
from app.ai.backup import backup_payo
from scripts.run_payo_results_w2 import load_sample_cases

@pytest.fixture
def setup_cache():
    clocks = {'mono': 0., 'wall': datetime(2026,12,14,9,tzinfo=ZoneInfo('Asia/Manila'))}
    cache = PayoCache(clock=lambda: clocks['mono'],wall_clock=lambda: clocks['wall'])
    facts = load_sample_cases(case_numbers=['11'])[0].facts
    gen = Mock(side_effect=lambda f: {'payo':backup_payo(f,f['language']), 'message_source':'ai'})
    return cache, facts, gen, clocks

def test_second_identical_call_no_generation_and_copy(setup_cache):
    cache, facts, gen, _ = setup_cache
    first = cache.get_or_create(facts,gen)
    second = cache.get_or_create(facts,gen)
    assert first == second and gen.call_count == 1
    first['payo'] = 'modified'
    assert cache.get_or_create(facts,gen) == second

@pytest.mark.parametrize('field,value', [('city','Cebu'),('date','2026-12-15'),('language','english'),('leave_time','07:30'),('return_time','18:30'),('heat_level','Delikado'),('rain_chance_by_hour',[])])
def test_key_separation(setup_cache,field,value):
    cache,facts,gen,_ = setup_cache
    cache.get_or_create(facts,gen)
    cache.get_or_create({**facts,field:value},gen)
    assert gen.call_count == 2

def test_expiry_exactly_one_hour(setup_cache):
    cache,facts,gen,clocks=setup_cache
    cache.get_or_create(facts,gen)
    clocks['mono']=3599
    cache.get_or_create(facts,gen)
    assert gen.call_count == 1
    clocks['mono']=3600
    cache.get_or_create(facts,gen)
    assert gen.call_count == 2

def test_hour_rollover_invalidates_even_before_ttl(setup_cache):
    cache,facts,gen,clocks=setup_cache
    cache.get_or_create(facts,gen)
    clocks['wall'] += timedelta(hours=1)
    cache.get_or_create(facts,gen)
    assert gen.call_count == 2

def test_backup_source_preserved(setup_cache):
    cache,facts,gen,_=setup_cache
    gen.side_effect=lambda f: {'payo':backup_payo(f,f['language']),'message_source':'backup'}
    assert cache.get_or_create(facts,gen)['message_source']=='backup'
    assert cache.get_or_create(facts,gen)['message_source']=='backup'
    assert gen.call_count==1

def test_errors_not_cached(setup_cache):
    cache,facts,gen,_=setup_cache
    bad=Mock(side_effect=RuntimeError('offline'))
    with pytest.raises(RuntimeError): cache.get_or_create(facts,bad)
    cache.get_or_create(facts,gen)
    assert gen.call_count==1

def test_invalid_result_not_cached(setup_cache):
    cache,facts,gen,_=setup_cache
    with pytest.raises(ValueError): cache.get_or_create(facts,lambda f:{'payo':'','message_source':'ai'})
    cache.get_or_create(facts,gen)
    assert gen.call_count==1

def test_bounded_entries(setup_cache):
    _,facts,gen,clocks=setup_cache
    cache=PayoCache(max_entries=1,clock=lambda: clocks['mono'],wall_clock=lambda: clocks['wall'])
    cache.get_or_create(facts,gen)
    cache.get_or_create({**facts,'language':'english'},gen)
    cache.get_or_create(facts,gen)
    assert gen.call_count==3

def test_parallel_identical_requests_share_generation(setup_cache):
    cache,facts,gen,_=setup_cache
    entered,release=Event(),Event()
    def slow(f):
        entered.set()
        assert release.wait(2)
        return gen(f)
    with ThreadPoolExecutor(max_workers=2) as pool:
        first=pool.submit(cache.get_or_create,facts,slow)
        assert entered.wait(2)
        second=pool.submit(cache.get_or_create,facts,slow)
        release.set()
        assert first.result(timeout=2)==second.result(timeout=2)
    assert gen.call_count==1


def test_benchmark_equal_workloads_and_generation_counts():
    from scripts.benchmark_payo_cache import benchmark
    facts = load_sample_cases(case_numbers=['11'])[0].facts
    generate = lambda f: {'payo':backup_payo(f,f['language']),'message_source':'ai'}
    before=benchmark([facts],generate,cached=False)
    after=benchmark([facts],generate,cached=True)
    assert len(before['records']) == len(after['records']) == 2
    assert before['calls']==2 and before['hits']==0
    assert after['calls']==1 and after['hits']==1


def test_resolved_travel_dates_separate_identical_facts(setup_cache):
    cache, facts, gen, _ = setup_cache
    cache.get_or_create(facts, gen, travel_dates=("2026-11-16", "2026-11-17"))
    cache.get_or_create(facts, gen, travel_dates=("2026-11-16", "2026-11-17"))
    cache.get_or_create(facts, gen, travel_dates=("2026-11-16", "2026-11-18"))
    assert gen.call_count == 2
