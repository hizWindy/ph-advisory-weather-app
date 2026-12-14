from types import SimpleNamespace
import pytest
from app.ai import payo
from scripts.run_payo_results_w2 import load_sample_cases

@pytest.mark.parametrize('first,second,expected', [('error','valid','ai'),('invalid','valid','ai'),('error','error','backup'),('valid','error','ai')])
def test_chain(monkeypatch, first, second, expected):
    facts = load_sample_cases()[0].facts.copy()
    facts['language'] = 'english'
    calls = []
    monkeypatch.setenv('PAYO_PRIMARY_MODEL','test/primary')
    monkeypatch.setenv('PAYO_SECONDARY_MODEL','test/secondary')
    monkeypatch.setattr(payo,'load_dotenv',lambda **kw: None)
    def build(name):
        calls.append(name)
        outcome = first if name == 'test/primary' else second
        def invoke(messages):
            if outcome == 'error': raise RuntimeError('simulated 404')
            return SimpleNamespace(content='Bring water. Check the forecast before heading out.' if outcome == 'valid' else 'Incomplete', response_metadata={'finish_reason':'stop'})
        return SimpleNamespace(invoke=invoke)
    monkeypatch.setattr(payo,'_build_model',build)
    assert payo.make_payo(facts)['message_source'] == expected
    assert len(calls) == (1 if first == 'valid' else 2)

def test_endpoint_uses_canonical_service():
    from app import main
    assert main.make_payo is payo.make_payo
