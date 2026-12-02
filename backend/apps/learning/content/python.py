from .helpers import CARPENTRIES, PYDOCS, challenge, concept, q, res

THINK_PYTHON = ("Think Python (Allen Downey)", "CC BY-NC-SA 4.0")
AUTOMATE = ("Automate the Boring Stuff (Al Sweigart)", "CC BY-NC-SA 3.0")
PYTEST = ("pytest docs", "MIT")

PATH = {
    "slug": "python-programming",
    "title": "Python programming",
    "track": "Python Developer",
    "role_keywords": ["python", "django", "flask", "fastapi", "automation", "scripting", "data engineer"],
    "level": "beginner",
    "hours": 22,
    "summary": "Python from your first lines to professional code: types and control flow, functions, data structures, files and errors, classes, packaging, testing, type hints, generators and decorators.",
    "modules": [
        {
            "title": "Python basics",
            "summary": "The building blocks of every Python program.",
            "concepts": [
                concept(
                    "python-values-control-flow", "Values, types and control flow", minutes=20, skills=["Python"],
                    summary="Python programs work with values of different types — int, float, str, bool and None — stored in variables. if, elif and else choose what runs; for loops walk over sequences and while loops repeat until a condition changes. Indentation is part of the syntax, so it must be consistent.",
                    points=[
                        "Common types: int, float, str, bool and None; type(x) tells you which.",
                        "if / elif / else decide; for loops go over items; while repeats while a condition holds.",
                        "Indentation defines blocks: use four spaces.",
                    ],
                    resources=[
                        res("An informal introduction to Python", "https://docs.python.org/3/tutorial/introduction.html", PYDOCS, "docs", 30),
                        res("More control flow tools", "https://docs.python.org/3/tutorial/controlflow.html", PYDOCS, "docs", 30),
                        res("Think Python", "https://allendowney.github.io/ThinkPython/", THINK_PYTHON, "book", 600),
                    ],
                    questions=[
                        q("recall", "What is the type of 3.0 in Python?", ["int", "float", "str", "bool"], 1, "A number with a decimal point is a float."),
                        q("understand", "What does for i in range(3): print(i) print?", ["1, 2 and 3", "0, 1 and 2", "0, 1, 2 and 3", "Only 3"], 1, "range(3) gives 0, 1 and 2."),
                        q("apply", "A CGPA below 6 means 'not eligible'. Which condition fits?", ["if cgpa < 6:", "if cgpa = 6:", "if cgpa => 6:", "while cgpa < 6:"], 0, "Comparison uses <; = assigns, and while would loop."),
                    ],
                ),
                concept(
                    "python-functions-modules", "Functions and modules", minutes=20, skills=["Python"],
                    summary="Functions give a piece of logic a name so you can reuse and test it: def, parameters and a return value. Default and keyword arguments make calls clearer. Modules are .py files you import; the standard library already includes modules for dates, files, JSON, maths and much more, so check it before writing your own.",
                    points=[
                        "def name(params): ... return value. A function without return gives None.",
                        "Keyword arguments, as in send(email, retry=True), make calls readable.",
                        "import json, from pathlib import Path: the standard library is large, so use it.",
                    ],
                    resources=[
                        res("Defining functions", "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", PYDOCS, "docs", 20),
                        res("Modules", "https://docs.python.org/3/tutorial/modules.html", PYDOCS, "docs", 20),
                        res("Automate the Boring Stuff with Python", "https://automatetheboringstuff.com/", AUTOMATE, "book", 600),
                    ],
                    questions=[
                        q("recall", "What does a Python function return if it has no return statement?", ["0", "An empty string", "None", "An error"], 2, "Functions without return give back None."),
                        q("understand", "Why split a long script into functions?", ["Python requires it", "Each piece gets a name and can be reused and tested on its own", "It makes the file smaller", "Functions run in parallel"], 1, "Named, focused functions are easier to read, reuse and test."),
                        q("apply", "You need to read and write JSON files. What do you reach for first?", ["Write your own parser", "The standard library's json module", "Regular expressions", "A spreadsheet"], 1, "json is built in and handles the format correctly."),
                    ],
                ),
                concept(
                    "python-data-structures", "Lists, dictionaries and comprehensions", minutes=20, skills=["Python"],
                    summary="Lists keep ordered items you can change; tuples are fixed sequences; dictionaries map keys to values for fast lookup; sets hold unique items. Comprehensions build a new list, dictionary or set in one readable line: [s.name for s in students if s.cgpa >= 7].",
                    points=[
                        "list: ordered and changeable. tuple: fixed. dict: key → value. set: unique items.",
                        "Looking up a key in a dict or set stays fast even with many items.",
                        "Comprehensions: [expression for item in items if condition].",
                    ],
                    resources=[
                        res("Data structures", "https://docs.python.org/3/tutorial/datastructures.html", PYDOCS, "docs", 30),
                        res("Programming with Python", "https://swcarpentry.github.io/python-novice-inflammation/", CARPENTRIES, "course", 240),
                    ],
                    questions=[
                        q("recall", "Which structure maps keys to values?", ["list", "tuple", "dict", "set"], 2, "A dictionary stores key–value pairs."),
                        q("understand", "You need to check quickly whether an email is already among 100,000 registered ones. Which structure fits?", ["A list, searched item by item", "A set of emails", "One long string of all emails", "A tuple"], 1, "Checking membership in a set is fast on average; a list is checked item by item."),
                        q("apply", "Which comprehension keeps only the names of students with a CGPA of 8 or more?", ["[s.name for s in students if s.cgpa >= 8]", "[s for s.name in students]", "{s.cgpa: 8}", "students.filter(8)"], 0, "Expression first, then the loop, then the condition."),
                    ],
                ),
            ],
            "challenge": challenge(
                "study-tracker-cli", "Build a command-line study tracker", minutes=120, skills=["Python"],
                brief="Write a Python program that records study sessions (subject, minutes, date) in a JSON file and prints a weekly summary per subject. Use functions, a dictionary and a comprehension.",
                checklist=["Sessions are saved to and loaded from a JSON file", "A weekly summary per subject is printed", "The logic is split into small, named functions", "A README shows how to run it"],
            ),
        },
        {
            "title": "Writing real programs",
            "summary": "Files, errors, objects and packages.",
            "concepts": [
                concept(
                    "python-files-exceptions", "Files, errors and exceptions", minutes=20, skills=["Python"],
                    summary="Real programs read files and meet bad input. Open files with with open(...) so they close automatically, and use pathlib for paths. When something goes wrong Python raises an exception: catch the specific ones you can handle with try/except, let the rest surface, and never hide errors with a bare except.",
                    points=[
                        "with open(path, encoding='utf-8') as f: closes the file even if an error occurs.",
                        "Catch specific exceptions (ValueError, FileNotFoundError), not everything.",
                        "Raise your own exception with a clear message when input is invalid.",
                    ],
                    resources=[
                        res("Errors and exceptions", "https://docs.python.org/3/tutorial/errors.html", PYDOCS, "docs", 25),
                        res("Reading and writing files", "https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files", PYDOCS, "docs", 15),
                        res("Automate the Boring Stuff with Python", "https://automatetheboringstuff.com/", AUTOMATE, "book", 600),
                    ],
                    questions=[
                        q("recall", "Why use with open(...) as f?", ["It reads faster", "The file is closed automatically, even if an error happens", "It encrypts the file", "It's required for text files"], 1, "The with block always closes the file."),
                        q("understand", "What's wrong with wrapping a whole program in except: pass?", ["Nothing", "It silently hides every error, including bugs you need to see", "It's slower", "It only catches syntax errors"], 1, "Swallowed errors make bugs invisible."),
                        q("apply", "int(user_input) crashes when someone types 'eight'. What's the right fix?", ["Catch ValueError and ask again with a helpful message", "Delete the input", "Use a bare except and carry on", "Convert to float"], 0, "Handle the specific error you expect and guide the user."),
                    ],
                ),
                concept(
                    "python-classes-objects", "Classes and objects", minutes=25, skills=["Python", "OOP"],
                    summary="A class bundles data with the behaviour that goes with it. __init__ sets up each object's attributes, methods act on them, and inheritance lets one class extend another. For classes that mainly hold data, @dataclass writes __init__ and __repr__ for you. Prefer plain functions and data until a class clearly helps.",
                    points=[
                        "class Student: with __init__(self, ...) creates objects with attributes.",
                        "Methods take self and work with the object's data.",
                        "@dataclass is the quick way to write classes that mainly hold data.",
                    ],
                    resources=[
                        res("Classes", "https://docs.python.org/3/tutorial/classes.html", PYDOCS, "docs", 40),
                        res("dataclasses", "https://docs.python.org/3/library/dataclasses.html", PYDOCS, "docs", 20),
                        res("Think Python", "https://allendowney.github.io/ThinkPython/", THINK_PYTHON, "book", 600),
                    ],
                    questions=[
                        q("recall", "Which method runs when a new object is created?", ["__str__", "__init__", "__del__", "main"], 1, "__init__ initialises each new object."),
                        q("understand", "When is a @dataclass a good fit?", ["For classes that mainly hold data, like a JobPosting with title, company and salary", "For every function", "Only for databases", "Whenever you need speed"], 0, "Dataclasses remove boilerplate for data-holding classes."),
                        q("apply", "Mentor and Student share a name and email but differ in other ways. What's a reasonable design?", ["Copy the code into both classes", "A Person base class with the shared fields, extended by Mentor and Student", "One class with fifty optional fields", "Global variables"], 1, "Inheritance shares common fields without duplication."),
                    ],
                ),
                concept(
                    "python-venv-packages", "Virtual environments and packages", minutes=15, skills=["Python", "Packaging"],
                    summary="Each project needs its own set of packages. python -m venv .venv creates an isolated environment; activate it, then pip install what you need. Record dependencies in requirements.txt or pyproject.toml so others get the same versions. Packages on PyPI are public code, so check that a package is maintained and spelled correctly before installing it.",
                    points=[
                        "python -m venv .venv, activate it, then pip install.",
                        "List dependencies in requirements.txt or pyproject.toml; don't commit .venv.",
                        "Check package names carefully: look-alike packages can carry malware.",
                    ],
                    resources=[
                        res("Virtual environments and packages", "https://docs.python.org/3/tutorial/venv.html", PYDOCS, "docs", 15),
                        res("Packaging Python projects", "https://packaging.python.org/en/latest/tutorials/packaging-projects/", ("Python Packaging User Guide", "CC BY-SA 3.0"), "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which command creates a virtual environment?", ["pip venv", "python -m venv .venv", "python install venv", "git venv"], 1, "The venv module creates isolated environments."),
                        q("understand", "Why give each project its own virtual environment?", ["It's faster", "Projects can need different package versions without clashing", "Python requires it", "It hides the code"], 1, "Isolation prevents version conflicts between projects."),
                        q("apply", "A classmate can't run your project because packages are missing. What should your repository include?", ["Your .venv folder", "A requirements.txt or pyproject.toml listing the dependencies", "A screenshot of pip list", "Nothing"], 1, "A dependency file lets anyone recreate the environment."),
                    ],
                ),
            ],
            "challenge": challenge(
                "placement-report", "Turn a CSV into a placement report", minutes=150, skills=["Python", "OOP"],
                brief="Read a CSV of campus placement drives (company, role, package, date, eligible branches), using realistic sample data or an open dataset, into dataclasses. Handle bad rows gracefully and write a summary report to a file.",
                checklist=["Rows load into a dataclass, and bad rows are reported rather than crashing the program", "The report shows drives per month and the top packages", "Dependencies are listed and a virtual environment is used", "Files are opened with with, and paths use pathlib"],
            ),
        },
        {
            "title": "Professional Python",
            "summary": "Tests, types and the features experienced developers use.",
            "concepts": [
                concept(
                    "python-testing-pytest", "Testing with pytest", minutes=20, skills=["Python", "Testing"],
                    summary="Tests prove your code works today and keeps working after changes. With pytest, a test is a function whose name starts with test_ and uses a plain assert. Test normal cases, edge cases (empty, zero, very large) and error cases. Fixtures set up shared data, and running the suite on every change catches regressions early.",
                    points=[
                        "def test_...(): assert result == expected. pytest finds and runs them.",
                        "Cover normal, edge and error cases; pytest.raises checks exceptions.",
                        "Fixtures share setup; run the tests on every change, ideally in CI.",
                    ],
                    resources=[
                        res("Get started with pytest", "https://docs.pytest.org/en/stable/getting-started.html", PYTEST, "docs", 20),
                        res("How to use fixtures", "https://docs.pytest.org/en/stable/how-to/fixtures.html", PYTEST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "How does pytest find tests?", ["Files and functions named test_*", "Any function", "Only classes", "Functions in main.py"], 0, "pytest collects test_ files and functions by name."),
                        q("understand", "Why test edge cases such as an empty list?", ["They never happen", "Bugs often hide at the boundaries", "pytest needs them", "They make the tests slower"], 1, "Boundaries are where off-by-one and empty-input bugs live."),
                        q("apply", "How do you check that parse_cgpa('ten') raises ValueError?", ["assert parse_cgpa('ten') == ValueError", "with pytest.raises(ValueError): parse_cgpa('ten')", "try: parse_cgpa('ten') except: pass", "print(parse_cgpa('ten'))"], 1, "pytest.raises fails the test if the exception isn't raised."),
                    ],
                ),
                concept(
                    "python-types-style", "Type hints, linting and style", minutes=15, skills=["Python", "Clean code"],
                    summary="Type hints such as def eligible(cgpa: float) -> bool: document what a function expects and let tools like mypy catch mistakes before you run the code. PEP 8 is Python's style guide: snake_case names, four-space indents and readable line lengths. A linter and formatter, such as Ruff, apply it automatically, so reviews can focus on logic.",
                    points=[
                        "Type hints document intent; a type checker such as mypy finds mismatches.",
                        "PEP 8: snake_case for functions and variables, CapWords for classes.",
                        "Let a formatter and linter handle style automatically.",
                    ],
                    resources=[
                        res("PEP 8: Style guide for Python code", "https://peps.python.org/pep-0008/", ("Python Enhancement Proposals", "Public domain"), "docs", 30),
                        res("Getting started with mypy", "https://mypy.readthedocs.io/en/stable/getting_started.html", ("mypy docs", "MIT"), "docs", 20),
                        res("Ruff", "https://docs.astral.sh/ruff/", ("Ruff docs", "MIT"), "docs", 15),
                    ],
                    questions=[
                        q("recall", "What is PEP 8?", ["A Python version", "Python's style guide", "A testing tool", "A web framework"], 1, "PEP 8 sets out Python's coding conventions."),
                        q("understand", "Do type hints change how Python runs your code?", ["Yes, they make it faster", "No: Python ignores them at run time, and tools like mypy check them", "Yes, they convert types automatically", "They make the code compile"], 1, "Hints are for people and tools, not the interpreter."),
                        q("apply", "Which function name follows PEP 8?", ["CalculateScore", "calculate_score", "calculate-score", "CALCULATESCORE"], 1, "Functions use lowercase words joined by underscores."),
                    ],
                ),
                concept(
                    "python-generators-decorators", "Iterators, generators and decorators", minutes=25, skills=["Python"],
                    summary="Generators produce values one at a time with yield, so you can process a 2 GB log file without loading it all into memory. Generator expressions look like comprehensions in round brackets. Decorators wrap a function to add behaviour — timing, caching, access checks — without changing its code; functools.lru_cache is a ready-made caching decorator.",
                    points=[
                        "yield turns a function into a generator that produces values lazily.",
                        "(x * 2 for x in items) is a generator expression; sum() can use it directly.",
                        "A decorator wraps a function; @functools.lru_cache caches its results.",
                    ],
                    resources=[
                        res("Generators", "https://docs.python.org/3/tutorial/classes.html#generators", PYDOCS, "docs", 15),
                        res("functools", "https://docs.python.org/3/library/functools.html", PYDOCS, "docs", 20),
                        res("Think Python", "https://allendowney.github.io/ThinkPython/", THINK_PYTHON, "book", 600),
                    ],
                    questions=[
                        q("recall", "Which keyword makes a function a generator?", ["return", "yield", "async", "lambda"], 1, "A function containing yield returns a generator."),
                        q("understand", "Why use a generator to read a very large log file?", ["It sorts the lines", "Lines are produced one at a time, so memory use stays small", "It compresses the file", "It's required for files"], 1, "Lazy evaluation avoids loading everything at once."),
                        q("apply", "A slow function is called again and again with the same arguments. What's a quick improvement?", ["Add @functools.lru_cache", "Rename it", "Add print statements", "Turn it into a class"], 0, "Caching returns stored results for repeated arguments."),
                    ],
                ),
            ],
            "challenge": challenge(
                "tested-python-package", "Package and test a small library", minutes=180, skills=["Python", "Testing", "Packaging"],
                brief="Turn useful code, such as a CGPA calculator or a résumé keyword checker, into a small installable package with a pyproject.toml, type hints and a pytest suite, linted and formatted automatically.",
                checklist=["Installs with pip install -e . from a pyproject.toml", "Public functions have type hints and mypy passes", "Tests cover normal, edge and error cases", "A linter and formatter run cleanly"],
            ),
        },
    ],
}
