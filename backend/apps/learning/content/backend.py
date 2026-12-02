from .helpers import FREE, GITHUB, MDN, POSTGRES, WIKI, challenge, concept, q, res

PATH = {
    "slug": "backend-engineer",
    "title": "Backend Engineer",
    "track": "Backend Engineer",
    "role_keywords": ["backend", "back-end", "software engineer", "software developer", "full stack", "full-stack", "fullstack", "sde", "developer", "python", "java"],
    "level": "beginner",
    "hours": 24,
    "summary": "Build the server side of real products: speak HTTP, design clean APIs, store data safely, and ship code with tests and containers.",
    "modules": [
        {
            "title": "How the web talks",
            "summary": "Requests, responses and the API contracts every backend lives by.",
            "concepts": [
                concept(
                    "http-basics", "HTTP requests and responses", minutes=15, skills=["HTTP"],
                    summary="Every web interaction is a request from a client and a response from a server. A request names a method (GET, POST, PUT, PATCH, DELETE), a path, headers and sometimes a body; the response carries a status code, headers and a body. Status codes group by their first digit: 2xx success, 3xx redirection, 4xx client errors and 5xx server errors.",
                    points=[
                        "GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes.",
                        "Common codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error.",
                        "HTTP is stateless: each request carries what the server needs, such as a token in a header.",
                    ],
                    resources=[
                        res("HTTP — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/HTTP", MDN, "docs", 20),
                        res("HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", MDN, "docs", 10),
                    ],
                    questions=[
                        q("recall", "Which status code means a new resource was created successfully?", ["200 OK", "201 Created", "204 No Content", "302 Found"], 1, "201 Created confirms the server made a new resource, usually after a POST."),
                        q("understand", "A client calls a protected endpoint without a valid login token. What should the server return?", ["401 Unauthorized", "404 Not Found", "500 Internal Server Error", "201 Created"], 0, "401 tells the client to authenticate. 403 is for a signed-in user who lacks permission."),
                        q("apply", "You want to change only a student's phone number without sending the whole profile. Which method fits best?", ["GET", "PUT", "PATCH", "DELETE"], 2, "PATCH applies a partial update; PUT replaces the whole resource."),
                    ],
                ),
                concept(
                    "rest-api-design", "Designing REST APIs", minutes=20, skills=["REST APIs"],
                    summary="A REST API models your domain as resources with stable URLs, uses HTTP methods for actions and returns predictable JSON. Good APIs are consistent: plural nouns for collections, ids for items, pagination for long lists and clear error bodies.",
                    points=[
                        "Use nouns for resources: /jobs, /jobs/42, /jobs/42/applications.",
                        "Let the method carry the verb; avoid URLs like /getJobs.",
                        "Paginate long lists and return errors with a status code and a readable message.",
                    ],
                    resources=[
                        res("API design guide", "https://cloud.google.com/apis/design", ("Google Cloud", "CC BY 4.0"), "docs", 30),
                        res("REST — MDN glossary", "https://developer.mozilla.org/en-US/docs/Glossary/REST", MDN, "article", 5),
                    ],
                    questions=[
                        q("recall", "In REST, what should a URL usually name?", ["An action, such as /createJob", "A resource, such as /jobs", "A database table and its columns", "The server's IP address"], 1, "URLs name resources; the HTTP method says what to do with them."),
                        q("understand", "Why paginate GET /jobs instead of returning every job at once?", ["HTTP requires it", "It keeps responses small and fast as the data grows", "It stops clients from caching", "It hides jobs from recruiters"], 1, "Unbounded lists get slow and expensive; pages keep each response bounded."),
                        q("apply", "Which endpoint best lists the applications for job 42?", ["GET /getApplications?job=42", "POST /jobs/42/list", "GET /jobs/42/applications", "GET /applications/jobs/list/42"], 2, "A nested collection under the job reads naturally and follows REST conventions."),
                    ],
                ),
                concept(
                    "json-data-contracts", "JSON and data contracts", minutes=12, skills=["REST APIs"],
                    summary="JSON is the common language between frontends and backends: objects, arrays, strings, numbers, booleans and null. Treat your JSON shape as a contract — document it, validate input at the edge and change it carefully so existing clients keep working.",
                    points=[
                        "JSON has six value types: object, array, string, number, boolean and null.",
                        "Validate every incoming payload on the server before trusting it.",
                        "Adding fields is safe; removing or renaming one breaks clients, so deprecate first.",
                    ],
                    resources=[
                        res("Introducing JSON", "https://www.json.org/json-en.html", ("json.org", FREE), "docs", 10),
                        res("Working with JSON", "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/JSON", MDN, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which of these is NOT a JSON value type?", ["string", "boolean", "date", "null"], 2, "JSON has no date type; dates travel as strings, usually in ISO 8601 format."),
                        q("understand", "Why validate a JSON payload on the server even if the frontend already checks it?", ["JSON is slower than XML", "Any client can call the API directly, skipping the frontend", "Browsers remove validation", "Validation makes responses smaller"], 1, "The server can't trust the client: anyone can send any payload."),
                        q("apply", "Mobile apps read a field called 'name'. You want to call it 'full_name'. What's the safest change?", ["Rename it today", "Add 'full_name', keep 'name' until clients move, then remove it", "Delete 'name' and return an error", "Change its type to a number"], 1, "Adding first and removing later keeps old clients working during the move."),
                    ],
                ),
            ],
            "challenge": challenge(
                "design-a-jobs-api", "Design a jobs API", minutes=90, skills=["REST APIs", "HTTP"],
                brief="Write the API contract for a small jobs board: list jobs with pagination, view one job, apply to a job and list a job's applications. Share it as a README or an OpenAPI file in a public repository.",
                checklist=["Endpoints use nouns and the right methods", "Every endpoint lists its success and error status codes", "List endpoints are paginated", "Request and response bodies are shown as JSON examples"],
            ),
        },
        {
            "title": "Data that lasts",
            "summary": "Model data in SQL, query it well and keep it consistent.",
            "concepts": [
                concept(
                    "sql-queries-joins", "SQL queries and joins", minutes=25, skills=["SQL", "PostgreSQL"],
                    summary="SQL reads data with SELECT, filters with WHERE, groups with GROUP BY and combines tables with JOIN. An INNER JOIN keeps rows that match in both tables; a LEFT JOIN keeps every row of the left table and fills missing matches with NULL.",
                    points=[
                        "SELECT columns FROM table WHERE condition ORDER BY column LIMIT n.",
                        "INNER JOIN returns only matches; LEFT JOIN keeps all rows of the left table.",
                        "Summarise with COUNT, SUM and AVG together with GROUP BY.",
                    ],
                    resources=[
                        res("Joins between tables", "https://www.postgresql.org/docs/current/tutorial-join.html", POSTGRES, "docs", 20),
                        res("Relational Database course", "https://www.freecodecamp.org/learn/relational-database/", ("freeCodeCamp", "BSD-3-Clause"), "course", 300),
                    ],
                    questions=[
                        q("recall", "Which clause filters rows before they are grouped?", ["WHERE", "ORDER BY", "LIMIT", "SELECT"], 0, "WHERE filters rows first; HAVING filters groups after GROUP BY."),
                        q("understand", "You LEFT JOIN students to applications. A student who never applied appears with…", ["No row at all", "A row with NULLs in the application columns", "An error", "A duplicate row"], 1, "LEFT JOIN keeps every student; unmatched application columns are NULL."),
                        q("apply", "Which query counts applications per job?", ["SELECT job_id, COUNT(*) FROM applications GROUP BY job_id", "SELECT COUNT(job_id) FROM jobs ORDER BY job_id", "SELECT * FROM applications WHERE COUNT(*) > 0", "SELECT job_id FROM applications LIMIT COUNT"], 0, "GROUP BY job_id with COUNT(*) gives one count per job."),
                    ],
                ),
                concept(
                    "schema-design-indexes", "Schema design and indexes", minutes=20, skills=["SQL", "PostgreSQL"],
                    summary="Good schemas give each fact one home: tables for entities, foreign keys for relationships and constraints that stop bad data. Indexes are sorted lookups that make filtering and joining fast, at the cost of extra storage and slower writes.",
                    points=[
                        "Normalise: store each fact once and link tables with foreign keys.",
                        "Unique and foreign-key constraints let the database enforce your rules.",
                        "Index the columns you filter, join or sort on most — not every column.",
                    ],
                    resources=[
                        res("Indexes", "https://www.postgresql.org/docs/current/indexes.html", POSTGRES, "docs", 25),
                        res("Use The Index, Luke", "https://use-the-index-luke.com/", ("Markus Winand", FREE), "book", 60),
                    ],
                    questions=[
                        q("recall", "What does a foreign key do?", ["Encrypts a column", "Links a row to a row in another table and keeps that link valid", "Makes a column faster to sort", "Stores JSON"], 1, "A foreign key references another table, and the database rejects links to rows that don't exist."),
                        q("understand", "What's the main cost of adding an index?", ["Reads become slower", "Writes become slower and storage grows", "The table can no longer be joined", "Queries return fewer rows"], 1, "Every insert or update must also update the index."),
                        q("apply", "Students often search jobs by city. Which column should you index first?", ["jobs.city", "jobs.description", "jobs.created_by_ip", "Every column"], 0, "Index the column used in frequent filters; long descriptions rarely benefit."),
                    ],
                ),
                concept(
                    "transactions-acid", "Transactions and ACID", minutes=15, skills=["SQL", "PostgreSQL"],
                    summary="A transaction groups several changes so they all happen or none do. ACID names the guarantees: atomicity, consistency, isolation and durability. Use a transaction whenever two writes must stay in step, such as moving credits or booking the last seat.",
                    points=[
                        "BEGIN … COMMIT applies all changes; ROLLBACK undoes them.",
                        "Atomicity means all or nothing; durability means committed data survives crashes.",
                        "Isolation stops concurrent transactions from seeing each other's half-done work.",
                    ],
                    resources=[
                        res("Transactions", "https://www.postgresql.org/docs/current/tutorial-transactions.html", POSTGRES, "docs", 15),
                        res("ACID", "https://en.wikipedia.org/wiki/ACID", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does the A in ACID stand for?", ["Availability", "Atomicity", "Accuracy", "Authentication"], 1, "Atomicity means a transaction's changes happen entirely or not at all."),
                        q("understand", "Halfway through transferring XP between two users, the server crashes. With a transaction, what happens?", ["One user keeps the XP and the other loses it", "Both changes are rolled back", "The database deletes both users", "The transfer finishes anyway"], 1, "Uncommitted work is rolled back, so the balances stay consistent."),
                        q("apply", "Two students book the last mentor slot at the same moment. What prevents a double booking?", ["A loading spinner", "A transaction with a unique constraint on the slot", "Caching the slot in the browser", "Emailing both students"], 1, "The database enforces one booking per slot; the second transaction fails cleanly."),
                    ],
                ),
            ],
            "challenge": challenge(
                "model-a-placement-database", "Model a placement database", minutes=120, skills=["SQL", "PostgreSQL"],
                brief="Design tables for students, companies, jobs and applications. Write the CREATE TABLE statements with keys and constraints, then three queries: open jobs by city, applications per job, and students with no applications.",
                checklist=["Every table has a primary key", "Relationships use foreign keys", "A unique constraint stops duplicate applications", "Your three queries run on sample data"],
            ),
        },
        {
            "title": "Ship it",
            "summary": "Version control, tests and containers: how professional teams ship.",
            "concepts": [
                concept(
                    "git-workflow", "Git and GitHub workflow", minutes=20, skills=["Git"],
                    summary="Git records snapshots of your project so you can branch, experiment and merge safely. Teams work on short-lived branches, open pull requests for review and merge into main once the checks pass.",
                    points=[
                        "commit saves a snapshot, branch starts a separate line of work, merge joins them.",
                        "Pull requests are where code is reviewed and tested before it reaches main.",
                        "Small commits with messages that say why, not just what.",
                    ],
                    resources=[
                        res("Pro Git book", "https://git-scm.com/book/en/v2", ("Scott Chacon and Ben Straub", "CC BY-NC-SA 3.0"), "book", 120),
                        res("Get started with GitHub", "https://docs.github.com/en/get-started", GITHUB, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which command records a snapshot of staged changes?", ["git push", "git commit", "git clone", "git status"], 1, "git commit saves the snapshot locally; git push sends it to a remote."),
                        q("understand", "Why work on a branch instead of committing straight to main?", ["Branches make Git faster", "Work can be reviewed and tested before it affects everyone", "main can't hold commits", "Branches delete old code"], 1, "Branches isolate work in progress until it passes review and checks."),
                        q("apply", "You committed a password by mistake and haven't pushed yet. What's the first step?", ["Push quickly before anyone notices", "Remove it and rewrite the commit before pushing, then change the password", "Rename the file", "Delete the repository"], 1, "Fix history before it leaves your machine, and treat the secret as leaked."),
                    ],
                ),
                concept(
                    "testing-basics", "Unit and integration tests", minutes=20, skills=["Testing"],
                    summary="Automated tests check that code does what you expect every time it changes. Unit tests check one small piece in isolation; integration tests check pieces working together, such as an API and its database. Writing a failing test first (test-driven development) defines the behaviour you build next.",
                    points=[
                        "Arrange, act, assert: set up data, run the code, check the result.",
                        "Unit tests are fast and many; integration tests are fewer and broader.",
                        "Red, green, refactor: a failing test, the simplest pass, then clean-up.",
                    ],
                    resources=[
                        res("Get started with pytest", "https://docs.pytest.org/en/stable/getting-started.html", ("pytest", "MIT"), "docs", 20),
                        res("unittest — Python docs", "https://docs.python.org/3/library/unittest.html", ("Python docs", "PSF Licence"), "docs", 30),
                    ],
                    questions=[
                        q("recall", "In test-driven development, what comes first?", ["Writing the feature", "Writing a failing test", "Deploying to production", "Refactoring"], 1, "TDD starts red: a failing test that describes the behaviour."),
                        q("understand", "Why keep most tests as fast unit tests?", ["They need a real database", "They run in seconds, so developers run them on every change", "They replace code review", "They test the user interface"], 1, "Fast feedback means tests get run often and bugs are caught early."),
                        q("apply", "A function returns the wrong discount for students. What should you do before fixing it?", ["Delete the function", "Write a test that reproduces the wrong discount", "Turn off the tests", "Fix it and hope"], 1, "A failing test proves the bug and stops it coming back."),
                    ],
                ),
                concept(
                    "docker-containers", "Containers with Docker", minutes=20, skills=["Docker"],
                    summary="A container packages an app with everything it needs, so it behaves the same on a laptop and a server. You describe the image in a Dockerfile, build it once and run it anywhere Docker runs; Docker Compose starts several containers together, such as an API, a database and a cache.",
                    points=[
                        "An image is the blueprint; a container is a running instance of it.",
                        "A Dockerfile lists the steps: base image, copy code, install dependencies, start command.",
                        "Keep secrets out of images; pass them in as environment variables at run time.",
                    ],
                    resources=[
                        res("Get started with Docker", "https://docs.docker.com/get-started/", ("Docker docs", "Apache-2.0"), "docs", 45),
                        res("Docker Compose", "https://docs.docker.com/compose/", ("Docker docs", "Apache-2.0"), "docs", 20),
                    ],
                    questions=[
                        q("recall", "What's the difference between an image and a container?", ["They are the same thing", "An image is a blueprint; a container is a running instance", "A container is stored on Docker Hub; an image runs", "Images only work on Linux"], 1, "Build an image once, then start as many containers from it as you need."),
                        q("understand", "Why do containers reduce 'works on my machine' problems?", ["They make code faster", "The app ships with its runtime and dependencies", "They remove the need for tests", "They only run in the cloud"], 1, "Everything the app needs travels in the image, so environments match."),
                        q("apply", "Your API needs a database password. Where should it go?", ["Hard-coded in the Dockerfile", "In an environment variable or secret set when the container runs", "In the image's README", "In a public GitHub issue"], 1, "Secrets baked into images leak to anyone who can pull the image."),
                    ],
                ),
            ],
            "challenge": challenge(
                "containerise-and-test", "Containerise and test a small API", minutes=120, skills=["Docker", "Testing", "Git"],
                brief="Take a small API (yours, or the jobs API from module 1), add three tests, write a Dockerfile and a docker-compose.yml with a database, and push it to GitHub with a short README.",
                checklist=["Tests run with one command and pass", "docker compose up starts the API and the database", "No secrets are committed", "The README explains how to run it"],
            ),
        },
    ],
}
