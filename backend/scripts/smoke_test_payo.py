"""Make three real sample payo calls through the configured OpenRouter model.

Run from backend/: python scripts/smoke_test_payo.py
This script uses the real OPENROUTER_API_KEY in backend/.env and makes API calls.
"""

from __future__ import annotations

import json
import logging
import re
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.ai.payo import make_payo

SAMPLES_FILE = BACKEND_DIR / "ai" / "samples.md"


def load_first_three_facts() -> list[dict]:
    if not SAMPLES_FILE.is_file():
        raise FileNotFoundError(f"Ticket #28 samples file not found: {SAMPLES_FILE}")

    text = SAMPLES_FILE.read_text(encoding="utf-8")
    sections = re.split(r"(?=^## Case \d+)", text, flags=re.MULTILINE)
    facts_list: list[dict] = []
    for section in sections:
        match = re.search(r"### Facts in\s*```json\s*(.*?)\s*```", section, re.DOTALL)
        if match:
            facts_list.append(json.loads(match.group(1)))
        if len(facts_list) == 3:
            break
    if len(facts_list) != 3:
        raise ValueError("Expected at least three JSON sample inputs in samples.md")
    return facts_list


def main() -> int:
    logging.basicConfig(
        level=logging.WARNING,
        stream=sys.stdout,
        force=True,
    )
    logging.getLogger("app.ai.payo").setLevel(logging.INFO)

    samples = load_first_three_facts()
    for index, facts in enumerate(samples, start=1):
        print(f"\n--- Sample {index}: {facts['city']} / {facts['language']} ---")
        result = make_payo(facts)
        if not isinstance(result, dict) or not result.get("payo"):
            print("FAILED: make_payo() did not return a payo result.")
            return 1
        print(f"Source: {result.get('message_source')}")
        print(result["payo"])
    print("\nAll three samples returned a payo (AI or local backup).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
