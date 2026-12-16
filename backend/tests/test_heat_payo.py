from types import SimpleNamespace
import pytest
from app.ai import payo
from app.ai.backup import backup_payo
from app.ai.fact_check import check_payo, get_payo_check_issues, has_heat_tip
from scripts.run_payo_results_w2 import load_sample_cases

@pytest.mark.parametrize('text', ['Bring water. Stay in the shade.', 'Drink plenty of water.', 'Avoid the noon sun.', 'Stay hydrated.', 'Magbaon ng tubig.', 'Uminom ng tubig.', 'Lumilim kapag nasa labas.', 'Iwasan ang tirik na araw.', "Don't forget to drink water."])
def test_recognizes_actionable_tip(text):
    assert has_heat_tip(text)

@pytest.mark.parametrize('text', ['It is hot. Bring an umbrella for rain.', 'Mag-ingat sa init. Magdala ng payong.', 'Do not drink water.', 'Never bring water.', 'Huwag uminom ng tubig.', 'Water is available. It is hot.', 'Do not stay in the shade.', 'Drink no water.', 'Bring no water.', 'Stay without shade.'])
def test_missing_or_negated_tip(text):
    assert not has_heat_tip(text)

@pytest.mark.parametrize('level', ['Mag-ingat', 'Delikado'])
@pytest.mark.parametrize('lang', ['taglish','english'])
def test_heat_required_and_backup_passes(level, lang):
    facts = {**load_sample_cases()[0].facts, 'heat_level': level, 'language': lang}
    bad = 'It is hot. Check the forecast.' if lang == 'english' else 'Mainit ngayon. I-check ang forecast.'
    assert not check_payo(bad, facts)
    assert any('heat safety tip' in i for i in get_payo_check_issues(bad, facts))
    assert check_payo(backup_payo(facts, lang), facts)
    class Fake:
        def invoke(self, messages):
            return SimpleNamespace(content=bad,response_metadata={'finish_reason':'stop'})
    assert payo.make_payo(facts, model=Fake())['message_source'] == 'backup'

@pytest.mark.parametrize('secondary_valid', [True,False])
def test_heat_check_routes_to_secondary_then_backup(monkeypatch, secondary_valid):
    facts = {**load_sample_cases()[0].facts,'heat_level':'Delikado','language':'english'}
    monkeypatch.setenv('PAYO_PRIMARY_MODEL','test/primary')
    monkeypatch.setenv('PAYO_SECONDARY_MODEL','test/secondary')
    calls = []
    def build(name):
        calls.append(name)
        text = 'It is dangerously hot. Bring water.' if name == 'test/secondary' and secondary_valid else 'It is hot. Check the forecast.'
        return SimpleNamespace(invoke=lambda messages: SimpleNamespace(content=text,response_metadata={'finish_reason':'stop'}))
    monkeypatch.setattr(payo,'_build_model',build)
    result = payo.make_payo(facts)
    assert calls == ['test/primary','test/secondary']
    assert result['message_source'] == ('ai' if secondary_valid else 'backup')
    assert has_heat_tip(result['payo'])


def test_ok_heat_does_not_require_tip():
    facts = {**load_sample_cases()[0].facts,'heat_level':'OK'}
    assert check_payo('Check the forecast. Bring an umbrella if needed.', facts)

@pytest.mark.parametrize('case', load_sample_cases(case_numbers=['01','04','07','13','15']),ids=['01','04','07','13','15'])
def test_five_review_cases_backup_bilingual(case):
    for lang in ('taglish','english'):
        facts = {**case.facts,'language':lang}
        assert has_heat_tip(backup_payo(facts,lang))
        assert check_payo(backup_payo(facts,lang),facts)


@pytest.mark.parametrize('case', load_sample_cases(case_numbers=['01','04','07','13','15']),ids=['01','04','07','13','15'])
def test_expected_heat_examples_pass_gate(case):
    from tests.test_alis_uwi_payo import expected
    for lang in ('taglish','english'):
        facts = {**case.facts,'language':lang}
        text = expected(case,lang)
        assert has_heat_tip(text), (case.number, lang, text)
        assert check_payo(text,facts), (case.number,lang,get_payo_check_issues(text,facts))
