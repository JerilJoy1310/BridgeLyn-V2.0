from .helpers import CARPENTRIES, FREE, OWASP, POSTGRES, WIKI, challenge, concept, on_bridgelyn, q, res

SQLITE = ("SQLite docs", "Public domain")
USE_THE_INDEX = ("Use The Index, Luke (Markus Winand)", FREE)
SQLBOLT = ("SQLBolt", FREE)

SQL_LAB = on_bridgelyn("Practise in the Bridgelyn SQL lab", "/learn/lab?tab=sql")

PATH = {
    "slug": "sql-databases",
    "title": "SQL & Databases",
    "track": "Database Developer",
    "role_keywords": ["sql", "database", "databases", "dba", "plsql", "pl/sql", "postgres", "mysql"],
    "level": "beginner",
    "hours": 22,
    "summary": "From your first SELECT to running a real database: filtering, grouping, joins, schema design, normalisation, transactions, indexes and query plans, window functions, security and backups.",
    "modules": [
        {
            "title": "Querying with SQL",
            "summary": "Ask questions of your data: filter, sort, group and join.",
            "concepts": [
                concept(
                    "sql-select-filter", "SELECT, WHERE and ORDER BY", minutes=20, skills=["SQL"],
                    summary="SQL asks a database for data by describing what you want, not how to find it. SELECT picks the columns, FROM names the table, WHERE keeps the rows that match a condition and ORDER BY sorts the result; LIMIT returns just the first few rows. Conditions combine with AND, OR and NOT, and IN, BETWEEN and LIKE cover common patterns. NULL means 'unknown', so test for it with IS NULL, never with = NULL.",
                    points=[
                        "SELECT columns FROM table WHERE condition ORDER BY column LIMIT n.",
                        "Combine conditions with AND and OR; IN, BETWEEN and LIKE cover common patterns.",
                        "NULL means unknown: use IS NULL and IS NOT NULL.",
                    ],
                    resources=[
                        res("Querying a table", "https://www.postgresql.org/docs/current/tutorial-select.html", POSTGRES, "docs", 15),
                        res("Databases and SQL", "https://swcarpentry.github.io/sql-novice-survey/", CARPENTRIES, "course", 180),
                        res("SQLBolt interactive lessons", "https://sqlbolt.com/", SQLBOLT, "interactive", 60),
                        SQL_LAB,
                    ],
                    questions=[
                        q("recall", "Which clause keeps only the rows that match a condition?", ["ORDER BY", "WHERE", "SELECT", "LIMIT"], 1, "WHERE filters rows before anything is returned."),
                        q("understand", "Some phone numbers are missing, yet WHERE phone = NULL returns no rows. Why?", ["NULL means unknown, so = NULL is never true; use IS NULL", "NULL is stored as the text 'NULL'", "The phone column is hidden", "WHERE can't test text columns"], 0, "Any comparison with NULL is unknown, not true."),
                        q("apply", "Which query lists CSE students with a CGPA of 8 or more, highest first?", ["SELECT * FROM students ORDER BY cgpa WHERE branch = 'CSE'", "SELECT * FROM students WHERE branch = 'CSE' OR cgpa >= 8", "SELECT * FROM students WHERE branch = 'CSE' AND cgpa >= 8 ORDER BY cgpa DESC", "SELECT branch FROM students LIMIT 8"], 2, "Both conditions must hold (AND), and DESC sorts highest first."),
                    ],
                ),
                concept(
                    "sql-aggregate-group", "COUNT, SUM and GROUP BY", minutes=20, skills=["SQL"],
                    summary="Aggregate functions (COUNT, SUM, AVG, MIN and MAX) turn many rows into one value. GROUP BY splits the rows into groups first, so you get one result per group, such as the number of students in each branch. WHERE filters rows before grouping, and HAVING filters the groups afterwards. Every column in the SELECT list must either appear in GROUP BY or sit inside an aggregate.",
                    points=[
                        "COUNT(*) counts rows; COUNT(column) skips NULLs.",
                        "GROUP BY returns one row per group; each selected column is grouped or aggregated.",
                        "WHERE filters rows before grouping; HAVING filters groups after.",
                    ],
                    resources=[
                        res("Aggregate functions", "https://www.postgresql.org/docs/current/tutorial-agg.html", POSTGRES, "docs", 15),
                        res("The SELECT statement", "https://www.sqlite.org/lang_select.html", SQLITE, "docs", 30),
                        SQL_LAB,
                    ],
                    questions=[
                        q("recall", "Which clause filters groups after aggregation?", ["WHERE", "ORDER BY", "HAVING", "LIMIT"], 2, "HAVING runs on the grouped results."),
                        q("understand", "COUNT(*) returns 120 but COUNT(phone) returns 112. Why?", ["COUNT(phone) skips rows where phone is NULL", "COUNT(*) counts some rows twice", "phone contains duplicates", "COUNT(phone) is rounded down"], 0, "COUNT(column) counts only non-NULL values."),
                        q("apply", "Which query lists branches with more than 50 students?", ["SELECT branch FROM students WHERE COUNT(*) > 50", "SELECT branch FROM students ORDER BY 50", "SELECT COUNT(branch > 50) FROM students", "SELECT branch, COUNT(*) FROM students GROUP BY branch HAVING COUNT(*) > 50"], 3, "Group by branch, then keep the groups whose count passes 50."),
                    ],
                ),
                concept(
                    "sql-joins-relations", "Joins: combining tables", minutes=25, skills=["SQL"],
                    summary="Data is split across tables and linked by keys: an applications table holds a student_id that points to students.id. A JOIN brings related rows together. INNER JOIN keeps only the rows that match in both tables; LEFT JOIN keeps every row from the left table and fills the gaps with NULL, which is how you find students with no applications. Always state the join condition with ON, and give tables short aliases so the query stays readable.",
                    points=[
                        "Foreign keys link tables: applications.student_id → students.id.",
                        "INNER JOIN keeps matches only; LEFT JOIN keeps every left row, with NULLs where nothing matched.",
                        "LEFT JOIN … WHERE right.id IS NULL finds the rows with no match.",
                    ],
                    resources=[
                        res("Joins between tables", "https://www.postgresql.org/docs/current/tutorial-join.html", POSTGRES, "docs", 20),
                        res("Join (SQL)", "https://en.wikipedia.org/wiki/Join_(SQL)", WIKI, "article", 20),
                        SQL_LAB,
                    ],
                    questions=[
                        q("recall", "Which join keeps every row from the left table, even with no match?", ["INNER JOIN", "CROSS JOIN", "SELF JOIN", "LEFT JOIN"], 3, "LEFT JOIN keeps all left rows and fills missing columns with NULL."),
                        q("understand", "An INNER JOIN of students and applications returns fewer students than the students table holds. Why?", ["Joins delete rows", "Students with no applications have no match, so the INNER JOIN drops them", "The database has a bug", "An INNER JOIN returns at most 100 rows"], 1, "INNER JOIN keeps only rows found on both sides."),
                        q("apply", "How do you find students who haven't applied anywhere?", ["SELECT s.* FROM students s LEFT JOIN applications a ON a.student_id = s.id WHERE a.id IS NULL", "SELECT * FROM students s INNER JOIN applications a ON a.student_id = s.id", "SELECT * FROM applications WHERE student_id = 0", "SELECT * FROM students WHERE applications = NULL"], 0, "The LEFT JOIN keeps every student; the NULL check keeps those with no application."),
                    ],
                ),
            ],
            "challenge": challenge(
                "placement-sql-questions", "Answer ten placement questions with SQL", minutes=120, skills=["SQL"],
                brief="Load a small placement dataset (students, companies, drives and applications) into SQLite or PostgreSQL, or use the Bridgelyn SQL lab, and answer ten real questions with SQL, from 'how many students per branch?' to 'which companies made no offers?'.",
                checklist=["Ten questions, each with its query and result", "At least three queries use GROUP BY and at least three use joins", "One query uses a LEFT JOIN to find missing matches", "Queries and answers shared on GitHub or in your showcase"],
            ),
        },
        {
            "title": "Designing databases",
            "summary": "Schemas that make wrong data hard to store, and changes that never half-happen.",
            "concepts": [
                concept(
                    "db-schema-design", "Tables, keys and constraints", minutes=25, skills=["Database design", "SQL"],
                    summary="A good schema makes wrong data hard to store. Each table describes one kind of thing, each row has a primary key that identifies it, and foreign keys link related rows, so the database itself refuses an application from a student who doesn't exist. Constraints (NOT NULL, UNIQUE, CHECK and FOREIGN KEY) enforce your rules in one place, for every app that touches the data. Choose exact types: DATE for dates and NUMERIC or whole paise for money, never FLOAT.",
                    points=[
                        "A primary key identifies a row; a foreign key links it to a row in another table.",
                        "Constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY) enforce rules for every app.",
                        "Use exact types: DATE for dates, NUMERIC or integer paise for money.",
                    ],
                    resources=[
                        res("Constraints", "https://www.postgresql.org/docs/current/ddl-constraints.html", POSTGRES, "docs", 25),
                        res("Data types", "https://www.postgresql.org/docs/current/datatype.html", POSTGRES, "docs", 20),
                        res("Relational database", "https://en.wikipedia.org/wiki/Relational_database", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does a foreign key do?", ["Encrypts a column", "Makes every query faster", "Links a row to a row in another table, and rejects links to rows that don't exist", "Makes a column unique"], 2, "The database checks that the referenced row exists."),
                        q("understand", "Why enforce 'email must be unique' with a UNIQUE constraint instead of only in app code?", ["The database enforces it for every app, even when two requests arrive at the same moment", "Constraints are quicker to write", "App code can't check emails", "UNIQUE also validates the email format"], 0, "An app-level check can race; a constraint can't."),
                        q("apply", "Which type should store a package of ₹12.75 lakh exactly?", ["FLOAT", "TEXT", "BOOLEAN", "NUMERIC, or a whole number of rupees or paise"], 3, "Floating point can't represent many decimal amounts exactly."),
                    ],
                ),
                concept(
                    "db-normalisation", "Normalisation: one fact in one place", minutes=20, skills=["Database design"],
                    summary="Normalisation removes repeated data so that each fact is stored once. If a company's name and city are copied into every application row, a change must update thousands of rows, and some will be missed. First normal form means one value per cell; second and third normal forms move facts that depend on something other than the whole key into their own tables. Analytics systems sometimes denormalise on purpose for speed, but transactional databases start normalised.",
                    points=[
                        "Store each fact once and refer to it by key everywhere else.",
                        "1NF: one value per cell, with no repeating columns such as skill1, skill2, skill3.",
                        "3NF: every non-key column depends on the key, the whole key and nothing but the key.",
                    ],
                    resources=[
                        res("Database normalization", "https://en.wikipedia.org/wiki/Database_normalization", WIKI, "article", 25),
                        res("Third normal form", "https://en.wikipedia.org/wiki/Third_normal_form", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What's the main goal of normalisation?", ["Shorter queries", "Storing each fact once, so copies can't contradict each other", "Fewer tables", "Encrypting the data"], 1, "One fact in one place means one place to update."),
                        q("understand", "A students table has columns skill1, skill2 and skill3. What's wrong?", ["Nothing", "Columns can't hold text", "It needs a fourth skill column", "It breaks first normal form; skills belong in their own table, one row per student and skill"], 3, "Repeating columns cap the list and make queries awkward."),
                        q("apply", "Every application row stores the company's name and city, and a company moves. What's the lasting fix?", ["Update every application row", "Add a city2 column", "Move company details into a companies table and store company_id in applications", "Delete old applications"], 2, "Then the move is one update to one row."),
                    ],
                ),
                concept(
                    "db-transactions-concurrency", "Transactions and concurrent users", minutes=20, skills=["Transactions", "SQL"],
                    summary="A transaction groups statements so they succeed or fail together: BEGIN, the statements, then COMMIT, or ROLLBACK if anything goes wrong. ACID names the promise: atomic, consistent, isolated and durable. Isolation is where concurrency bugs hide. Two students booking the last interview slot at the same moment can both succeed unless you lock the row (SELECT … FOR UPDATE), add a unique constraint or use a stricter isolation level. Keep transactions short, because they hold locks.",
                    points=[
                        "BEGIN … COMMIT makes several changes all-or-nothing; ROLLBACK undoes them.",
                        "ACID: atomic, consistent, isolated and durable.",
                        "Prevent double-booking with constraints or row locks, and keep transactions short.",
                    ],
                    resources=[
                        res("Transactions", "https://www.postgresql.org/docs/current/tutorial-transactions.html", POSTGRES, "docs", 15),
                        res("Transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html", POSTGRES, "docs", 30),
                        res("ACID", "https://en.wikipedia.org/wiki/ACID", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which command undoes everything since BEGIN?", ["COMMIT", "ROLLBACK", "DROP", "TRUNCATE"], 1, "ROLLBACK discards the transaction's changes."),
                        q("understand", "Moving a mentoring session to another slot takes two updates. Why wrap them in a transaction?", ["It's faster", "Transactions encrypt the data", "If the second update fails, the first is undone, so no session is lost or duplicated", "Updates can't run outside a transaction"], 2, "Atomicity keeps the two updates together."),
                        q("apply", "Two students grab the last slot at the same instant, and both get it. Which fix works?", ["Lock the slot row with SELECT … FOR UPDATE, or allow one booking per slot with a UNIQUE constraint", "Run the check twice", "Add a sleep before saving", "Use a bigger server"], 0, "Either the lock or the constraint stops the second booking."),
                    ],
                ),
            ],
            "challenge": challenge(
                "design-a-normalised-schema", "Design and build a normalised schema", minutes=150, skills=["Database design", "SQL", "Transactions"],
                brief="Design a schema for a college placement cell (students, skills, companies, drives, applications and interview slots), draw it as an ER diagram, create it with constraints, load sample data and show one transaction that books an interview slot safely.",
                checklist=["An ER diagram with primary and foreign keys", "Tables in third normal form, with skills in their own table", "NOT NULL, UNIQUE, CHECK and FOREIGN KEY constraints used", "A booking transaction that can't double-book a slot, with a short explanation"],
            ),
        },
        {
            "title": "Advanced SQL and operations",
            "summary": "Fast queries, analytical SQL and keeping data safe.",
            "concepts": [
                concept(
                    "db-indexes-plans", "Indexes and query plans", minutes=25, skills=["SQL", "Query optimisation"],
                    summary="An index is a sorted structure that lets the database find rows without reading the whole table, like the index at the back of a book. Indexes speed up WHERE, JOIN and ORDER BY on the indexed columns, but they slow down writes and take space, so add them for real queries rather than every column. EXPLAIN shows the plan the database chose, such as a sequential scan or an index scan, and EXPLAIN ANALYZE runs the query and reports the real time. Composite indexes work left to right: an index on (branch, cgpa) helps WHERE branch = 'CSE' but not WHERE cgpa > 8 on its own.",
                    points=[
                        "Indexes speed up reads on the indexed columns and cost write time and space.",
                        "Use EXPLAIN ANALYZE to see the plan and the real time, then index what's slow.",
                        "Composite indexes work left to right: (branch, cgpa) serves branch, or branch with cgpa.",
                    ],
                    resources=[
                        res("Indexes", "https://www.postgresql.org/docs/current/indexes.html", POSTGRES, "docs", 30),
                        res("Using EXPLAIN", "https://www.postgresql.org/docs/current/using-explain.html", POSTGRES, "docs", 30),
                        res("Use The Index, Luke", "https://use-the-index-luke.com/", USE_THE_INDEX, "book", 90),
                    ],
                    questions=[
                        q("recall", "Which command shows how the database plans to run a query?", ["DESCRIBE", "SHOW", "EXPLAIN", "PLAN"], 2, "EXPLAIN prints the chosen plan; EXPLAIN ANALYZE also runs it."),
                        q("understand", "Why not index every column?", ["Every index slows inserts and updates and uses storage", "Indexes aren't allowed on text", "Only one index is allowed per table", "Indexes make reads slower"], 0, "Indexes are a trade: faster reads for slower writes."),
                        q("apply", "SELECT * FROM applications WHERE student_id = 42 scans two million rows. What should you try first?", ["Add more RAM", "Rewrite it in Python", "Delete old applications", "Add an index on applications(student_id)"], 3, "An index turns the full scan into a quick lookup."),
                    ],
                ),
                concept(
                    "sql-window-functions", "CTEs and window functions", minutes=25, skills=["SQL", "Analytics"],
                    summary="A common table expression (WITH … AS) names a subquery, so a long query reads top to bottom in steps. Window functions compute across related rows without collapsing them: RANK() OVER (PARTITION BY branch ORDER BY cgpa DESC) ranks students within each branch and keeps every row. Running totals, moving averages, 'top three per group' and the previous value with LAG() each become one query. They're standard SQL, and they come up in almost every data and backend interview.",
                    points=[
                        "WITH name AS (…) breaks a long query into readable steps.",
                        "Window functions (OVER, PARTITION BY) compute per group without collapsing rows.",
                        "ROW_NUMBER or RANK for top-N per group; SUM() OVER for running totals; LAG for the previous row.",
                    ],
                    resources=[
                        res("Window functions", "https://www.postgresql.org/docs/current/tutorial-window.html", POSTGRES, "docs", 20),
                        res("WITH queries (common table expressions)", "https://www.postgresql.org/docs/current/queries-with.html", POSTGRES, "docs", 25),
                        res("Window functions in SQLite", "https://www.sqlite.org/windowfunctions.html", SQLITE, "docs", 25),
                        SQL_LAB,
                    ],
                    questions=[
                        q("recall", "Which keyword makes an aggregate run as a window function?", ["GROUP BY", "OVER", "HAVING", "UNION"], 1, "OVER (…) defines the window the function runs across."),
                        q("understand", "How does RANK() OVER (PARTITION BY branch ORDER BY cgpa DESC) differ from GROUP BY branch?", ["They're the same", "It removes duplicates", "It only works on numbers", "It keeps every student's row and adds a rank within each branch"], 3, "Window functions add a column; GROUP BY collapses rows."),
                        q("apply", "You want the top two students by CGPA in every branch. What's the cleanest approach?", ["A separate query for each branch", "ROW_NUMBER() OVER (PARTITION BY branch ORDER BY cgpa DESC) in a CTE, then keep rows numbered 1 and 2", "ORDER BY cgpa LIMIT 2", "GROUP BY branch HAVING cgpa = MAX(cgpa)"], 1, "Number the rows within each branch, then filter on the number."),
                    ],
                ),
                concept(
                    "db-security-backups", "Security, access and backups", minutes=20, skills=["Database administration", "Security"],
                    summary="Databases hold an organisation's most valuable data, so protect them in layers. Stop SQL injection by always using parameterised queries, never string concatenation. Give each app its own database user with only the privileges it needs, and keep the database off the public internet. Back up automatically, keep copies somewhere else and practise restoring them: a backup you've never restored is only a hope. Point-in-time recovery lets you rewind to just before an accidental DELETE.",
                    points=[
                        "Parameterised queries stop SQL injection.",
                        "Least privilege: a separate user per app, no superuser for apps, no public exposure.",
                        "Automate backups, store copies elsewhere and test restores regularly.",
                    ],
                    resources=[
                        res("SQL injection prevention cheat sheet", "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html", OWASP, "docs", 20),
                        res("Privileges", "https://www.postgresql.org/docs/current/ddl-priv.html", POSTGRES, "docs", 20),
                        res("Backup and restore", "https://www.postgresql.org/docs/current/backup.html", POSTGRES, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What stops SQL injection?", ["Hiding table names", "Longer passwords", "HTTPS", "Parameterised queries"], 3, "Parameters keep user input as data, never as SQL."),
                        q("understand", "Why give the web app a database user that can't DROP tables?", ["DROP is slow", "If the app is compromised, the attacker can only do what that user may do", "Apps never need to read data", "SQL requires it"], 1, "Least privilege limits the damage of a breach."),
                        q("apply", "Backups run every night but have never been restored. What should you do first?", ["Restore one to a test server and check the data", "Nothing; they run fine", "Delete older backups", "Switch to another database"], 0, "Only a tested restore proves the backup works."),
                    ],
                ),
            ],
            "challenge": challenge(
                "optimise-and-protect-a-database", "Speed up and protect a database", minutes=150, skills=["SQL", "Query optimisation", "Database administration"],
                brief="Load at least 100,000 generated rows into PostgreSQL, find three slow queries with EXPLAIN ANALYZE and speed them up with indexes or rewrites, answer two analytics questions with window functions, and write a backup-and-restore runbook you've actually tested.",
                checklist=["Before-and-after EXPLAIN ANALYZE timings for three queries", "Two window-function queries with their results", "Separate database users with least privilege", "A backup restored successfully, with the steps written down"],
            ),
        },
    ],
}
