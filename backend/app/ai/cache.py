"""Bounded, process-local one-hour payo cache (Ticket #85)."""
from __future__ import annotations

from collections import OrderedDict
from concurrent.futures import Future
from datetime import datetime
import hashlib
import json
import logging
from threading import Lock
import time
from typing import Any, Callable, Mapping
from zoneinfo import ZoneInfo

from app.ai.payo import validate_facts

logger = logging.getLogger(__name__)
MANILA = ZoneInfo("Asia/Manila")


class PayoCache:
    """Cache validated AI/backup results, never exceptions or partial results.

    City, forecast date, current Manila hour, language and both travel times
    and resolved travel dates separate requests. A fingerprint of all facts prevents advice from being
    reused for a changed forecast. TTL is measured from generation completion.
    Concurrent identical misses share one generation within this process.
    """
    def __init__(self, *, ttl_seconds: float = 3600, max_entries: int = 512,
                 clock: Callable[[], float] = time.monotonic,
                 wall_clock: Callable[[], datetime] | None = None):
        if ttl_seconds <= 0 or max_entries < 1:
            raise ValueError("ttl_seconds and max_entries must be positive")
        self.ttl_seconds = ttl_seconds
        self.max_entries = max_entries
        self._clock = clock
        self._wall_clock = wall_clock or (lambda: datetime.now(MANILA))
        self._entries: OrderedDict[tuple, tuple[float, dict[str, str]]] = OrderedDict()
        self._inflight: dict[tuple, Future] = {}
        self._lock = Lock()

    def _key(self, facts: Mapping[str, Any],
             travel_dates: tuple[str | None, str | None] | None = None) -> tuple:
        snapshot = dict(facts)
        snapshot['city'] = facts['city'].strip().casefold()
        fingerprint = hashlib.sha256(json.dumps(snapshot, sort_keys=True, ensure_ascii=False,
                                                separators=(',', ':'), allow_nan=False).encode()).hexdigest()
        hour = self._wall_clock().astimezone(MANILA).strftime('%Y-%m-%dT%H')
        return (snapshot['city'], facts['date'], hour, facts['language'],
                facts['leave_time'], facts['return_time'], travel_dates, fingerprint)

    def get_or_create(self, facts: Mapping[str, Any],
                      generate: Callable[[Mapping[str, Any]], dict[str, str]], *,
                      travel_dates: tuple[str | None, str | None] | None = None) -> dict[str, str]:
        validate_facts(facts)
        key = self._key(facts, travel_dates)
        with self._lock:
            now = self._clock()
            for expired in [k for k, (until, _) in self._entries.items() if until <= now]:
                del self._entries[expired]
            entry = self._entries.get(key)
            if entry is not None:
                self._entries.move_to_end(key)
                logger.info('Payo cache hit')
                return dict(entry[1])
            future = self._inflight.get(key)
            owner = future is None
            if owner:
                future = Future()
                self._inflight[key] = future
        if not owner:
            logger.info('Payo cache shared in-flight request')
            return dict(future.result())
        logger.info('Payo cache miss')
        try:
            result = generate(facts)
            if (not isinstance(result, Mapping) or not isinstance(result.get('payo'), str)
                    or not result['payo'].strip() or result.get('message_source') not in {'ai', 'backup'}):
                raise ValueError('Cannot cache an invalid payo response')
            saved = {'payo': result['payo'], 'message_source': result['message_source']}
            with self._lock:
                self._entries[key] = (self._clock() + self.ttl_seconds, saved)
                self._entries.move_to_end(key)
                while len(self._entries) > self.max_entries:
                    self._entries.popitem(last=False)
                self._inflight.pop(key)
                future.set_result(saved)
            return dict(saved)
        except BaseException as exc:
            with self._lock:
                self._inflight.pop(key, None)
                future.set_exception(exc)
            raise
