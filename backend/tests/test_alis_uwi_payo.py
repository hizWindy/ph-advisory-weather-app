import json
import re
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.ai.backup import backup_payo
from app.ai.fact_check import check_payo
from app.ai.payo import load_system_prompt, make_payo, validate_facts
from scripts.run_payo_results_w2 import load_sample_cases

NUMBERS = ['11', '12', '13', '14']
CASES = load_sample_cases(case_numbers=NUMBERS)
SAMPLES = Path(__file__).resolve().parents[1] / 'ai' / 'samples.md'


def expected(case, lang):
    section = re.split(r'(?=^## Case \d+)', SAMPLES.read_text(encoding='utf-8'), flags=re.M)
    section = next(s for s in section if s.startswith('## Case ' + case.number))
    label = 'Taglish' if lang == 'taglish' else 'English'
    return json.loads(re.search(r'### ' + label + r' payo out.*?```json\s*(.*?)```', section, re.S).group(1))['payo']


@pytest.mark.parametrize('case', CASES, ids=NUMBERS)
@pytest.mark.parametrize('lang', ['taglish', 'english'])
def test_four_cases_real_service_with_injected_model_and_backup(case, lang):
    facts = {**case.facts, 'language': lang}
    validate_facts(facts)
    answer = expected(case, lang)
    class Fake:
        def invoke(self, messages):
            assert json.loads(messages[1][1].split('FACTS (JSON):\n')[1]) == facts
            assert 'Alis-Uwi' in messages[0][1]
            return SimpleNamespace(content=answer, response_metadata={'finish_reason': 'stop'})
    assert make_payo(facts, model=Fake()) == {'payo': answer, 'message_source': 'ai'}
    fallback = backup_payo(facts, lang)
    assert check_payo(fallback, facts)
    assert len(re.findall(r'[.!?]+(?=\s|$)', fallback)) == 2
    labels = {'11': ('7 AM','6 PM'), '12': ('7:30 AM','6:15 PM'), '13': ('8 AM','5 PM'), '14': ('7 AM','6 PM')}
    assert all(label in fallback for label in labels[case.number])
    if case.number == '14':
        assert ('unavailable' if lang == 'english' else 'wala') in fallback.lower()


@pytest.mark.parametrize('lang', ['taglish','english'])
def test_both_travel_forecasts_missing(lang):
    facts = {**CASES[0].facts, 'language': lang, 'rain_chance_at_leave_percent': None,
             'rain_chance_at_return_percent': None, 'is_rainy_at_leave': None,
             'is_rainy_at_return': None, 'rain_chance_by_hour': []}
    result = backup_payo(facts,lang)
    assert '7 AM' in result and '6 PM' in result
    assert check_payo(result,facts)
    assert 'unavailable' in result if lang == 'english' else 'Wala pang' in result


def test_default_runner_preserves_week_two_cases():
    assert len(load_sample_cases()) == 10
    assert [c.number for c in CASES] == NUMBERS
    assert 'null rain data' in load_system_prompt()
    with pytest.raises(ValueError):
        load_sample_cases(case_numbers=['99'])
