import json
import unittest
from pathlib import Path

from ai.try_models import (
    DEFAULT_SAMPLE_IDS,
    PROMPT_FILE,
    SAMPLES_FILE,
    extract_system_prompt_and_examples,
    find_unsupported_numbers,
    parse_sample_cases,
)
from app.ai.payo import validate_facts


class TryModelsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.prompt = extract_system_prompt_and_examples(PROMPT_FILE.read_text(encoding="utf-8"))
        cls.samples = parse_sample_cases(SAMPLES_FILE.read_text(encoding="utf-8"))

    def test_prompt_contains_system_instructions_and_taglish_examples(self):
        self.assertIn("class or work suspensions", self.prompt)
        self.assertIn("PAGASA", self.prompt)
        self.assertIn("Based sa heat level", self.prompt)
        self.assertIn("Expected Taglish payo", self.prompt)

    def test_all_fourteen_cases_parse_and_match_contract_shape(self):
        self.assertEqual(len(self.samples), 14)
        for sample in self.samples.values():
            self.assertEqual(sample.facts["language"], "taglish")
            validate_facts(sample.facts)
            self.assertEqual(
                set(sample.facts),
                {
                    "city", "date", "language", "rain_chance_by_hour", "leave_time",
                    "rain_chance_at_leave_percent", "is_rainy_at_leave", "return_time",
                    "rain_chance_at_return_percent", "is_rainy_at_return", "heat_level",
                },
            )

    def test_default_five_cases_do_not_overlap_with_three_few_shots(self):
        self.assertEqual(DEFAULT_SAMPLE_IDS, (2, 3, 4, 6, 7))
        self.assertEqual(len(DEFAULT_SAMPLE_IDS), 5)
        self.assertNotIn(1, DEFAULT_SAMPLE_IDS)
        self.assertNotIn(5, DEFAULT_SAMPLE_IDS)
        self.assertNotIn(8, DEFAULT_SAMPLE_IDS)

    def test_number_screen_allows_facts_and_flags_new_number(self):
        facts = self.samples[2].facts  # 5 PM leave, later 7 PM hour in forecast
        natural_payo = "Mataas ang chance ng ulan sa pag-alis mo ng 5 PM. Dala ka ng payong."
        invented_number = "Mataas ang chance ng ulan sa pag-alis mo ng 9 PM. Dala ka ng payong."
        self.assertEqual(find_unsupported_numbers(natural_payo, facts), [])
        self.assertIn("9", find_unsupported_numbers(invented_number, facts))

    def test_number_screen_recognizes_hourly_iso_timestamp_not_timezone_offset(self):
        facts = self.samples[3].facts  # Case 03 has hourly-only forecast entries.
        supported_time = "Bandang 12 PM mas mataas ang chance ng ulan."
        unsupported_time = "Bandang 9 PM mas mataas ang chance ng ulan."
        self.assertEqual(find_unsupported_numbers(supported_time, facts), [])
        self.assertIn("9", find_unsupported_numbers(unsupported_time, facts))


if __name__ == "__main__":
    unittest.main()
