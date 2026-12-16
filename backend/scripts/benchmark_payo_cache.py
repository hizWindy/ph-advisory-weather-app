"""Compare equal workloads before/after caching; offline by default.

Run from backend. --live calls the configured real AI chain and costs money.
Each selected case/language is requested twice in each phase. Do not run other
OpenRouter traffic on the same key during the live run if measuring billing.
"""
from __future__ import annotations

import argparse
from datetime import datetime
import logging
from pathlib import Path
from statistics import mean
import sys
import time
from types import SimpleNamespace
from zoneinfo import ZoneInfo

from app.ai.cache import PayoCache
from app.ai.backup import backup_payo
from app.ai.payo import make_payo
from scripts.run_payo_results_w2 import load_sample_cases

ROOT = Path(__file__).resolve().parents[2]
ZONE = ZoneInfo('Asia/Manila')


def timestamp():
    return datetime.now(ZONE).isoformat(timespec='seconds')


def benchmark(facts_list, generator, *, cached, delay_seconds=0):
    cache = PayoCache()
    records = []
    generation_calls = 0
    def counted(facts):
        nonlocal generation_calls
        generation_calls += 1
        return generator(facts)
    started = timestamp()
    for facts in facts_list:
        for repeat in (1, 2):
            previous = generation_calls
            began = time.perf_counter()
            result = cache.get_or_create(facts, counted) if cached else counted(facts)
            elapsed = time.perf_counter()-began
            records.append((repeat, elapsed, result['message_source'], generation_calls == previous))
            if delay_seconds and generation_calls != previous:
                time.sleep(delay_seconds)
    return {'start': started, 'end':timestamp(), 'records':records, 'calls':generation_calls,
            'avg':mean(r[1] for r in records), 'repeat_avg':mean(r[1] for r in records if r[0]==2),
            'hits':sum(r[3] for r in records), 'backup':sum(r[2]=='backup' for r in records)}


def offline_generator(facts):
    class Fake:
        def invoke(self, messages):
            time.sleep(0.015)  # controlled simulation only, not provider latency
            return SimpleNamespace(content=backup_payo(facts,facts['language']),response_metadata={'finish_reason':'stop'})
    return make_payo(facts,model=Fake())


def build_report(before, after, *, live):
    n = len(before['records'])
    pct = (1-after['avg']/before['avg'])*100 if before['avg'] else 0
    mode = 'LIVE: configured production AI chain' if live else 'OFFLINE: injected fake model, artificial 15 ms generation delay; no API calls'
    return f'''# Payo cache results — Week 3 (Ticket #85)

**Mode:** {mode}

**Workload:** Cases 01, 04, 07, 13 and 15, each in Taglish and English, two consecutive requests for each identical fact set per phase. {n} requests before and {n} after; separate cold cache for the after phase. No forecast-network retrieval in the timed region; this measures payo generation/cache service time, not full HTTP latency. Pacing is excluded. Actual provider calls can exceed generation invocations because of failover.

| Metric | Before: uncached | After: cached |
|---|---:|---:|
| Payo requests | {n} | {n} |
| Generation invocations | {before['calls']} | {after['calls']} |
| Cache hits (no generation) | {before['hits']} | {after['hits']} |
| Backup-source responses | {before['backup']} | {after['backup']} |
| Average time per payo | {before['avg']:.6f}s | {after['avg']:.6f}s |
| Average second-request time | {before['repeat_avg']:.6f}s | {after['repeat_avg']:.6f}s |
| Actual total provider cost (USD) | {'Pending: Activity' if live else 'N/A (no provider calls)'} | {'Pending: Activity' if live else 'N/A (no provider calls)'} |
| Average actual cost per payo (USD) | {'Pending: total / '+str(n) if live else 'N/A (simulated)'} | {'Pending: total / '+str(n) if live else 'N/A (simulated)'} |

Measured mean service-time reduction: {pct:.2f}%. Generation invocation reduction: {100*(1-after['calls']/before['calls']):.2f}%.

## Activity reconciliation windows (Manila, +08:00)

- Before: {before['start']} through {before['end']}
- After: {after['start']} through {after['end']}

For a live run, use OpenRouter Activity filtered to the test key/models and each phase, include charges for failed/secondary attempts if billed, then enter both total costs and divide by {n} delivered payos per phase. If the phases have ambiguous overlapping activity, use per-request identifiers/activity export or repeat with distinct dedicated measurement keys. Cached hits have no model calls; the actual paid cost reduction must come from billing, not the invocation percentage. Offline mode cannot establish live latency or cost.

## Review

- [ ] Live before/after latency and actual cost verified.
- [ ] Second identical HTTP request confirmed with no AI call.
- [ ] Fredelina reviewed cache/facts/API behavior.
- [ ] Khair reviewed the PR.

The cache is process-local, bounded to 512 entries, expires at one hour or earlier when the Manila hour changes, and invalidates when facts change. Both AI and backup results are cached (a repeated identical backup may delay an AI retry until expiry). Forecast retrieval still runs before the cache lookup. Multiple workers have independent caches.
'''


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live',action='store_true',help='Use paid production AI calls; otherwise simulated')
    parser.add_argument('--output',type=Path,default=None)
    parser.add_argument('--delay-seconds',type=float,default=3.2)
    args=parser.parse_args()
    if args.delay_seconds<0: parser.error('delay must be nonnegative')
    logging.basicConfig(level=logging.WARNING,stream=sys.stdout,force=True)
    logging.getLogger('app.ai.payo').setLevel(logging.INFO)
    logging.getLogger('app.ai.cache').setLevel(logging.INFO)
    facts_list=[{**c.facts,'language':lang} for c in load_sample_cases(case_numbers=['01','04','07','13','15']) for lang in ('taglish','english')]
    path=args.output or ROOT/'docs'/('payo-results-w3.md' if args.live else 'payo-results-w3-offline.md')
    if args.live:
        from dotenv import load_dotenv
        from app.ai.payo import ENV_FILE
        import os
        load_dotenv(ENV_FILE,override=False)
        if not os.getenv('OPENROUTER_API_KEY','').strip(): parser.error('OPENROUTER_API_KEY is required for --live')
    generate=make_payo if args.live else offline_generator
    delay=args.delay_seconds if args.live else 0
    print('BEFORE phase',flush=True)
    before=benchmark(facts_list,generate,cached=False,delay_seconds=delay)
    print('AFTER phase',flush=True)
    after=benchmark(facts_list,generate,cached=True,delay_seconds=delay)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(build_report(before,after,live=args.live),encoding='utf-8')
    print(f'Report: {path}; generation invocations {before["calls"]} -> {after["calls"]}; cache hits={after["hits"]}')
    if after['hits'] != len(facts_list):
        print('Unexpected hit count: check hour rollover or cache behavior and rerun at a stable time.')
        return 1
    if args.live and (before['backup'] or after['backup']):
        print('Warning: backup outputs occurred; investigate before interpreting paid-model cost/latency.')
        return 1
    return 0

if __name__=='__main__':
    raise SystemExit(main())
