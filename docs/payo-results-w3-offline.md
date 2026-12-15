# Payo cache results — Week 3 (Ticket #85)

**Mode:** OFFLINE: injected fake model, artificial 15 ms generation delay; no API calls

**Workload:** Cases 01, 04, 07, 13 and 15, each in Taglish and English, two consecutive requests for each identical fact set per phase. 20 requests before and 20 after; separate cold cache for the after phase. No forecast-network retrieval in the timed region; this measures payo generation/cache service time, not full HTTP latency. Pacing is excluded. Actual provider calls can exceed generation invocations because of failover.

| Metric | Before: uncached | After: cached |
|---|---:|---:|
| Payo requests | 20 | 20 |
| Generation invocations | 20 | 10 |
| Cache hits (no generation) | 0 | 10 |
| Backup-source responses | 0 | 0 |
| Average time per payo | 0.017588s | 0.008721s |
| Average second-request time | 0.017180s | 0.000238s |
| Actual total provider cost (USD) | N/A (no provider calls) | N/A (no provider calls) |
| Average actual cost per payo (USD) | N/A (simulated) | N/A (simulated) |

Measured mean service-time reduction: 50.41%. Generation invocation reduction: 50.00%.

## Activity reconciliation windows (Manila, +08:00)

- Before: 2026-12-15T11:27:55+08:00 through 2026-12-15T11:27:56+08:00
- After: 2026-12-15T11:27:56+08:00 through 2026-12-15T11:27:56+08:00

For a live run, use OpenRouter Activity filtered to the test key/models and each phase, include charges for failed/secondary attempts if billed, then enter both total costs and divide by 20 delivered payos per phase. If the phases have ambiguous overlapping activity, use per-request identifiers/activity export or repeat with distinct dedicated measurement keys. Cached hits have no model calls; the actual paid cost reduction must come from billing, not the invocation percentage. Offline mode cannot establish live latency or cost.

## Review

- [ ] Live before/after latency and actual cost verified.
- [ ] Second identical HTTP request confirmed with no AI call.
- [ ] Fredelina reviewed cache/facts/API behavior.
- [ ] Khair reviewed the PR.

The cache is process-local, bounded to 512 entries, expires at one hour or earlier when the Manila hour changes, and invalidates when facts change. Both AI and backup results are cached (a repeated identical backup may delay an AI retry until expiry). Forecast retrieval still runs before the cache lookup. Multiple workers have independent caches.
