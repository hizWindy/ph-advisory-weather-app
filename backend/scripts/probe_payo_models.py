"""Opt-in live model availability and canonical payo probe; no secrets printed."""
import argparse
import logging
import os
import sys
import time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import httpx
from dotenv import load_dotenv
from app.ai import payo
from scripts.run_payo_results_w2 import load_sample_cases

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', nargs='+')
    parser.add_argument('--live', action='store_true', help='Make one paid or free generation per model and language')
    args = parser.parse_args()
    load_dotenv(payo.ENV_FILE)
    key = os.getenv('OPENROUTER_API_KEY', '').strip()
    if not key:
        print('Missing OPENROUTER_API_KEY'); return 2
    logging.basicConfig(level=logging.INFO)
    try:
        r = httpx.get('https://openrouter.ai/api/v1/models', timeout=10)
        r.raise_for_status()
        ids = {m['id'] for m in r.json()['data']}
    except Exception as exc:
        print('Catalog check failed:', type(exc).__name__); return 2
    failed = False
    for name in args.models:
        print(f'{name}: catalog_present={name in ids}', flush=True)
        if not args.live: continue
        for language in ('taglish','english'):
            facts = dict(load_sample_cases()[0].facts, language=language)
            start = time.monotonic()
            try:
                os.environ["PAYO_PRIMARY_MODEL"] = name
                model = payo._build_model(name)
                result = payo.make_payo(facts, model=model)
                print(f'{name} {language}: {result["message_source"]}, {time.monotonic()-start:.2f}s: {result["payo"]}', flush=True)
                failed |= result['message_source'] != 'ai'
            except Exception as exc:
                print(f'{name}: {type(exc).__name__}: {payo._safe_error_detail(exc)}'); failed = True
            time.sleep(3.2)
    return int(failed)
if __name__ == '__main__':
    raise SystemExit(main())
