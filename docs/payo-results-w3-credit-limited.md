# Payo cache results — Week 3 (Ticket #85)

**Mode:** LIVE: configured production AI chain

**Workload:** Cases 01, 04, 07, 13 and 15, each in Taglish and English, two consecutive requests for each identical fact set per phase. 20 requests before and 20 after; separate cold cache for the after phase. No forecast-network retrieval in the timed region; this measures payo generation/cache service time, not full HTTP latency. Pacing is excluded. Actual provider calls can exceed generation invocations because of failover.

| Metric | Before: uncached | After: cached |
|---|---:|---:|
| Payo requests | 20 | 20 |
| Generation invocations | 20 | 10 |
| Cache hits (no generation) | 0 | 10 |
| Backup-source responses | 4 | 10 |
| Average time per payo | 2.066281s | 0.571181s |
| Average second-request time | 2.008576s | 0.000358s |
| Actual total provider cost (USD) | Pending: Activity | Pending: Activity |
| Average actual cost per payo (USD) | Pending: total / 20 | Pending: total / 20 |

Measured mean service-time reduction: 72.36%. Generation invocation reduction: 50.00%.

## Activity reconciliation windows (Manila, +08:00)

- Before: 2026-12-15T11:46:33+08:00 through 2026-12-15T11:49:14+08:00
- After: 2026-12-15T11:49:14+08:00 through 2026-12-15T11:50:26+08:00

For a live run, use OpenRouter Activity filtered to the test key/models and each phase, include charges for failed/secondary attempts if billed, then enter both total costs and divide by 20 delivered payos per phase. If the phases have ambiguous overlapping activity, use per-request identifiers/activity export or repeat with distinct dedicated measurement keys. Cached hits have no model calls; the actual paid cost reduction must come from billing, not the invocation percentage. Offline mode cannot establish live latency or cost.

## Credit-Limited Benchmark Observations

The live benchmark completed all 40 payo requests. Generation invocations decreased from 20 without caching to 10 with caching, representing a 50% reduction for the tested workload. All ten repeated requests successfully retrieved cached advice.

| Metric | Before Cache | After Cache |
|---|---:|---:|
| Completed requests | 20 | 20 |
| Generation invocations | 20 | 10 |
| Successful new AI generations | 16 | 5 |
| Payment-related generation failures | 4 | 5 |
| AI-sourced responses | 16 | 10 |
| Backup-sourced responses | 4 | 10 |
| Cache hits | 0 | 10 |

OpenRouter intermittently returned PaymentRequiredResponseError (HTTP 402) due to insufficient available credits considering in-flight requests. The application successfully recovered through the local backup function.

The results verify cache functionality and graceful fallback behavior under provider credit restrictions. However, because the two benchmark phases contained different proportions of AI-generated and backup responses, their measured latency and provider costs cannot isolate the effect of caching.

A clean live benchmark with sufficient available credits is required for a more reliable AI latency and cost comparison.

## Review

- [ ] Live before/after latency and actual cost verified.
- [ ] Second identical HTTP request confirmed with no AI call.
- [ ] Fredelina reviewed cache/facts/API behavior.
- [ ] Khair reviewed the PR.

The cache is process-local, bounded to 512 entries, expires at one hour or earlier when the Manila hour changes, and invalidates when facts change. Both AI and backup results are cached (a repeated identical backup may delay an AI retry until expiry). Forecast retrieval still runs before the cache lookup. Multiple workers have independent caches.
