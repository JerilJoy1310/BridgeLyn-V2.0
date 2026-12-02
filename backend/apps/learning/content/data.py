from .helpers import OPENSTAX, POSTGRES, WIKI, challenge, concept, q, res

STATS_BOOK = "https://openstax.org/details/books/introductory-statistics-2e"
PANDAS = ("pandas docs", "BSD-3-Clause")

PATH = {
    "slug": "data-analyst",
    "title": "Data Analyst",
    "track": "Data Analyst",
    "role_keywords": ["data analyst", "analyst", "analytics", "business analyst", "data scientist", "bi", "business intelligence"],
    "level": "beginner",
    "hours": 22,
    "summary": "Turn messy data into decisions: the statistics that matter, SQL and pandas for wrangling, and charts that tell an honest story.",
    "modules": [
        {
            "title": "Numbers that matter",
            "summary": "The statistics every analyst uses every day.",
            "concepts": [
                concept(
                    "descriptive-statistics", "Descriptive statistics", minutes=20, skills=["Statistics"],
                    summary="Describe data before you model it. The mean is the average, the median is the middle value and the mode is the most common one. Spread matters too: the range, the interquartile range and the standard deviation show how far values typically sit from the centre.",
                    points=[
                        "Use the median when outliers skew the mean, as with salaries.",
                        "Standard deviation measures the typical distance from the mean.",
                        "Look at the whole distribution, not just one summary number.",
                    ],
                    resources=[
                        res("Introductory Statistics 2e", STATS_BOOK, OPENSTAX, "book", 120),
                        res("Statistics and probability", "https://www.khanacademy.org/math/statistics-probability", ("Khan Academy", "CC BY-NC-SA 3.0"), "course", 300),
                    ],
                    questions=[
                        q("recall", "Which measure is the middle value of sorted data?", ["Mean", "Median", "Mode", "Range"], 1, "The median splits sorted data into two equal halves."),
                        q("understand", "Nine graduates earn ₹4 LPA and one earns ₹90 LPA. Which summary best describes a typical salary?", ["Mean", "Median", "Maximum", "Range"], 1, "One extreme value drags the mean up; the median (₹4 LPA) stays typical."),
                        q("apply", "Two colleges have the same average placement salary, but one has a much larger standard deviation. What does that tell you?", ["They are identical", "Salaries at that college vary more widely", "That college pays more", "The data is wrong"], 1, "A larger standard deviation means values are more spread out around the same mean."),
                    ],
                ),
                concept(
                    "probability-basics", "Probability basics", minutes=20, skills=["Statistics"],
                    summary="Probability measures how likely events are, from 0 (impossible) to 1 (certain). For independent events, multiply probabilities; for events that can't happen together, add them. Conditional probability asks how likely A is given that B happened — and it is easy to confuse with the reverse.",
                    points=[
                        "P(A and B) = P(A) × P(B) when A and B are independent.",
                        "P(A or B) = P(A) + P(B) when they can't both happen.",
                        "P(A | B) is not the same as P(B | A).",
                    ],
                    resources=[
                        res("Introductory Statistics 2e — probability topics", STATS_BOOK, OPENSTAX, "book", 60),
                        res("Conditional probability", "https://en.wikipedia.org/wiki/Conditional_probability", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "A fair coin is tossed twice. What's the probability of two heads?", ["1/2", "1/4", "1/3", "1"], 1, "Independent events multiply: 1/2 × 1/2 = 1/4."),
                        q("understand", "Most hired candidates had internships. Does that mean most candidates with internships get hired?", ["Yes, it's the same statement", "No — P(internship | hired) is not P(hired | internship)", "Only with large data", "Yes, by definition"], 1, "Conditional probabilities don't reverse; you need the base rates."),
                        q("apply", "30% of applicants pass round 1 and 50% of those pass round 2. What fraction passes both?", ["80%", "15%", "20%", "50%"], 1, "0.3 × 0.5 = 0.15, so 15% pass both rounds."),
                    ],
                ),
                concept(
                    "sampling-and-bias", "Sampling and bias", minutes=15, skills=["Statistics", "Experimentation"],
                    summary="You rarely see a whole population, so you study a sample. A sample only generalises if it represents the population: random sampling helps, while convenience samples and survivorship bias mislead. Bigger samples reduce random error but cannot fix a biased method.",
                    points=[
                        "Random samples give every member a fair chance of being chosen.",
                        "Survivorship bias: looking only at successes hides the failures.",
                        "More data doesn't fix bias in how the data was collected.",
                    ],
                    resources=[
                        res("Introductory Statistics 2e — sampling and data", STATS_BOOK, OPENSTAX, "book", 45),
                        res("Sampling bias", "https://en.wikipedia.org/wiki/Sampling_bias", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What makes a sample random?", ["It's large", "Every member of the population has a known, fair chance of being chosen", "It was easy to collect", "It includes only volunteers"], 1, "Randomness is about how members are chosen, not how many."),
                        q("understand", "A survey of placement success only asks alumni on LinkedIn. What's the risk?", ["None", "Selection and survivorship bias: graduates without jobs are less likely to be there", "The sample is too random", "LinkedIn data is always wrong"], 1, "People who are visible on LinkedIn differ from those who aren't."),
                        q("apply", "You want students' views of Bridgelyn across India. Which approach is fairest?", ["Ask your friends", "Randomly invite students across colleges and regions", "Poll one college's group", "Ask only top-ranked students"], 1, "Random invitations across the population reduce selection bias."),
                    ],
                ),
            ],
            "challenge": challenge(
                "summarise-a-dataset", "Summarise an open dataset", minutes=90, skills=["Statistics", "Data visualisation"],
                brief="Take an open dataset (for example from data.gov.in) and write a one-page report with the mean, median and spread of one key number, one chart and one caveat about how the data was collected.",
                checklist=["States the source and licence of the data", "Reports centre and spread correctly", "One clear, labelled chart", "Names one possible bias in the data"],
            ),
        },
        {
            "title": "Wrangle the data",
            "summary": "Query, clean and reshape data with SQL and pandas.",
            "concepts": [
                concept(
                    "sql-for-analysis", "SQL for analysis", minutes=25, skills=["SQL"],
                    summary="Analysts live in SQL. Group rows to summarise them, filter groups with HAVING and use window functions to rank or compare rows without collapsing them. Keep long queries readable by naming columns and splitting steps into common table expressions (WITH).",
                    points=[
                        "GROUP BY summarises; HAVING filters the summaries.",
                        "Window functions such as RANK() OVER (PARTITION BY …) rank within groups.",
                        "WITH clauses (CTEs) make long queries readable.",
                    ],
                    resources=[
                        res("Window functions", "https://www.postgresql.org/docs/current/tutorial-window.html", POSTGRES, "docs", 20),
                        res("Aggregate functions", "https://www.postgresql.org/docs/current/tutorial-agg.html", POSTGRES, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which clause filters groups after aggregation?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], 1, "HAVING applies conditions to aggregated groups."),
                        q("understand", "How does a window function differ from GROUP BY?", ["It deletes rows", "It computes across related rows but keeps every row", "It only works on text", "It's never used"], 1, "Window functions add a computed column without collapsing rows."),
                        q("apply", "You need each college's top 3 students by XP. Which tool fits?", ["SELECT DISTINCT", "RANK() OVER (PARTITION BY college ORDER BY xp DESC)", "GROUP BY xp", "LIMIT 3"], 1, "Partition by college, rank by XP, then keep ranks 1 to 3."),
                    ],
                ),
                concept(
                    "pandas-basics", "pandas basics", minutes=20, skills=["Python", "pandas"],
                    summary="pandas gives Python the DataFrame: a table you can filter, group and join in a few lines. Load data with read_csv, inspect it with head, info and describe, and chain column operations instead of looping over rows.",
                    points=[
                        "df[df['city'] == 'Pune'] filters rows.",
                        "df.groupby('college')['xp'].mean() summarises by group.",
                        "Vectorised column operations are far faster than Python loops over rows.",
                    ],
                    resources=[
                        res("Getting started tutorials", "https://pandas.pydata.org/docs/getting_started/intro_tutorials/", PANDAS, "docs", 60),
                        res("The Python tutorial", "https://docs.python.org/3/tutorial/", ("Python docs", "PSF Licence"), "docs", 120),
                    ],
                    questions=[
                        q("recall", "Which pandas function loads a CSV file?", ["pd.load()", "pd.read_csv()", "pd.open_csv()", "pd.csv()"], 1, "read_csv returns a DataFrame."),
                        q("understand", "Why avoid looping over DataFrame rows with a for loop?", ["Loops are not allowed", "Vectorised operations run in optimised code and are far faster", "Loops change the data", "Loops only work on lists"], 1, "pandas operations work on whole columns at once."),
                        q("apply", "How do you get the average XP per college?", ["df.mean('college')", "df.groupby('college')['xp'].mean()", "df['xp'].college.mean()", "df.sort('college')"], 1, "Group by college, select xp, then take the mean."),
                    ],
                ),
                concept(
                    "cleaning-messy-data", "Cleaning messy data", minutes=20, skills=["pandas", "Python"],
                    summary="Real data is messy: missing values, duplicates, inconsistent spellings and wrong types. Cleaning is most of an analyst's work. Decide deliberately how to treat each problem, record what you changed, and never overwrite the raw data.",
                    points=[
                        "Check for missing values (isna), duplicates (duplicated) and wrong types (dtypes).",
                        "Standardise categories: 'B.Tech', 'BTech' and 'b.tech' are one value.",
                        "Keep the raw file; write cleaning as code so it can be re-run.",
                    ],
                    resources=[
                        res("Working with missing data", "https://pandas.pydata.org/docs/user_guide/missing_data.html", PANDAS, "docs", 20),
                        res("Data cleansing", "https://en.wikipedia.org/wiki/Data_cleansing", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which pandas method finds missing values?", ["df.isna()", "df.missing()", "df.null()", "df.empty()"], 0, "isna() marks missing values as True."),
                        q("understand", "Why write cleaning steps as code instead of editing the spreadsheet by hand?", ["Code is always shorter", "It can be re-run on new data and reviewed by others", "Spreadsheets can't hold data", "Hand edits are illegal"], 1, "Repeatable, reviewable steps make an analysis trustworthy."),
                        q("apply", "A 'degree' column has 'B.Tech', 'BTech' and 'b.tech'. What should you do?", ["Leave it", "Map them to one standard value before counting", "Delete the column", "Count them separately"], 1, "Standardising categories stops one group splitting into three."),
                    ],
                ),
            ],
            "challenge": challenge(
                "clean-and-analyse", "Clean and analyse a real dataset", minutes=150, skills=["pandas", "Python", "SQL"],
                brief="Pick an open dataset, clean it in a Jupyter notebook with pandas, and answer two questions with SQL or pandas. Publish the notebook on GitHub.",
                checklist=["Raw data kept unchanged", "Every cleaning step explained", "Two questions answered with code", "The notebook runs top to bottom"],
            ),
        },
        {
            "title": "Tell the story",
            "summary": "Charts, dashboards and experiments that drive decisions.",
            "concepts": [
                concept(
                    "visualisation-principles", "Visualisation principles", minutes=15, skills=["Data visualisation"],
                    summary="A good chart answers one question at a glance. Pick the form for the job: bars to compare categories, lines for change over time, scatter plots for relationships. Start bar axes at zero, label directly and use colour to highlight, not to decorate.",
                    points=[
                        "Bars compare, lines show trends, scatters show relationships.",
                        "Bar charts must start at zero or they exaggerate differences.",
                        "Highlight the one series that matters and mute the rest.",
                    ],
                    resources=[
                        res("Fundamentals of Data Visualization", "https://clauswilke.com/dataviz/", ("Claus O. Wilke", "CC BY-NC-ND 4.0"), "book", 120),
                        res("Misleading graph", "https://en.wikipedia.org/wiki/Misleading_graph", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which chart best shows how placements changed month by month?", ["Pie chart", "Line chart", "Scatter plot", "Table"], 1, "Lines show change over time."),
                        q("understand", "Why should a bar chart's axis start at zero?", ["It's an Excel rule", "Bar length encodes the value, so a cut axis exaggerates differences", "It makes labels fit", "It's only needed for percentages"], 1, "People read bar length, so truncating the axis misleads."),
                        q("apply", "You show placement rates for 12 colleges and want yours to stand out. What's best?", ["Give every college a bright colour", "Colour your college and mute the others", "Use a 3D pie chart", "Remove the labels"], 1, "One highlight colour draws the eye to the point you're making."),
                    ],
                ),
                concept(
                    "dashboards-and-kpis", "Dashboards and KPIs", minutes=15, skills=["Data visualisation"],
                    summary="A KPI is a number tied to a goal, such as weekly active learners or offer rate. A good dashboard shows a few KPIs, their trend and a comparison, so people can act. Define each metric precisely: what counts, over what period and from which source.",
                    points=[
                        "A few well-defined KPIs beat a wall of numbers.",
                        "Show trend and comparison: this week versus last week, or versus target.",
                        "Write a definition for every metric so everyone reads it the same way.",
                    ],
                    resources=[
                        res("Performance indicator", "https://en.wikipedia.org/wiki/Performance_indicator", WIKI, "article", 10),
                        res("Fundamentals of Data Visualization", "https://clauswilke.com/dataviz/", ("Claus O. Wilke", "CC BY-NC-ND 4.0"), "book", 60),
                    ],
                    questions=[
                        q("recall", "What makes a number a KPI?", ["It's large", "It's tied to a goal you're tracking", "It changes every second", "It's in a chart"], 1, "KPIs measure progress toward a specific goal."),
                        q("understand", "Why show last week's value next to this week's?", ["It fills space", "The comparison tells you whether things are improving", "It's required by law", "It hides problems"], 1, "A number alone lacks context; a comparison shows direction."),
                        q("apply", "Two teams count 'active learners' differently. What should you do first?", ["Average their numbers", "Agree a written definition of 'active learner'", "Pick the bigger number", "Stop tracking it"], 1, "Shared definitions make metrics comparable and trustworthy."),
                    ],
                ),
                concept(
                    "ab-testing", "A/B tests and experiments", minutes=20, skills=["Experimentation", "Statistics"],
                    summary="An A/B test shows two versions to randomly split groups and compares an outcome, such as sign-ups. Randomisation makes the groups alike, so the difference is likely caused by the change. Decide the metric and the sample size before you start, and don't stop early because the numbers look good.",
                    points=[
                        "Randomly assign users so the groups are comparable.",
                        "Pick one primary metric before the test starts.",
                        "Stopping the moment results look significant inflates false positives.",
                    ],
                    resources=[
                        res("Introductory Statistics 2e — hypothesis testing", STATS_BOOK, OPENSTAX, "book", 60),
                        res("A/B testing", "https://en.wikipedia.org/wiki/A/B_testing", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Why are users randomly assigned in an A/B test?", ["To make it faster", "So the groups are alike and the change explains the difference", "To reduce server load", "So users can pick their version"], 1, "Randomisation balances other factors across the groups."),
                        q("understand", "Version B gets more sign-ups on day one, so the team stops the test. What's the problem?", ["Nothing", "Early peeking makes chance results look real", "Day one is always wrong", "Tests must run for a year"], 1, "Stopping when results first look good inflates false positives."),
                        q("apply", "You're testing a new 'Get verified' button. What must you fix before starting?", ["Only the button colour", "The primary metric (such as verification starts) and the sample size", "Nothing — just watch", "The winner"], 1, "Decide what success means and how much data you need up front."),
                    ],
                ),
            ],
            "challenge": challenge(
                "kpi-dashboard", "Build a KPI dashboard", minutes=120, skills=["Data visualisation"],
                brief="From a dataset you cleaned, build a one-page dashboard (Looker Studio, Power BI, a spreadsheet or Python) with three defined KPIs, their trends and one recommendation.",
                checklist=["Three KPIs, each with a written definition", "Trend and comparison for each", "Honest axes and clear labels", "One clear recommendation"],
            ),
        },
    ],
}
