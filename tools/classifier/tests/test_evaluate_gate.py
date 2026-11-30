# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Tests of the acceptance gate of evaluate.py: python3 -m unittest discover -s tools/classifier/tests"""
import csv
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

CLASSIFIER = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(CLASSIFIER))
import evaluate  # noqa: E402

REFUSE = evaluate.REFUSE


def evaluate_command(task, source, *extra):
    return subprocess.run(
        [sys.executable, str(CLASSIFIER / "evaluate.py"), "--task", task, "--input", str(source), *extra],
        capture_output=True, text=True, check=False,
    )


class GateFailuresTest(unittest.TestCase):
    def test_measures_at_the_limits_pass(self):
        expected = ["A"] * 100 + [REFUSE] * 20
        proposals = ["A"] * 50 + [REFUSE] * 50 + [REFUSE] * 20
        self.assertEqual([], evaluate.gate_failures("t", expected, proposals))

    def test_a_wrong_suggestion_below_the_limit_is_reported(self):
        expected = ["A"] * 100 + [REFUSE] * 20
        proposals = ["A"] * 56 + ["B"] * 4 + [REFUSE] * 40 + [REFUSE] * 20
        self.assertEqual(["t: đúng trên câu có đề xuất 93.3% (56/60), dưới 95%"], evaluate.gate_failures("t", expected, proposals))

    def test_a_coverage_below_the_limit_is_reported(self):
        expected = ["A"] * 100 + [REFUSE] * 20
        proposals = ["A"] * 49 + [REFUSE] * 51 + [REFUSE] * 20
        self.assertEqual(["t: độ phủ 49.0% (49/100), dưới 50%"], evaluate.gate_failures("t", expected, proposals))

    def test_one_difficult_case_that_is_not_refused_is_reported(self):
        expected = ["A"] * 100 + [REFUSE] * 20
        proposals = ["A"] * 100 + [REFUSE] * 19 + ["A"]
        self.assertEqual(
            ["t: từ chối đúng 95.0% (19/20), chưa đủ mọi câu cần từ chối"],
            evaluate.gate_failures("t", expected, proposals),
        )

    def test_a_model_that_never_suggests_does_not_pass(self):
        expected = ["A"] * 10 + [REFUSE] * 10
        proposals = [REFUSE] * 20
        self.assertEqual(
            ["t: đúng trên câu có đề xuất — (0/0), dưới 95%", "t: độ phủ 0.0% (0/10), dưới 50%"],
            evaluate.gate_failures("t", expected, proposals),
        )


class GateCommandTest(unittest.TestCase):
    acceptance = CLASSIFIER / "eval" / "acceptance" / "support.csv"

    def test_the_shipped_acceptance_set_passes(self):
        result = evaluate_command("support", self.acceptance, "--check")
        self.assertEqual(0, result.returncode, result.stderr)
        self.assertIn("Đạt điều kiện phát hành: support.", result.stdout)

    def test_the_command_without_the_gate_never_fails_on_the_numbers(self):
        with tempfile.TemporaryDirectory() as folder:
            wrong = self.tampered(Path(folder))
            self.assertEqual(0, evaluate_command("support", wrong).returncode)

    def test_labels_that_the_model_does_not_reproduce_fail_the_gate(self):
        with tempfile.TemporaryDirectory() as folder:
            result = evaluate_command("support", self.tampered(Path(folder)), "--check")
        self.assertEqual(1, result.returncode)
        self.assertIn("Chưa đạt: support:", result.stderr)

    def test_the_gate_needs_an_input_file(self):
        result = subprocess.run(
            [sys.executable, str(CLASSIFIER / "evaluate.py"), "--task", "support", "--check"],
            capture_output=True, text=True, check=False,
        )
        self.assertEqual(2, result.returncode)

    def tampered(self, folder):
        """The acceptance set with the label of every row moved to the next one."""
        order = ["Cao", "Trung bình", "Thấp", REFUSE]
        with self.acceptance.open(encoding="utf-8", newline="") as source:
            rows = list(csv.DictReader(source))
        for row in rows:
            row["nhan"] = order[(order.index(row["nhan"]) + 1) % len(order)]
        path = folder / "support.csv"
        with path.open("w", encoding="utf-8", newline="") as target:
            writer = csv.DictWriter(target, fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)
        return path


if __name__ == "__main__":
    unittest.main()
