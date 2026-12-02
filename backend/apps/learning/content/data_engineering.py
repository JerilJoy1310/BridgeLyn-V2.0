from .helpers import FREE, WIKI, challenge, concept, q, res

SPARK = ("Apache Spark docs", "Apache 2.0")
KAFKA = ("Apache Kafka docs", "Apache 2.0")
AIRFLOW = ("Apache Airflow docs", "Apache 2.0")
PARQUET = ("Apache Parquet docs", "Apache 2.0")
KIMBALL = ("Kimball Group", FREE)
DBT = ("dbt docs", FREE)
GCP_DOCS = ("Google Cloud docs", "CC BY 4.0")
ZOOMCAMP = ("DataTalks.Club", FREE)
DUCKDB = ("DuckDB docs", "MIT")

PATH = {
    "slug": "data-engineering",
    "title": "Data Engineering",
    "track": "Data Engineer",
    "role_keywords": ["data engineer", "data engineering", "etl", "big data", "spark", "data platform", "analytics engineer", "data pipeline"],
    "level": "intermediate",
    "hours": 28,
    "summary": "Build the pipelines that feed analytics and AI: ETL and ELT, warehouses and lakes, dimensional modelling, Spark, Kafka streaming, Parquet, Airflow orchestration, data quality and cloud cost.",
    "modules": [
        {
            "title": "Pipelines and storage",
            "summary": "Move data reliably and store it in the right shape.",
            "concepts": [
                concept(
                    "de-pipelines-etl", "Data pipelines: ETL and ELT", minutes=20, skills=["Data pipelines", "ETL"],
                    summary="A data pipeline moves data from where it's created (apps, databases, files, APIs) to where it's used (dashboards, reports, machine-learning models). ETL extracts, transforms, then loads into the destination; ELT loads raw data first and transforms it inside a powerful warehouse, which is now common. Batch pipelines run on a schedule, such as nightly, while streaming pipelines process events within seconds. Good pipelines are idempotent: running one twice gives the same result, so a retry never duplicates data.",
                    points=[
                        "ETL transforms before loading; ELT loads raw data, then transforms in the warehouse.",
                        "Batch runs on a schedule; streaming processes events as they arrive.",
                        "Idempotent steps make retries and re-runs safe.",
                    ],
                    resources=[
                        res("Extract, transform, load", "https://en.wikipedia.org/wiki/Extract,_transform,_load", WIKI, "article", 15),
                        res("Data Engineering Zoomcamp", "https://github.com/DataTalksClub/data-engineering-zoomcamp", ZOOMCAMP, "course", 600),
                    ],
                    questions=[
                        q("recall", "In ELT, where does the transformation happen?", ["Before extraction", "Inside the destination warehouse, after loading", "On the user's laptop", "In the source app"], 1, "ELT loads raw data first, then transforms it in the warehouse."),
                        q("understand", "Why should a pipeline step be idempotent?", ["It runs faster", "It uses less storage", "Re-running it after a failure doesn't duplicate or corrupt data", "It's required by SQL"], 2, "Failures and retries happen; idempotency makes them harmless."),
                        q("apply", "A nightly job appends yesterday's applications, and a retry added them twice. What's the fix?", ["Make the load idempotent, for example by replacing that day's partition or merging on a key", "Never retry", "Run it twice on purpose", "Delete the whole table each night"], 0, "Overwrite or upsert by key so a re-run gives the same result."),
                    ],
                ),
                concept(
                    "de-warehouses-lakes", "Warehouses, lakes and lakehouses", minutes=20, skills=["Data warehousing", "Data lakes"],
                    summary="Transactional (OLTP) databases are built for many small reads and writes by an app; analytical (OLAP) systems are built for big scans across history. A data warehouse, such as BigQuery, Snowflake or Amazon Redshift, stores cleaned, structured data in columns for fast analytical SQL. A data lake stores raw files of any kind cheaply in object storage. A lakehouse adds table formats such as Apache Iceberg or Delta Lake on top of the lake, so files behave like reliable tables with schemas and transactions.",
                    points=[
                        "OLTP for app transactions; OLAP for analytics over large history.",
                        "Warehouses: structured, columnar and fast SQL. Lakes: raw files, cheap storage.",
                        "Lakehouses use table formats (Iceberg, Delta Lake) to make lake files act like tables.",
                    ],
                    resources=[
                        res("Data lake", "https://en.wikipedia.org/wiki/Data_lake", WIKI, "article", 15),
                        res("Data warehouse", "https://en.wikipedia.org/wiki/Data_warehouse", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which system is built for analytics across large amounts of history?", ["An OLTP database", "A spreadsheet", "A message queue", "An OLAP system such as a data warehouse"], 3, "OLAP systems are designed for big analytical scans."),
                        q("understand", "Why do warehouses store data by column rather than by row?", ["Analytical queries read a few columns across many rows, so columnar storage reads far less data", "Columns are easier to print", "Rows can't hold numbers", "It's required by law"], 0, "Reading only the needed columns makes scans much faster."),
                        q("apply", "You must keep years of raw click logs cheaply, without knowing every future use. Where should they land first?", ["In the production app database", "In a data lake on object storage", "In email attachments", "In a spreadsheet"], 1, "Lakes keep raw data cheaply until you know how you'll use it."),
                    ],
                ),
                concept(
                    "de-data-modelling", "Dimensional modelling: facts and dimensions", minutes=25, skills=["Data modelling"],
                    summary="Analytical data is usually modelled as a star schema. A fact table records events or measurements at a stated grain, such as 'one row per application', with numeric measures and keys. Dimension tables describe the who, what, where and when: students, companies, dates and colleges. Decide the grain first and never mix grains in one fact table. When a dimension changes, such as a student changing branch, a slowly changing dimension (type 2) keeps history by adding a new row with valid-from and valid-to dates.",
                    points=[
                        "Star schema: facts in the centre, dimensions around them.",
                        "Declare the grain of every fact table first, and never mix grains.",
                        "Slowly changing dimensions (type 2) keep history with dated rows.",
                    ],
                    resources=[
                        res("Dimensional modelling techniques", "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/", KIMBALL, "article", 45),
                        res("Star schema", "https://en.wikipedia.org/wiki/Star_schema", WIKI, "article", 15),
                        res("Slowly changing dimension", "https://en.wikipedia.org/wiki/Slowly_changing_dimension", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "In a star schema, which table holds the measurable events?", ["The dimension table", "The fact table", "The lookup table", "The log table"], 1, "Facts hold events and measures; dimensions describe them."),
                        q("understand", "Why declare the grain of a fact table before adding columns?", ["Mixing grains double-counts or mis-sums totals", "Grain decides the colour of the dashboard", "SQL requires it", "It saves storage"], 0, "A clear grain means each row means the same thing."),
                        q("apply", "A student changes branch, and old reports must still show their original branch. What do you use?", ["Overwrite the branch", "Delete the student", "A type 2 slowly changing dimension with valid-from and valid-to dates", "A second database"], 2, "Type 2 keeps every version with the dates it applied."),
                    ],
                ),
            ],
            "challenge": challenge(
                "placement-star-schema", "Build a small placement warehouse", minutes=180, skills=["Data modelling", "ETL", "SQL"],
                brief="Design a star schema for placement analytics (a fact table for applications, with student, company, drive and date dimensions), write an idempotent load from CSV files into DuckDB or PostgreSQL and answer five business questions with SQL.",
                checklist=["A diagram of the star schema with the grain stated", "A load script that can be re-run without duplicating rows", "At least one type 2 dimension or a written plan for one", "Five business questions answered with SQL"],
            ),
        },
        {
            "title": "Processing at scale",
            "summary": "Spark for big batches, Kafka for streams, and file formats that make both fast.",
            "concepts": [
                concept(
                    "de-batch-spark", "Batch processing with Apache Spark", minutes=30, skills=["Apache Spark", "Big data"],
                    summary="Apache Spark processes data too large for one machine by splitting it into partitions spread across a cluster. You write transformations with DataFrames or Spark SQL, and Spark is lazy: it builds a plan and only runs it when an action such as write or count needs a result. Operations such as groupBy and join may shuffle data across the network, which is the most expensive step, so filter early, select only needed columns and watch for skewed keys. PySpark lets you use all of this from Python.",
                    points=[
                        "Data is split into partitions processed in parallel across a cluster.",
                        "Transformations are lazy; actions (write, count, collect) trigger the work.",
                        "Shuffles (joins, groupBy) are costly: filter early and select fewer columns.",
                    ],
                    resources=[
                        res("Spark SQL getting started", "https://spark.apache.org/docs/latest/sql-getting-started.html", SPARK, "docs", 30),
                        res("Performance tuning", "https://spark.apache.org/docs/latest/sql-performance-tuning.html", SPARK, "docs", 25),
                    ],
                    questions=[
                        q("recall", "When does Spark actually run your transformations?", ["As soon as you write each line", "When an action such as write or count needs a result", "Only at midnight", "Never; it only plans"], 1, "Laziness lets Spark optimise the whole plan before running it."),
                        q("understand", "Why are joins and groupBy often the slowest parts of a Spark job?", ["They need a shuffle that moves data between machines over the network", "They use more colours", "Spark can't join tables", "They run on one core"], 0, "Network shuffles are far slower than local processing."),
                        q("apply", "A job reads a 2 TB table but needs only last week's rows and three columns. What do you do first?", ["Add more machines", "Collect everything to the driver", "Filter by date and select the three columns as early as possible", "Convert it to CSV"], 2, "Less data read means less to shuffle and process."),
                    ],
                ),
                concept(
                    "de-streaming-kafka", "Streaming with Apache Kafka", minutes=25, skills=["Kafka", "Streaming"],
                    summary="Apache Kafka is a distributed log for events. Producers write events to topics, which are split into partitions for scale, and each partition keeps events in order. Consumers read at their own pace and track their position with offsets, and consumers in the same group share a topic's partitions between them. Most pipelines deliver at least once, so consumers must handle duplicates safely. Stream processing also has to deal with late events, using the time an event happened rather than the time it arrived.",
                    points=[
                        "Topics hold events; partitions add scale and keep order within each partition.",
                        "Consumers track offsets; a consumer group shares partitions between its members.",
                        "At-least-once delivery means consumers must handle duplicates.",
                    ],
                    resources=[
                        res("Introduction to Kafka", "https://kafka.apache.org/intro", KAFKA, "docs", 20),
                        res("Kafka documentation", "https://kafka.apache.org/documentation/", KAFKA, "docs", 60),
                    ],
                    questions=[
                        q("recall", "What does a consumer use to remember how far it has read?", ["A cookie", "A password", "A timestamp in the event", "An offset"], 3, "Offsets mark each consumer's position in a partition."),
                        q("understand", "Why must consumers handle duplicate events?", ["Kafka always sends everything twice", "With at-least-once delivery, an event can be redelivered after a failure", "Duplicates make data more accurate", "Producers are slow"], 1, "Idempotent processing keeps redelivery harmless."),
                        q("apply", "Events for one student must be processed in order. How should you key the messages?", ["By student id, so all of a student's events land in one partition", "At random", "By current time", "Without a key"], 0, "Ordering is guaranteed only within a partition."),
                    ],
                ),
                concept(
                    "de-file-formats", "File formats and partitioning", minutes=20, skills=["Parquet", "Data lakes"],
                    summary="How you store files decides how fast and cheap queries are. CSV and JSON are easy to read but slow and large at scale. Parquet stores data by column with types and compression, so queries read only the columns they need and skip blocks that can't match. Partition lake data into folders by a column you usually filter on, such as date (year=2026/month=12/), so queries skip whole folders. Avoid thousands of tiny files: compact them into fewer, larger ones.",
                    points=[
                        "Parquet is columnar, typed and compressed; use it over CSV for analytics.",
                        "Partition by columns you filter on, such as date, so queries skip folders.",
                        "Avoid many tiny files; compact them into larger ones.",
                    ],
                    resources=[
                        res("Parquet overview", "https://parquet.apache.org/docs/overview/", PARQUET, "docs", 10),
                        res("Reading and writing Parquet files", "https://duckdb.org/docs/stable/data/parquet/overview", DUCKDB, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which format stores data by column with built-in compression?", ["CSV", "Parquet", "TXT", "HTML"], 1, "Parquet is a columnar, compressed format."),
                        q("understand", "Why does partitioning by date speed up 'last seven days' queries?", ["The engine skips folders for other dates entirely", "Dates are shorter than other columns", "It encrypts the data", "Queries run in parallel only on dates"], 0, "Partition pruning avoids reading irrelevant files."),
                        q("apply", "A pipeline writes 50,000 tiny files a day and queries are slow. What helps?", ["Write even smaller files", "Switch to CSV", "Delete old data", "Compact them into fewer, larger Parquet files"], 3, "Each file adds overhead; fewer, larger files read faster."),
                    ],
                ),
            ],
            "challenge": challenge(
                "spark-and-stream", "Process a batch and a stream", minutes=240, skills=["Apache Spark", "Kafka", "Parquet"],
                brief="With PySpark (in Colab or locally), turn a large public dataset from CSV into date-partitioned Parquet and compare query times. Then run Kafka locally (or a free managed trial), produce application events and write a consumer that counts them per company, handling duplicates.",
                checklist=["Before-and-after timings for CSV against partitioned Parquet", "A Spark job that filters early and avoids needless shuffles", "A Kafka producer and consumer with messages keyed sensibly", "Duplicate events handled without double-counting"],
            ),
        },
        {
            "title": "Reliable data platforms",
            "summary": "Orchestrate, test and run pipelines people can trust.",
            "concepts": [
                concept(
                    "de-orchestration", "Orchestration with Apache Airflow", minutes=25, skills=["Airflow", "Data pipelines"],
                    summary="Real pipelines have many steps with dependencies: extract, then validate, then transform, then publish. An orchestrator such as Apache Airflow describes this as a DAG (directed acyclic graph) of tasks in Python, runs it on a schedule, retries failures and shows what ran and when. Keep tasks small and idempotent, pass data through storage rather than between tasks, and use backfills to re-run past dates after fixing a bug. Alert a person when a run fails or is late.",
                    points=[
                        "A DAG defines tasks and their dependencies; the scheduler runs it on time.",
                        "Small, idempotent tasks with retries; pass data through storage.",
                        "Backfills re-run past dates; alert someone on failures and delays.",
                    ],
                    resources=[
                        res("Airflow architecture overview", "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html", AIRFLOW, "docs", 20),
                        res("Airflow tutorials", "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html", AIRFLOW, "tutorial", 60),
                        res("Best practices", "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html", AIRFLOW, "docs", 25),
                    ],
                    questions=[
                        q("recall", "What does DAG stand for?", ["Data access gateway", "Directed acyclic graph", "Daily aggregate group", "Distributed analytics grid"], 1, "A DAG is a graph of tasks with no cycles."),
                        q("understand", "Why should Airflow tasks be idempotent?", ["Retries and backfills re-run them, and they must give the same result", "Airflow refuses other tasks", "It makes the graph prettier", "It saves memory"], 0, "Orchestrators re-run tasks often, by design."),
                        q("apply", "You fixed a bug in a transformation that ran wrongly for the last ten days. What do you do?", ["Wait ten days", "Edit the dashboard by hand", "Delete the DAG", "Backfill the affected dates with the fixed DAG"], 3, "A backfill recomputes past runs correctly."),
                    ],
                ),
                concept(
                    "de-data-quality", "Data quality, tests and contracts", minutes=20, skills=["Data quality", "dbt"],
                    summary="Bad data quietly breaks dashboards and models, so test it like code. Check that keys are unique and not null, values are in the accepted set, relationships between tables hold, rows arrive on time (freshness) and volumes look normal. Tools such as dbt run these tests on every build and stop bad data from reaching users. Data contracts agree the schema and meaning of data with its producers, and lineage shows which reports a broken table will affect.",
                    points=[
                        "Test uniqueness, nulls, accepted values, relationships, freshness and volume.",
                        "Run tests on every build and stop bad data before it's published.",
                        "Contracts fix the schema with producers; lineage shows what breaks downstream.",
                    ],
                    resources=[
                        res("Add data tests to your DAG", "https://docs.getdbt.com/docs/build/data-tests", DBT, "docs", 20),
                        res("Data quality", "https://en.wikipedia.org/wiki/Data_quality", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which of these is one of dbt's built-in generic data tests?", ["unique", "fast", "pretty", "encrypted"], 0, "dbt ships unique, not_null, accepted_values and relationships tests."),
                        q("understand", "Why test data freshness?", ["Old data is always wrong", "A pipeline can 'succeed' while silently delivering stale data", "Fresh data is smaller", "Dashboards need it to load"], 1, "Freshness checks catch upstream jobs that stopped arriving."),
                        q("apply", "A source started sending branch as 'cse' instead of 'CSE' and counts split in two. Which test would have caught it?", ["A load test", "A unit test of the dashboard", "An accepted_values test on branch", "A spelling check of the README"], 2, "accepted_values flags any value outside the agreed list."),
                    ],
                ),
                concept(
                    "de-cloud-cost", "Cloud data platforms, cost and governance", minutes=20, skills=["Cloud data warehouses", "Data governance"],
                    summary="Cloud warehouses such as BigQuery, Snowflake and Redshift separate storage from compute and often bill by data scanned or compute time, so careless queries cost real money. Select only the columns you need, filter on partitioned and clustered columns, preview with limits on cheap tables and set budgets and quotas. Governance matters as much as speed: classify personal data such as phone numbers and Aadhaar-linked details, restrict who can see it, mask it where possible and keep only what you need, in line with India's DPDP Act.",
                    points=[
                        "Pay-per-scan or per-compute: select fewer columns and filter on partitions.",
                        "Set budgets, quotas and alerts; watch your most expensive queries.",
                        "Classify, restrict and mask personal data, and keep only what you need.",
                    ],
                    resources=[
                        res("Estimate and control costs (BigQuery)", "https://cloud.google.com/bigquery/docs/best-practices-costs", GCP_DOCS, "docs", 20),
                        res("Information privacy", "https://en.wikipedia.org/wiki/Information_privacy", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "Under pay-per-scan pricing, what most directly raises the cost of a query?", ["The number of bytes it reads", "The length of the SQL", "The time of day", "The number of users logged in"], 0, "You pay for the data scanned, so scan less."),
                        q("understand", "Why is SELECT * on a wide table costly in a columnar warehouse?", ["It reads every column, even ones you don't need", "SELECT * is invalid SQL", "It locks the table", "It deletes data"], 0, "Columnar engines read only the columns you name."),
                        q("apply", "Analysts need placement trends but not students' phone numbers. What should the shared table do?", ["Include everything for flexibility", "Email phone numbers separately", "Leave out or mask the phone numbers and restrict access to the raw table", "Make it public"], 2, "Share only what each use needs."),
                    ],
                ),
            ],
            "challenge": challenge(
                "orchestrated-tested-pipeline", "Ship an orchestrated, tested pipeline", minutes=300, skills=["Airflow", "Data quality", "Data pipelines"],
                brief="Orchestrate your warehouse load with Airflow (or another open-source orchestrator) on a daily schedule. Add data tests for keys, accepted values and freshness, make every task idempotent, demonstrate a backfill and write a short note on cost and personal-data handling.",
                checklist=["A DAG with clear task dependencies and retries", "Data tests that fail the run on bad data", "A successful backfill of at least three past days", "A note on cost controls and how personal data is masked or excluded"],
            ),
        },
    ],
}
