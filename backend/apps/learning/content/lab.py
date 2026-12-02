"""Practice lab exercises (ADR-031): Python and SQL that run in the learner's browser.

Python runs in Pyodide and SQL in sql.js, both inside web workers, so learners'
code never runs on our servers. The checks run in the browser too, which is
why lab completions earn a little XP but never count as evidence of a skill.

Python exercises name a function and list visible test cases. SQL exercises
have a reference solution; the expected result is computed here, with
Python's own SQLite, against the same seed data the browser loads.
"""
from __future__ import annotations

import sqlite3
from functools import lru_cache

SEED_SQL = """
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  branch TEXT NOT NULL,
  cgpa REAL NOT NULL,
  backlogs INTEGER NOT NULL DEFAULT 0,
  city TEXT NOT NULL
);
CREATE TABLE companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  sector TEXT NOT NULL
);
CREATE TABLE drives (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  role TEXT NOT NULL,
  package_lpa REAL NOT NULL,
  min_cgpa REAL NOT NULL,
  drive_date TEXT NOT NULL
);
CREATE TABLE applications (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  drive_id INTEGER NOT NULL REFERENCES drives(id),
  status TEXT NOT NULL CHECK (status IN ('applied', 'shortlisted', 'offered', 'rejected'))
);
INSERT INTO students (id, name, branch, cgpa, backlogs, city) VALUES
  (1, 'Aarav Nair', 'CSE', 9.12, 0, 'Kochi'),
  (2, 'Diya Menon', 'CSE', 8.74, 0, 'Thiruvananthapuram'),
  (3, 'Rohan Iyer', 'CSE', 7.65, 1, 'Chennai'),
  (4, 'Fathima Rahman', 'CSE', 8.31, 0, 'Kozhikode'),
  (5, 'Karthik Reddy', 'ECE', 8.95, 0, 'Hyderabad'),
  (6, 'Sneha Pillai', 'ECE', 7.82, 0, 'Kochi'),
  (7, 'Arjun Das', 'ECE', 6.85, 2, 'Kolkata'),
  (8, 'Meera Joseph', 'IT', 9.40, 0, 'Kottayam'),
  (9, 'Vikram Singh', 'IT', 7.10, 0, 'Pune'),
  (10, 'Ananya Sharma', 'EEE', 8.05, 0, 'Bengaluru'),
  (11, 'Nikhil Varghese', 'EEE', 6.40, 1, 'Thrissur'),
  (12, 'Priya Krishnan', 'MECH', 7.55, 0, 'Coimbatore'),
  (13, 'Joel Thomas', 'MECH', 6.95, 0, 'Kochi'),
  (14, 'Lakshmi Suresh', 'CIVIL', 8.20, 0, 'Madurai'),
  (15, 'Rahul Gupta', 'CIVIL', 7.05, 1, 'Lucknow'),
  (16, 'Aisha Khan', 'CSE', 7.98, 0, 'Bengaluru'),
  (17, 'Sanjay Kumar', 'ECE', 8.48, 0, 'Chennai'),
  (18, 'Neha Patil', 'IT', 8.66, 0, 'Pune');
INSERT INTO companies (id, name, sector) VALUES
  (1, 'Nimbus Softworks', 'IT services'),
  (2, 'Kaveri Systems', 'Product'),
  (3, 'Monsoon Analytics', 'Analytics'),
  (4, 'Saffron Pay', 'Fintech'),
  (5, 'Indus Motors', 'Automotive'),
  (6, 'Lotus Health Tech', 'Healthcare'),
  (7, 'Peacock Retail', 'Retail'),
  (8, 'Ganga Power Grid', 'Energy');
INSERT INTO drives (id, company_id, role, package_lpa, min_cgpa, drive_date) VALUES
  (1, 1, 'Graduate engineer trainee', 4.5, 6.0, '2026-08-04'),
  (2, 2, 'Software engineer', 14.0, 7.5, '2026-08-11'),
  (3, 3, 'Data analyst', 7.5, 7.0, '2026-08-18'),
  (4, 4, 'Backend developer', 12.0, 7.5, '2026-08-25'),
  (5, 5, 'Embedded engineer', 8.0, 7.0, '2026-09-01'),
  (6, 6, 'QA engineer', 6.0, 6.5, '2026-09-08'),
  (7, 7, 'Business analyst', 5.5, 6.5, '2026-09-15'),
  (8, 8, 'Electrical engineer trainee', 6.5, 6.5, '2026-09-22'),
  (9, 2, 'UI/UX designer', 9.0, 7.0, '2026-09-29'),
  (10, 1, 'Cloud support associate', 5.0, 6.5, '2026-10-06');
INSERT INTO applications (id, student_id, drive_id, status) VALUES
  (1, 1, 2, 'offered'), (2, 1, 4, 'shortlisted'), (3, 2, 2, 'rejected'),
  (4, 2, 4, 'offered'), (5, 3, 1, 'offered'), (6, 4, 3, 'offered'),
  (7, 4, 2, 'applied'), (8, 5, 5, 'offered'), (9, 5, 2, 'shortlisted'),
  (10, 6, 5, 'rejected'), (11, 6, 6, 'applied'), (12, 7, 1, 'applied'),
  (13, 8, 2, 'offered'), (14, 8, 9, 'shortlisted'), (15, 9, 7, 'applied'),
  (16, 10, 8, 'offered'), (17, 12, 5, 'shortlisted'), (18, 12, 7, 'rejected'),
  (19, 14, 6, 'offered'), (20, 16, 9, 'offered'), (21, 16, 3, 'rejected'),
  (22, 17, 4, 'shortlisted'), (23, 17, 10, 'applied'), (24, 18, 3, 'offered'),
  (25, 18, 4, 'rejected'), (26, 3, 10, 'applied'), (27, 9, 10, 'rejected'),
  (28, 10, 6, 'applied');
""".strip()


def _py(slug, title, *, level, concept, prompt, hint, function, starter, cases, solution) -> dict:
    return {
        "slug": slug,
        "kind": "python",
        "title": title,
        "level": level,
        "concept": concept,
        "prompt": prompt,
        "hint": hint,
        "starter": starter.strip() + "\n",
        "function": function,
        "cases": [{"args": list(args), "expect": expect} for args, expect in cases],
        "solution": solution.strip() + "\n",
    }


def _sql(slug, title, *, level, concept, prompt, hint, solution, ordered=False) -> dict:
    return {
        "slug": slug,
        "kind": "sql",
        "title": title,
        "level": level,
        "concept": concept,
        "prompt": prompt,
        "hint": hint,
        "starter": "SELECT *\nFROM students\nLIMIT 5;\n",
        "ordered": ordered,
        "solution": solution.strip(),
    }


EXERCISES: list[dict] = [
    _py(
        "py-grade", "Marks to grade", level="beginner", concept="python-values-control-flow",
        prompt="Write grade(marks) that returns 'A' for 90 and above, 'B' for 75 to 89, 'C' for 60 to 74 and 'F' below 60.",
        hint="Check the highest band first with if, then elif for each lower band.",
        function="grade",
        starter="def grade(marks):\n    # your code here\n    pass",
        cases=[((95,), "A"), ((90,), "A"), ((89,), "B"), ((75,), "B"), ((74,), "C"), ((60,), "C"), ((59,), "F")],
        solution="def grade(marks):\n    if marks >= 90:\n        return 'A'\n    if marks >= 75:\n        return 'B'\n    if marks >= 60:\n        return 'C'\n    return 'F'",
    ),
    _py(
        "py-eligible", "Placement eligibility", level="beginner", concept="python-values-control-flow",
        prompt="Write is_eligible(cgpa, backlogs) that returns True when the CGPA is at least 7.0 and there are no backlogs, and False otherwise.",
        hint="Combine both conditions with and.",
        function="is_eligible",
        starter="def is_eligible(cgpa, backlogs):\n    # your code here\n    pass",
        cases=[((8.2, 0), True), ((7.0, 0), True), ((6.9, 0), False), ((9.1, 1), False)],
        solution="def is_eligible(cgpa, backlogs):\n    return cgpa >= 7.0 and backlogs == 0",
    ),
    _py(
        "py-average", "Average marks", level="beginner", concept="python-functions-modules",
        prompt="Write average(marks) that returns the average of a list of marks rounded to 2 decimal places, or 0 for an empty list.",
        hint="sum() and len() do most of the work; check for an empty list first.",
        function="average",
        starter="def average(marks):\n    # your code here\n    pass",
        cases=[(([80, 90, 70],), 80), (([67, 72],), 69.5), (([],), 0), (([33, 34, 36],), 34.33)],
        solution="def average(marks):\n    if not marks:\n        return 0\n    return round(sum(marks) / len(marks), 2)",
    ),
    _py(
        "py-word-count", "Count the words", level="beginner", concept="python-data-structures",
        prompt="Write word_counts(text) that returns a dictionary of how many times each word appears, ignoring case. Words are separated by spaces.",
        hint="Lower-case the text, split it, and add one to a dictionary entry for each word.",
        function="word_counts",
        starter="def word_counts(text):\n    # your code here\n    pass",
        cases=[(("Data is data",), {"data": 2, "is": 1}), (("",), {}), (("Hi hi HI",), {"hi": 3})],
        solution="def word_counts(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts",
    ),
    _py(
        "py-dedupe", "Remove duplicates, keep the order", level="intermediate", concept="python-data-structures",
        prompt="Write unique_in_order(items) that removes duplicates but keeps the first appearance of each item, in the original order.",
        hint="Keep a set of items you've seen and a list of the ones to keep.",
        function="unique_in_order",
        starter="def unique_in_order(items):\n    # your code here\n    pass",
        cases=[((["cse", "ece", "cse", "it"],), ["cse", "ece", "it"]), (([],), []), (([3, 1, 3, 2, 1],), [3, 1, 2])],
        solution="def unique_in_order(items):\n    seen = set()\n    kept = []\n    for item in items:\n        if item not in seen:\n            seen.add(item)\n            kept.append(item)\n    return kept",
    ),
    _py(
        "py-top-packages", "Top offers", level="intermediate", concept="python-data-structures",
        prompt="Write top_packages(offers, n) that takes a list of [company, lpa] pairs and returns the names of the n highest-paying companies, highest first.",
        hint="sorted() with key= and reverse=True, then slice the first n.",
        function="top_packages",
        starter="def top_packages(offers, n):\n    # your code here\n    pass",
        cases=[
            (([["Kaveri", 12], ["Nimbus", 4.5], ["Monsoon", 18]], 2), ["Monsoon", "Kaveri"]),
            (([], 3), []),
            (([["Saffron", 5]], 3), ["Saffron"]),
        ],
        solution="def top_packages(offers, n):\n    ranked = sorted(offers, key=lambda offer: offer[1], reverse=True)\n    return [company for company, _ in ranked[:n]]",
    ),
    _py(
        "py-binary-search", "Binary search", level="intermediate", concept="sorting-binary-search",
        prompt="Write find(numbers, target) that returns the index of target in a sorted list using binary search, or -1 if it isn't there.",
        hint="Keep low and high indexes, look at the middle, and throw away the half that can't contain the target.",
        function="find",
        starter="def find(numbers, target):\n    # your code here\n    pass",
        cases=[(([1, 3, 5, 7, 9], 7), 3), (([1, 3, 5, 7, 9], 4), -1), (([], 1), -1), (([2], 2), 0)],
        solution="def find(numbers, target):\n    low, high = 0, len(numbers) - 1\n    while low <= high:\n        middle = (low + high) // 2\n        if numbers[middle] == target:\n            return middle\n        if numbers[middle] < target:\n            low = middle + 1\n        else:\n            high = middle - 1\n    return -1",
    ),
    _sql(
        "sql-cse-toppers", "CSE toppers", level="beginner", concept="sql-select-filter",
        prompt="List the name and CGPA of every CSE student with a CGPA of 8 or more, highest CGPA first.",
        hint="WHERE with AND for the two conditions, then ORDER BY cgpa DESC.",
        solution="SELECT name, cgpa FROM students WHERE branch = 'CSE' AND cgpa >= 8 ORDER BY cgpa DESC",
        ordered=True,
    ),
    _sql(
        "sql-count-by-branch", "Students per branch", level="beginner", concept="sql-aggregate-group",
        prompt="How many students are in each branch? Show the branch and the number of students.",
        hint="GROUP BY branch with COUNT(*).",
        solution="SELECT branch, COUNT(*) FROM students GROUP BY branch",
    ),
    _sql(
        "sql-good-drives", "Drives worth 8 LPA or more", level="beginner", concept="sql-joins-relations",
        prompt="Show the company name, role and package of every drive paying 8 LPA or more.",
        hint="JOIN drives to companies ON companies.id = drives.company_id.",
        solution="SELECT c.name, d.role, d.package_lpa FROM drives d JOIN companies c ON c.id = d.company_id WHERE d.package_lpa >= 8",
    ),
    _sql(
        "sql-offers", "Who got an offer?", level="intermediate", concept="sql-joins-relations",
        prompt="List each student who received an offer, with the name of the company that made it.",
        hint="Join applications to students, drives and companies, and keep status = 'offered'.",
        solution="SELECT s.name, c.name FROM applications a JOIN students s ON s.id = a.student_id JOIN drives d ON d.id = a.drive_id JOIN companies c ON c.id = d.company_id WHERE a.status = 'offered'",
    ),
    _sql(
        "sql-not-applied", "Students who haven't applied", level="intermediate", concept="sql-joins-relations",
        prompt="Which students haven't applied to any drive yet? Show their names.",
        hint="LEFT JOIN applications and keep the rows where the application id IS NULL.",
        solution="SELECT s.name FROM students s LEFT JOIN applications a ON a.student_id = s.id WHERE a.id IS NULL",
    ),
    _sql(
        "sql-sector-packages", "Average package by sector", level="intermediate", concept="sql-aggregate-group",
        prompt="For each sector, show the average package of its drives rounded to 2 decimal places, highest average first.",
        hint="Join drives to companies, GROUP BY sector, and use ROUND(AVG(package_lpa), 2).",
        solution="SELECT c.sector, ROUND(AVG(d.package_lpa), 2) AS average_lpa FROM drives d JOIN companies c ON c.id = d.company_id GROUP BY c.sector ORDER BY average_lpa DESC",
        ordered=True,
    ),
    _sql(
        "sql-rank-in-branch", "Rank within each branch", level="advanced", concept="sql-window-functions",
        prompt="Show every student's name, branch and their CGPA rank within their branch (1 for the highest).",
        hint="RANK() OVER (PARTITION BY branch ORDER BY cgpa DESC).",
        solution="SELECT name, branch, RANK() OVER (PARTITION BY branch ORDER BY cgpa DESC) FROM students",
    ),
]

BY_SLUG = {exercise["slug"]: exercise for exercise in EXERCISES}


@lru_cache(maxsize=None)
def expected_result(solution: str) -> dict:
    """Run a reference solution against the seed data: {columns, rows}."""
    db = sqlite3.connect(":memory:")
    try:
        db.executescript(SEED_SQL)
        cursor = db.execute(solution)
        columns = [d[0] for d in cursor.description]
        rows = [list(row) for row in cursor.fetchall()]
    finally:
        db.close()
    return {"columns": columns, "rows": rows}


def public_exercise(exercise: dict, concept_titles: dict[str, str]) -> dict:
    """What the browser needs: never the Python reference solution."""
    data = {
        "slug": exercise["slug"],
        "kind": exercise["kind"],
        "title": exercise["title"],
        "level": exercise["level"],
        "prompt": exercise["prompt"],
        "hint": exercise["hint"],
        "starter": exercise["starter"],
        "concept": (
            {"slug": exercise["concept"], "title": concept_titles[exercise["concept"]]}
            if exercise["concept"] in concept_titles
            else None
        ),
    }
    if exercise["kind"] == "python":
        data |= {"function": exercise["function"], "cases": exercise["cases"]}
    else:
        data |= {"ordered": exercise["ordered"], "expected": expected_result(exercise["solution"])}
    return data
