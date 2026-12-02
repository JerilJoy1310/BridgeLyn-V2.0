from .helpers import FREE, GITHUB, MDN, WIKI, challenge, concept, q, res

FOWLER = ("martinfowler.com", FREE)
PLAYWRIGHT = ("Playwright docs", "Apache 2.0")
SELENIUM = ("Selenium docs", FREE)
K6 = ("Grafana k6 docs", FREE)
W3C = ("W3C WAI", "W3C Document License")
MOZILLA = ("Mozilla", FREE)

PATH = {
    "slug": "software-testing",
    "title": "Software Testing & QA Automation",
    "track": "QA Engineer",
    "role_keywords": ["qa", "quality assurance", "testing", "tester", "test engineer", "sdet", "automation test", "test automation", "quality engineer"],
    "level": "beginner",
    "hours": 22,
    "summary": "From manual testing to SDET skills: test levels and the pyramid, test design techniques, bug reports, UI automation with Playwright, API testing, test data and mocks, testing in CI, performance and accessibility testing.",
    "modules": [
        {
            "title": "Testing foundations",
            "summary": "What to test, how to design tests and how to report what you find.",
            "concepts": [
                concept(
                    "testing-levels-pyramid", "Test levels and the test pyramid", minutes=20, skills=["Software testing"],
                    summary="Testing happens at several levels. Unit tests check one small piece of code, integration tests check pieces working together (such as code and a database), system or end-to-end tests check whole user journeys, and acceptance tests check that the software meets the business need. The test pyramid says to write many fast unit tests, fewer integration tests and only a handful of slow end-to-end tests. Testing also has a vocabulary interviewers use: verification versus validation, smoke versus regression, and functional versus non-functional testing.",
                    points=[
                        "Unit → integration → end-to-end → acceptance: each level checks a bigger piece.",
                        "The pyramid: many fast unit tests, fewer integration tests, few end-to-end tests.",
                        "Smoke tests check the basics work; regression tests check old features still work.",
                    ],
                    resources=[
                        res("The practical test pyramid", "https://martinfowler.com/articles/practical-test-pyramid.html", FOWLER, "article", 45),
                        res("Software testing", "https://en.wikipedia.org/wiki/Software_testing", WIKI, "article", 25),
                    ],
                    questions=[
                        q("recall", "Which tests should a team have the most of, according to the test pyramid?", ["End-to-end tests", "Manual tests", "Acceptance tests", "Unit tests"], 3, "Unit tests are fast and cheap, so they form the wide base."),
                        q("understand", "Why not test everything through the user interface?", ["UI tests are slow and break easily, so a large suite becomes expensive to run and maintain", "The UI can't be tested", "UI tests find no bugs", "Unit tests are slower"], 0, "Push checks down to the fastest level that can catch the bug."),
                        q("apply", "After a release, you run a quick check that the app opens, users can log in and the home page loads. What's this called?", ["A load test", "A smoke test", "A unit test", "A penetration test"], 1, "Smoke tests check that the basics work before deeper testing."),
                    ],
                ),
                concept(
                    "test-case-design", "Designing test cases", minutes=25, skills=["Software testing", "Test design"],
                    summary="You can't test every possible input, so you choose cases that are most likely to find bugs. Equivalence partitioning splits inputs into groups the program should treat the same, then tests one value from each. Boundary value analysis tests the edges, because off-by-one mistakes live there: if a CGPA must be 6.0 to 10.0, test 5.99, 6.0, 10.0 and 10.01. Decision tables cover combinations of conditions, and every feature needs negative tests that check bad input is rejected clearly.",
                    points=[
                        "Equivalence partitioning: one test per group of inputs treated alike.",
                        "Boundary values: test just inside and just outside every limit.",
                        "Decision tables for combinations; negative tests for bad input.",
                    ],
                    resources=[
                        res("Equivalence partitioning", "https://en.wikipedia.org/wiki/Equivalence_partitioning", WIKI, "article", 10),
                        res("Boundary-value analysis", "https://en.wikipedia.org/wiki/Boundary-value_analysis", WIKI, "article", 10),
                        res("Decision table", "https://en.wikipedia.org/wiki/Decision_table", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which technique tests values just inside and just outside a limit?", ["Equivalence partitioning", "Exploratory testing", "Boundary value analysis", "Smoke testing"], 2, "Bugs cluster at the edges of valid ranges."),
                        q("understand", "Why test one value from each equivalence partition instead of every value?", ["Values in a partition should behave the same, so one represents the group", "Testing more values is illegal", "Partitions contain only one value", "It finds no bugs"], 0, "It gives good coverage with far fewer tests."),
                        q("apply", "Age must be from 18 to 30 to register. Which set of inputs is best?", ["20, 25, 28", "17, 18, 30, 31", "0 and 100", "Only 18"], 1, "17 and 31 are just outside the limits; 18 and 30 are just inside."),
                    ],
                ),
                concept(
                    "bug-reports", "Writing bug reports developers can act on", minutes=15, skills=["Software testing", "Bug reporting"],
                    summary="A good bug report lets a developer reproduce the problem in minutes. Give it a specific title, numbered steps to reproduce, the expected result and the actual result, plus the environment (device, browser, app version) and evidence such as screenshots, videos or logs. Severity describes how bad the impact is, and priority says how soon it should be fixed; they're set separately. Report one bug per ticket, check for duplicates first and stick to facts, not blame.",
                    points=[
                        "Title, steps to reproduce, expected result, actual result, environment and evidence.",
                        "Severity is the impact; priority is how soon to fix it.",
                        "One bug per report; search for duplicates first; facts, not blame.",
                    ],
                    resources=[
                        res("Bug writing guidelines", "https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html", MOZILLA, "docs", 15),
                        res("Software bug", "https://en.wikipedia.org/wiki/Software_bug", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which detail lets a developer see the problem for themselves?", ["Steps to reproduce", "The tester's opinion", "The number of bugs found today", "A long title"], 0, "Clear, numbered steps are the heart of a bug report."),
                        q("understand", "A typo on the About page affects no function, but the CEO wants it fixed today. How do severity and priority compare?", ["High severity, low priority", "Low severity, high priority", "Both high", "Both low"], 1, "The impact is small, but the business wants it fixed soon."),
                        q("apply", "Which is the most useful bug title?", ["App broken!!", "Bug in login", "Please fix ASAP", "Login fails with 'Server error' when the email contains a + sign (Android 14, v2.3.1)"], 3, "A specific title says what, where and when."),
                    ],
                ),
            ],
            "challenge": challenge(
                "test-plan-for-a-feature", "Write a test plan and find real bugs", minutes=150, skills=["Software testing", "Test design", "Bug reporting"],
                brief="Pick a feature of a public practice site (such as the-internet.herokuapp.com or saucedemo.com) or an open-source app. Write a short test plan, design at least fifteen test cases using partitions and boundaries, run them, and write up any bugs or oddities you find.",
                checklist=["A one-page test plan: scope, approach and what's out of scope", "At least fifteen test cases, including boundary and negative cases", "Results recorded for every case", "At least two clear bug or issue reports, with steps and evidence"],
            ),
        },
        {
            "title": "Test automation",
            "summary": "Automate UI and API checks, and control your test data.",
            "concepts": [
                concept(
                    "ui-automation-playwright", "UI automation with Playwright", minutes=30, skills=["Test automation", "Playwright"],
                    summary="Playwright and Selenium drive real browsers to test web apps the way users do. Playwright waits automatically for elements to be ready, which removes the main source of flaky tests: hard-coded sleeps. Find elements the way a user would, by role, label or text (getByRole('button', { name: 'Apply' })), rather than by brittle CSS paths. Each test should be independent and assert what the user sees, and the page object pattern keeps selectors for a page in one place.",
                    points=[
                        "Prefer user-facing locators (role, label, text) to long CSS or XPath selectors.",
                        "Rely on auto-waiting and web-first assertions, never fixed sleeps.",
                        "Independent tests; page objects keep selectors in one place.",
                    ],
                    resources=[
                        res("Getting started with Playwright", "https://playwright.dev/docs/intro", PLAYWRIGHT, "docs", 20),
                        res("Locators", "https://playwright.dev/docs/locators", PLAYWRIGHT, "docs", 20),
                        res("Best practices", "https://playwright.dev/docs/best-practices", PLAYWRIGHT, "docs", 20),
                        res("Selenium documentation", "https://www.selenium.dev/documentation/", SELENIUM, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which locator is most robust?", ["div > div:nth-child(3) > span", "getByRole('button', { name: 'Apply' })", "//html/body/div[2]/div[5]", "A pixel position on the screen"], 1, "User-facing locators survive layout changes."),
                        q("understand", "Why are fixed sleeps (wait 5 seconds) bad in UI tests?", ["They're either too short (flaky) or too long (slow)", "Browsers can't wait", "They're not allowed in JavaScript", "They make tests too fast"], 0, "Wait for a condition, not for a guess at the time."),
                        q("apply", "A login test sometimes fails because the dashboard loads slowly. What's the right fix?", ["Add a 10-second sleep", "Run it only on fast machines", "Delete the test", "Assert on a dashboard element with an auto-waiting assertion"], 3, "An auto-waiting assertion waits exactly as long as needed."),
                    ],
                ),
                concept(
                    "api-testing", "API testing", minutes=25, skills=["API testing", "Test automation"],
                    summary="Most features run through APIs, and API tests are faster and steadier than UI tests. For each endpoint, check the status code, the shape and values of the response body, headers such as Content-Type, and error cases: missing fields, wrong types, unauthorised and forbidden access. Explore by hand with a client such as Hoppscotch or Postman, then automate the checks in code so they run on every change. Test the contract the frontend relies on, so a backend change can't silently break it.",
                    points=[
                        "Check status codes, response body, headers and error cases.",
                        "Test authentication: 401 without a login, 403 for someone else's data.",
                        "Explore by hand, then automate, so checks run on every change.",
                    ],
                    resources=[
                        res("API testing with Playwright", "https://playwright.dev/docs/api-testing", PLAYWRIGHT, "docs", 20),
                        res("HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", MDN, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which status code means 'you're logged in but not allowed to see this'?", ["200", "401", "403", "500"], 2, "401 is 'not authenticated'; 403 is 'authenticated but forbidden'."),
                        q("understand", "Why test the API directly instead of only through the UI?", ["APIs never change", "API tests are faster and pinpoint whether the bug is in the backend", "The UI can't call APIs", "It's required by law"], 1, "Testing below the UI is quicker and more precise."),
                        q("apply", "Student A requests /api/applications/42, which belongs to Student B. What should your test expect?", ["403 or 404, and none of B's data", "200 with B's data", "A redirect to the home page", "500"], 0, "Users must never see other users' records."),
                    ],
                ),
                concept(
                    "test-data-mocks", "Test data, mocks and stubs", minutes=20, skills=["Test automation", "Software testing"],
                    summary="Tests need predictable data. Create each test's data in its setup (with factories or fixtures) and clean up afterwards, so tests pass in any order and on any machine. Replace slow or unpredictable dependencies, such as payment gateways, email and third-party APIs, with test doubles: a stub returns canned answers, a mock also checks it was called correctly and a fake is a lightweight working version, such as an in-memory database. Never test against real customer data or production systems.",
                    points=[
                        "Each test creates its own data and cleans up; no shared, order-dependent state.",
                        "Stubs return canned answers; mocks also verify calls; fakes are simple working versions.",
                        "Never use real customer data or production systems in tests.",
                    ],
                    resources=[
                        res("Mocks aren't stubs", "https://martinfowler.com/articles/mocksArentStubs.html", FOWLER, "article", 40),
                        res("Test double", "https://martinfowler.com/bliki/TestDouble.html", FOWLER, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does a stub do?", ["Returns canned answers in place of a real dependency", "Encrypts test data", "Deletes the database", "Runs tests in parallel"], 0, "Stubs stand in for a dependency with fixed responses."),
                        q("understand", "Why should each test create its own data?", ["Shared data is illegal", "Tests then pass in any order and don't break each other", "It makes tests slower on purpose", "Databases require it"], 1, "Independence removes order-dependent failures."),
                        q("apply", "Your checkout tests call the real payment gateway and sometimes fail at night. What's the fix?", ["Run the tests only in the morning", "Delete the checkout tests", "Replace the gateway with a stub or the provider's sandbox in tests", "Use a real card"], 2, "Control the dependency so the test result depends only on your code."),
                    ],
                ),
            ],
            "challenge": challenge(
                "automate-a-test-suite", "Automate UI and API tests", minutes=240, skills=["Test automation", "Playwright", "API testing"],
                brief="Write an automated suite for a practice site or an open-source app: at least eight UI tests with Playwright (or Selenium) using user-facing locators, and at least five API tests that check status codes, bodies and error cases. Make the suite pass reliably five runs in a row.",
                checklist=["At least eight UI tests with role, label or text locators and no fixed sleeps", "At least five API tests, including error and permission cases", "Test data created by the tests themselves", "Five green runs in a row, with a short README on how to run them"],
            ),
        },
        {
            "title": "Quality at scale",
            "summary": "Tests in CI, performance and accessibility.",
            "concepts": [
                concept(
                    "ci-testing", "Testing in continuous integration", minutes=20, skills=["Test automation", "CI/CD"],
                    summary="Tests are worth most when they run automatically on every change. A continuous integration (CI) pipeline, such as GitHub Actions, installs the project, runs the tests on each pull request and blocks the merge if they fail. Keep the pipeline fast by running the quickest tests first and splitting slow suites across parallel jobs, and save reports, screenshots and traces when something fails. A flaky test that fails at random teaches people to ignore red builds, so fix it or quarantine it quickly.",
                    points=[
                        "Run tests on every pull request and block merges when they fail.",
                        "Fast tests first, slow suites in parallel; keep reports, screenshots and traces.",
                        "Fix or quarantine flaky tests quickly; a build people ignore protects no one.",
                    ],
                    resources=[
                        res("GitHub Actions documentation", "https://docs.github.com/en/actions", GITHUB, "docs", 30),
                        res("Setting up CI with Playwright", "https://playwright.dev/docs/ci-intro", PLAYWRIGHT, "docs", 15),
                        res("Eradicating non-determinism in tests", "https://martinfowler.com/articles/nonDeterminism.html", FOWLER, "article", 30),
                    ],
                    questions=[
                        q("recall", "When should automated tests run in a CI setup?", ["Once a month", "On every push or pull request", "Only before a major release", "Only when a customer complains"], 1, "Running on every change catches problems while they're small."),
                        q("understand", "Why are flaky tests dangerous?", ["They use too much disk", "They're always slow", "They make people ignore failures, so real bugs slip through", "They can't run in CI"], 2, "Random failures erode trust in every red build."),
                        q("apply", "Your end-to-end suite takes 40 minutes in CI. What helps most?", ["Run it in parallel shards, with fast unit tests first", "Run it once a week", "Delete half the tests at random", "Add sleeps"], 0, "Parallelism and ordering cut wait time without losing coverage."),
                    ],
                ),
                concept(
                    "performance-testing", "Performance and load testing", minutes=20, skills=["Performance testing"],
                    summary="Performance testing checks how fast and stable a system is under load. Load types answer different questions: a smoke test checks the script works, an average-load test checks normal traffic, a stress test goes beyond it, a spike test jumps suddenly (such as results day), a soak test runs for hours to reveal leaks and a breakpoint test finds the limit. Report percentiles such as p95 latency and error rates rather than averages, which hide the slowest users. Tools such as k6 and JMeter script the virtual users.",
                    points=[
                        "Smoke, average-load, stress, spike, soak and breakpoint tests answer different questions.",
                        "Report p95 or p99 latency and error rate; averages hide slow users.",
                        "Test in a production-like environment, never against production without permission.",
                    ],
                    resources=[
                        res("Load test types", "https://grafana.com/docs/k6/latest/testing-guides/test-types/", K6, "docs", 20),
                        res("Grafana k6 documentation", "https://grafana.com/docs/k6/latest/", K6, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which test runs a normal load for many hours to reveal memory leaks?", ["A smoke test", "A spike test", "A soak test", "A unit test"], 2, "Soak tests reveal problems that build up over time."),
                        q("understand", "Why report p95 latency rather than the average?", ["Averages hide the slow experience of a meaningful share of users", "p95 is always lower", "Averages can't be calculated", "Tools only show p95"], 0, "p95 means 95% of requests were at least that fast."),
                        q("apply", "Thousands of students will check placement results at 10 a.m. on one day. Which test fits?", ["A soak test over a week", "A smoke test", "A unit test", "A spike test that jumps to that traffic"], 3, "A spike test models a sudden rush."),
                    ],
                ),
                concept(
                    "accessibility-exploratory", "Exploratory and accessibility testing", minutes=20, skills=["Software testing", "Accessibility testing"],
                    summary="Scripted tests check what you expected; exploratory testing finds what you didn't. Set a time-boxed charter ('explore the application form with unusual names and slow networks for 45 minutes'), take notes and turn discoveries into bug reports and new automated checks. Accessibility testing checks that people with disabilities can use the product: navigate with the keyboard alone, use a screen reader, zoom to 200% and check colour contrast. Automated tools such as axe catch some issues, but manual checks are still needed for the rest.",
                    points=[
                        "Exploratory testing: a time-boxed charter, notes and follow-up bugs or tests.",
                        "Accessibility: keyboard only, screen reader, 200% zoom and contrast checks.",
                        "Automated tools like axe find some issues; manual checks find the rest.",
                    ],
                    resources=[
                        res("Exploratory testing", "https://en.wikipedia.org/wiki/Exploratory_testing", WIKI, "article", 10),
                        res("Easy checks: a first review of web accessibility", "https://www.w3.org/WAI/test-evaluate/preliminary/", W3C, "docs", 30),
                        res("axe-core", "https://github.com/dequelabs/axe-core", ("Deque axe-core", "MPL 2.0"), "tool", 15),
                    ],
                    questions=[
                        q("recall", "What is a test charter?", ["A legal contract", "A short mission and time box for an exploratory session", "A list of automated tests", "A bug report template"], 1, "The charter focuses exploration without scripting every step."),
                        q("understand", "Why aren't automated accessibility scanners enough on their own?", ["They're too slow", "They only work in Chrome", "Many issues, such as confusing focus order or unclear labels, need a person to judge", "They report too few colours"], 2, "Tools catch mechanical issues; humans judge whether it actually works."),
                        q("apply", "Which is the quickest first accessibility check on a sign-up form?", ["Complete the form using only the keyboard", "Check the server logs", "Run a load test", "Read the CSS file"], 0, "If you can't reach and use every control by keyboard, many users can't either."),
                    ],
                ),
            ],
            "challenge": challenge(
                "quality-pipeline", "Build a quality pipeline", minutes=240, skills=["CI/CD", "Performance testing", "Accessibility testing", "Test automation"],
                brief="Run your automated suite in GitHub Actions on every pull request, add a small k6 load test with clear thresholds, and run one exploratory session plus an accessibility check on a key page. Write a one-page quality report with what you found and what you'd do next.",
                checklist=["Tests run in CI on every pull request, with failure artefacts saved", "A k6 script with a p95 threshold, and its results", "An exploratory charter with notes, plus keyboard and axe accessibility results", "A one-page quality report with prioritised next steps"],
            ),
        },
    ],
}
