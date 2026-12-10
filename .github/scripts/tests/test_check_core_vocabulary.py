# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Tests of the core vocabulary check: python3 -m unittest discover -s .github/scripts/tests"""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import check_core_vocabulary as check  # noqa: E402


def tree(files: dict[str, str]) -> Path:
    root = Path(tempfile.mkdtemp())
    for name, text in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return root


class CoreVocabularyTest(unittest.TestCase):
    def test_a_domain_word_in_the_code_of_a_module_is_reported_with_its_line(self):
        root = tree({"backend/dx-engine/src/main/java/A.java": "class A {\n  String s = \"Sinh viên\";\n}\n"})
        self.assertEqual(
            ["backend/dx-engine/src/main/java/A.java:2: the word 'Sinh viên' names a business domain"],
            check.scan(root),
        )

    def test_a_word_of_the_web_app_is_reported_whatever_its_case(self):
        root = tree({"frontend/src/console/Form.tsx": "const hint = 'ví dụ loai == HOÃN THI';\n"})
        self.assertEqual(1, len(check.scan(root)))

    def test_generic_words_pass(self):
        root = tree({"backend/dx-model/src/main/java/Booking.java": "class Booking { void leave() {} }\n"})
        self.assertEqual([], check.scan(root))

    def test_the_sample_models_and_the_english_names_of_them_may_name_a_domain(self):
        root = tree({
            "backend/dx-engine/src/main/resources/templates/onestop.yaml": "label: Một cửa sinh viên\n",
            "frontend/src/shell/en/console.ts": "\"Một cửa sinh viên\": \"Student one-stop service\",\n",
        })
        self.assertEqual([], check.scan(root))

    def test_tests_and_built_output_are_not_checked(self):
        root = tree({
            "backend/dx-engine/src/test/java/ATest.java": "String s = \"student\";\n",
            "frontend/src/test/form.test.tsx": "student\n",
            "frontend/src/node_modules/x/index.js": "student\n",
        })
        self.assertEqual([], check.scan(root))

    def test_a_folder_that_is_not_part_of_the_core_is_not_checked(self):
        root = tree({"examples/store/app.py": "student = 1\n", "docs/02_build/MODEL.md": "student\n"})
        self.assertEqual([], check.scan(root))

    def test_the_repository_itself_passes(self):
        self.assertEqual([], check.scan(check.ROOT))


if __name__ == "__main__":
    unittest.main()
