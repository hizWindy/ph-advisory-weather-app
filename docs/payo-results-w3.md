# Payo cache results — Week 3 (Ticket #85)

**Mode:** LIVE: configured production AI chain

**Workload:** Cases 01, 04, 07, 13 and 15, each in Taglish and English, two consecutive requests for each identical fact set per phase. 20 requests before and 20 after; separate cold cache for the after phase. No forecast-network retrieval in the timed region; this measures payo generation/cache service time, not full HTTP latency. Pacing is excluded. Actual provider calls can exceed generation invocations because of failover.

| Metric | Before: uncached | After: cached |
|---|---:|---:|
| Payo requests | 20 | 20 |
| Generation invocations | 20 | 10 |
| Cache hits (no generation) | 0 | 10 |
| Backup-source responses | 9 | 16 |
| Average time per payo | 1.308438s | 0.245636s |
| Average second-request time | 1.124896s | 0.000372s |
| Actual total provider cost (USD) | Pending: Activity | Pending: Activity |
| Average actual cost per payo (USD) | Pending: total / 20 | Pending: total / 20 |

Measured mean service-time reduction: 81.23%. Generation invocation reduction: 50.00%.

## Activity reconciliation windows (Manila, +08:00)

- Before: 2026-12-15T13:44:27+08:00 through 2026-12-15T13:49:53+08:00
- After: 2026-12-15T13:49:53+08:00 through 2026-12-15T13:52:28+08:00

For a live run, use OpenRouter Activity filtered to the test key/models and each phase, include charges for failed/secondary attempts if billed, then enter both total costs and divide by 20 delivered payos per phase. If the phases have ambiguous overlapping activity, use per-request identifiers/activity export or repeat with distinct dedicated measurement keys. Cached hits have no model calls; the actual paid cost reduction must come from billing, not the invocation percentage. Offline mode cannot establish live latency or cost.

## Live HTTP Endpoint Cache Verification

Endpoint: `/payo`

Test parameters:
- City: Manila
- Language: Taglish
- Departure: 07:30
- Return: 18:15

| Metric | First Request | Second Request |
|---|---:|---:|
| HTTP response time | 3.2278103 seconds | 1.0397998 seconds |
| Response source | backup | backup |
| Cache behavior | Miss | Hit |
| New generation invocation | No | No |

Identical response text: True

Observed HTTP latency reduction: 67.79%

The HTTP measurements include weather forecast retrieval and other endpoint processing. They are separate from the controlled payo service benchmark.

The cache-hit and generation logs were inspected to determine whether the repeated request reused the existing payo without another generation invocation.

## Review

- [ ] Live before/after latency and actual cost verified.
- [ ] Second identical HTTP request confirmed with no AI call.
- [ ] Fredelina reviewed cache/facts/API behavior.
- [ ] Khair reviewed the PR.

The cache is process-local, bounded to 512 entries, expires at one hour or earlier when the Manila hour changes, and invalidates when facts change. Both AI and backup results are cached (a repeated identical backup may delay an AI retry until expiry). Forecast retrieval still runs before the cache lookup. Multiple workers have independent caches.
