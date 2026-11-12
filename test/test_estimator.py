#!/usr/bin/env python3
"""Unit tests for the estimator core (Tier 1). Run: python -m unittest -v (from repo root)."""
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "core"))

from size_probe import tshirt, is_test, is_code, merge_warning  # noqa: E402
from estimate import estimate, load_coefficients          # noqa: E402


class TestSize(unittest.TestCase):
    def test_tshirt_bands(self):
        self.assertEqual(tshirt(0), "XS")
        self.assertEqual(tshirt(29), "XS")
        self.assertEqual(tshirt(30), "S")
        self.assertEqual(tshirt(149), "S")
        self.assertEqual(tshirt(150), "M")
        self.assertEqual(tshirt(999), "M")
        self.assertEqual(tshirt(1000), "L")

    def test_classification(self):
        self.assertTrue(is_test("src/foo.test.ts"))
        self.assertTrue(is_test("tests/test_foo.py"))
        self.assertFalse(is_test("src/foo.ts"))
        self.assertTrue(is_code("src/foo.py"))
        self.assertFalse(is_code("README.md"))

    def test_merge_warning(self):
        # no range (working tree) -> never warns
        self.assertIsNone(merge_warning("/no/such/repo", None))
        # a mainline-ref endpoint is detected by name alone (no git needed)
        w = merge_warning("/no/such/repo", "main..abc123")
        self.assertIsNotNone(w)
        self.assertIn("mainline", w)
        # a plain two-sha range on a nonexistent repo yields no warning
        self.assertIsNone(merge_warning("/no/such/repo", "abc123..def456"))


class TestEstimate(unittest.TestCase):
    def setUp(self):
        self.coeff = load_coefficients()

    def test_band_lookup(self):
        e = estimate("S", 80, self.coeff)
        self.assertEqual(e["tshirt"], "S")
        self.assertEqual(len(e["ai_msl_full_run_hours_clean"]), 2)
        self.assertLessEqual(e["ai_msl_full_run_hours_clean"][0],
                             e["ai_msl_full_run_hours_clean"][1])

    def test_full_run_all_bands(self):
        for ts in ("XS", "S", "M", "L"):
            e = estimate(ts, None, self.coeff)
            self.assertIsNotNone(e["ai_msl_full_run_hours_clean"])
            lo, hi = e["ai_msl_full_run_hours_clean"]
            self.assertGreater(lo, 0)
            self.assertLessEqual(lo, hi)


if __name__ == "__main__":
    unittest.main()
