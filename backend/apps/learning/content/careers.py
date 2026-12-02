"""Careers, free labs and illustrations for each path (ADR-030).

Kept apart from the lesson files because it changes on a different clock:
salary bands come from published sources and should be re-checked every
quarter. Update ``CHECKED`` and the sources together; the page shows both.

Salary bands are in lakh rupees a year (LPA), India. ``high=None`` means
"and up". ``years`` holds digits only (it's shown in every language);
``note`` is short English text. ``trend`` is one of rising, steady, mixed.
"""
from __future__ import annotations

CHECKED = "2026-12"


def band(level: str, low: float, high: float | None = None, years: str = "", note: str = "") -> dict:
    assert level in {"fresher", "fresher_skilled", "junior", "mid", "senior", "lead"}, level
    if high is not None:
        assert high >= low, (low, high)
    return {"level": level, "low": low, "high": high, "years": years, "note": note}


def src(title: str, url: str) -> dict:
    return {"title": title, "url": url}


def lab(title: str, url: str, provider: str, kind: str, note: str) -> dict:
    assert kind in {"browser", "local", "bridgelyn"}, kind
    return {"title": title, "url": url, "provider": provider, "kind": kind, "note": note}


# ----- Sources (checked December 2026) -----------------------------------------

SCALER_IT = src("IT salary overview in India 2026 (Scaler)", "https://www.scaler.com/topics/it-salary-overview-in-india")
FOUNDIT = src("foundit Insights Tracker, via YourStory (September 2026)", "https://yourstory.com/2026/09/salaries-rise-for-ai-skills-dip-stagnate-for-traditional-it-roles-foundit-study")
TEAMLEASE_DH = src("TeamLease Digital salary primer, via Deccan Herald (2026)", "https://www.deccanherald.com/business/jobs-and-careers/skills-in-ai-now-fetching-freshers-up-to-rs-21-lakh-in-indias-it-sector-3843864")
TEAMLEASE_CXO = src("TeamLease Digital Skills & Salary Primer FY2026–27, via CXOToday (September 2026)", "https://cxotoday.com/ai/teamlease-digital-report-53-60-talent-shortage-hits-genai-cloud-as-ai-skills-lag-at-16/")
TEAMLEASE_YS = src("TeamLease Digital Skills & Salary Primer FY2026–27, via YourStory (September 2026)", "https://yourstory.com/2026/09/talent-gap-genai-cloud-india-stands-53-60-teamlease-digital-report")
AIM = src("AI fresher salaries, Analytics India Magazine (October 2026)", "https://analyticsindiamag.com/it-services/what-indian-it-is-not-telling-freshers-about-22-lpa-ai-jobs")
INSTAHYRE_FE = src("Frontend developer salary in India 2026 (Instahyre)", "https://resources.instahyre.com/blog/frontend-developer-salary-in-india/")
INDEED_FE = src("Front end developer salaries (Indeed India, October 2026)", "https://in.indeed.com/career/frontend-developer/salaries")
PLACEPREP_DA = src("Data analyst salary guide 2026 (PlacementPreparation, August 2026)", "https://www.placementpreparation.io/blog/data-analyst-salary/")
INDEED_DA = src("Data analyst salaries (Indeed India, 2026)", "https://in.indeed.com/career/data-analyst/salaries")
CODEGNAN_DEVOPS = src("DevOps engineer salary in India 2026 (Codegnan)", "https://codegnan.com/blogs/devops-engineer-salary/")
ISRO_FELLOWSHIPS = src("Research fellowships, rates from 1 January 2023 (ISRO)", "https://www.isro.gov.in/ResearchFellowships.html")
AIRSA = src("Scholars ask for a fellowship revision (Careers360, May 2026)", "https://news.careers360.com/airsa-jrf-srf-postdoctoral-research-phd-scholars-fellowships-affecting-mental-health-demands-higher-timely-disbursement-academic")
SCALER_PY = src("Python developer salary in India 2026 (Scaler, AmbitionBox data, September 2026)", "https://www.scaler.com/topics/python-developer-salary-in-india/")
JOBRISE = src("Salary benchmarks for tech jobs in India 2026 (JobRise, February 2026)", "https://jobrise.io/en/blog/salary-benchmarks-india-2026/")
LEVELS_SA = src("Solution architect salary in India (Levels.fyi, March 2026)", "https://www.levels.fyi/t/solution-architect/locations/india")
FUTURENSE_SEC = src("Cybersecurity analyst salary in India 2026 (Futurense, August 2026)", "https://futurense.com/blog/cybersecurity-analyst-salary-in-india")
SCALER_JAVA = src("Java developer salary in India 2026 (Scaler)", "https://www.scaler.com/topics/java-developer-salary-in-india/")
SECONDTALENT_NODE = src("Node.js developer rate card, India (Second Talent, September 2026)", "https://www.secondtalent.com/developer-rate-card/nodejs-developer-india/")
FLEXIPLE_NODE = src("Node.js developer salaries in India (Flexiple, August 2026)", "https://flexiple.com/salary/nodejs")
GLASSDOOR_SQL = src("SQL database developer salaries (Glassdoor India, 2026)", "https://www.glassdoor.co.in/Salaries/india-sql-database-developer-salary-SRCH_IL.0,5_KO6,28_IP2.htm")
GLASSDOOR_DBA = src("Database administrator salaries (Glassdoor India, July 2026)", "https://www.glassdoor.co.in/Salaries/sql-server-database-administrator-salary-SRCH_KO0,33.htm")
JOBRISE_AWS = src("AWS cloud engineer salary in India (JobRise, 2026)", "https://jobrise.io/hi/blog/aws-cloud-engineer-india-salary/")
INSTAHYRE_CLOUD = src("Cloud engineer salary in India 2026 (Instahyre)", "https://resources.instahyre.com/blog/cloud-engineer-salary-in-india/")
INSTAHYRE_MOBILE = src("Mobile developer salary in India 2026 (Instahyre)", "https://resources.instahyre.com/blog/mobile-developer-salary-in-india/")
FLEXIPLE_FLUTTER = src("Flutter developer salaries in India (Flexiple)", "https://flexiple.com/salary/flutter")
INSTAHYRE_QA = src("QA and SDET engineer salary in India 2026 (Instahyre)", "https://resources.instahyre.com/blog/qa-sdet-engineer-salary-in-india/")
DEV_QA = src("QA and SDET salary report, India 2026 (DEV Community)", "https://dev.to/rishab_paul_e7ec5513fb5c9/qa-sdet-salary-report-india-2026-verified-sourced-reconciled-1fm5")
SALARYINHAND_UX = src("UI/UX designer salary in India (SalaryInHand, June 2026)", "https://salaryinhand.in/salaries/ui-ux-designer")
INSTAHYRE_UX = src("UI/UX designer salary in India 2026 (Instahyre)", "https://resources.instahyre.com/blog/ui-ux-designer-salary-in-india/")
SIMPLIAXIS_DE = src("Data engineer salary in India (Simpliaxis, AmbitionBox data, October 2026)", "https://www.simpliaxis.com/resources/data-engineer-salary-in-india")
PAYSCALE_LINUX = src("Linux system administrator salary in India (PayScale)", "https://www.payscale.com/research/IN/Job=Linux_System_Administrator/Salary")
PAYSCALE_EMBEDDED = src("Embedded systems engineer salary in India (PayScale)", "https://www.payscale.com/research/IN/Job=Embedded_Systems_Engineer/Salary")
INTERNSHALA_EMBEDDED = src("Embedded systems careers in India (Internshala blog)", "https://internshala.com/blog/?p=30777")

# ----- Free labs ----------------------------------------------------------------

CODESPACES = lab("GitHub Codespaces", "https://github.com/features/codespaces", "GitHub", "browser", "A full development environment in the browser; personal accounts get free monthly hours.")
PLAY_DOCKER = lab("Play with Docker", "https://labs.play-with-docker.com/", "Docker", "browser", "Free Docker playgrounds that last four hours.")
PLAY_K8S = lab("Play with Kubernetes", "https://labs.play-with-k8s.com/", "Docker", "browser", "Free Kubernetes playgrounds.")
KILLERCODA = lab("Killercoda", "https://killercoda.com/", "Killercoda", "browser", "Interactive Linux, Docker and Kubernetes scenarios.")
DB_FIDDLE = lab("DB Fiddle", "https://www.db-fiddle.com/", "DB Fiddle", "browser", "Run SQL against PostgreSQL or MySQL in the browser.")
HOPPSCOTCH = lab("Hoppscotch", "https://hoppscotch.io/", "Hoppscotch (MIT)", "browser", "An open-source API client for testing REST endpoints.")
STACKBLITZ = lab("StackBlitz", "https://stackblitz.com/", "StackBlitz", "browser", "Run React and Vite projects in the browser.")
CODEPEN = lab("CodePen", "https://codepen.io/", "CodePen", "browser", "Quick HTML, CSS and JavaScript experiments.")
MDN_PLAY = lab("MDN Playground", "https://developer.mozilla.org/en-US/play", "MDN", "browser", "Try HTML, CSS and JavaScript next to MDN's examples.")
COLAB = lab("Google Colab", "https://colab.research.google.com/", "Google", "browser", "Free Python notebooks with limited free GPU time.")
KAGGLE = lab("Kaggle Notebooks", "https://www.kaggle.com/code", "Kaggle", "browser", "Free notebooks, open datasets and a weekly GPU quota.")
JUPYTERLITE = lab("JupyterLite", "https://jupyter.org/try-jupyter/lab/", "Project Jupyter (BSD)", "browser", "Python notebooks that run entirely in your browser.")
HF_SPACES = lab("Hugging Face Spaces", "https://huggingface.co/spaces", "Hugging Face", "browser", "Host and try machine-learning demos on free CPU hardware.")
GH_ACTIONS = lab("GitHub Actions", "https://github.com/features/actions", "GitHub", "browser", "CI/CD pipelines, free for public repositories.")
OVERLEAF = lab("Overleaf", "https://www.overleaf.com/", "Overleaf", "browser", "Write LaTeX papers together; a free plan is available.")
ZOTERO = lab("Zotero", "https://www.zotero.org/", "Zotero (AGPL)", "local", "A free, open-source reference manager.")
JASP = lab("JASP", "https://jasp-stats.org/", "JASP (AGPL)", "local", "A free, open-source statistics app.")
LEARN_GIT = lab("Learn Git Branching", "https://learngitbranching.js.org/", "Learn Git Branching (MIT)", "browser", "Visual, interactive Git levels.")
GH_SKILLS = lab("GitHub Skills", "https://skills.github.com/", "GitHub", "browser", "Free hands-on courses that run inside real repositories.")
PYTHON_TUTOR = lab("Python Tutor", "https://pythontutor.com/", "Python Tutor", "browser", "Watch your code run one step at a time.")
VISUALGO = lab("VisuAlgo", "https://visualgo.net/", "VisuAlgo", "browser", "Animated data structures and algorithms.")
CSES = lab("CSES Problem Set", "https://cses.fi/problemset/", "CSES", "browser", "Free algorithm problems with an online judge.")
CODEFORCES = lab("Codeforces", "https://codeforces.com/", "Codeforces", "browser", "Free contests and practice problems.")
EXCALIDRAW = lab("Excalidraw", "https://excalidraw.com/", "Excalidraw (MIT)", "browser", "Sketch architecture diagrams, alone or together.")
OLLAMA = lab("Ollama", "https://ollama.com/", "Ollama (MIT)", "local", "Run open LLMs on your own computer.")
JUICE_SHOP = lab("OWASP Juice Shop", "https://owasp.org/www-project-juice-shop/", "OWASP (MIT)", "local", "A deliberately insecure shop to practise on safely.")
WEB_SECURITY_ACADEMY = lab("Web Security Academy", "https://portswigger.net/web-security", "PortSwigger", "browser", "Free interactive web-security labs.")
BANDIT = lab("OverTheWire Bandit", "https://overthewire.org/wargames/bandit/", "OverTheWire", "browser", "A beginner wargame for Linux and security basics.")
PICOCTF = lab("picoCTF", "https://picoctf.org/", "Carnegie Mellon University", "browser", "Free capture-the-flag challenges for beginners.")
JITSI = lab("Jitsi Meet", "https://meet.jit.si/", "Jitsi (Apache 2.0)", "browser", "Free, open-source video calls for group sessions.")
JO_MOCK = lab("Mock interview with Jo", "/student/jo", "Bridgelyn", "bridgelyn", "Practise answers and get instant feedback.")
ATS_CHECK = lab("ATS résumé check", "/student/ats", "Bridgelyn", "bridgelyn", "Score your résumé against a job description.")
SHOWCASE = lab("Your showcase", "/student/showcase", "Bridgelyn", "bridgelyn", "Publish your projects as proof recruiters can see.")
PROJECT_REVIEWS = lab("Project reviews", "/mentor/reviews", "Bridgelyn", "bridgelyn", "Students' projects waiting for a mentor.")
MENTOR_SESSIONS = lab("Your sessions", "/mentor/sessions", "Bridgelyn", "bridgelyn", "Your mentoring schedule.")
PYTHON_LAB = lab("Bridgelyn Python lab", "/learn/lab?tab=python", "Bridgelyn", "bridgelyn", "Run Python exercises in your browser and check them instantly.")
SQL_LAB = lab("Bridgelyn SQL lab", "/learn/lab?tab=sql", "Bridgelyn", "bridgelyn", "Query a sample placement database in your browser.")
JAVA_PLAYGROUND = lab("Java Playground", "https://dev.java/playground", "Oracle (dev.java)", "browser", "Run Java snippets in the browser with nothing to install.")
JAVA_TUTOR = lab("Java Tutor", "https://pythontutor.com/java.html", "Python Tutor", "browser", "Step through Java code and watch objects and references.")
SPRING_INITIALIZR = lab("Spring Initializr", "https://start.spring.io/", "Spring (Apache 2.0)", "browser", "Generate a ready-to-run Spring Boot project.")
PG_EXERCISES = lab("PostgreSQL Exercises", "https://pgexercises.com/", "pgexercises.com", "browser", "Practise SQL against a sample PostgreSQL database.")
SQLBOLT = lab("SQLBolt", "https://sqlbolt.com/", "SQLBolt", "browser", "Short interactive SQL lessons with exercises.")
AWS_SKILL_BUILDER = lab("AWS Skill Builder", "https://skillbuilder.aws/", "Amazon Web Services", "browser", "Free AWS courses; some hands-on labs need a subscription.")
MS_LEARN = lab("Microsoft Learn", "https://learn.microsoft.com/en-us/training/", "Microsoft", "browser", "Free Azure training; many modules include a free sandbox.")
GOOGLE_SKILLS = lab("Google Skills", "https://www.skills.google/", "Google Cloud", "browser", "Google Cloud courses and hands-on labs; some are free, others use credits.")
DARTPAD = lab("DartPad", "https://dartpad.dev/", "Dart (BSD)", "browser", "Write and run Dart and Flutter code in the browser.")
EXPO_SNACK = lab("Expo Snack", "https://snack.expo.dev/", "Expo", "browser", "Try React Native apps in the browser or on your phone.")
ANDROID_STUDIO = lab("Android Studio", "https://developer.android.com/studio", "Google", "local", "The free, official Android IDE, with emulators.")
PLAYWRIGHT = lab("Playwright", "https://playwright.dev/", "Microsoft (Apache 2.0)", "local", "Free, open-source browser automation and testing.")
THE_INTERNET = lab("The Internet", "https://the-internet.herokuapp.com/", "Dave Haeffner", "browser", "Awkward web pages made for practising test automation.")
SAUCE_DEMO = lab("Sauce Demo", "https://www.saucedemo.com/", "Sauce Labs", "browser", "A practice shop for UI test automation.")
PENPOT = lab("Penpot", "https://penpot.app/", "Penpot (MPL 2.0)", "browser", "Free, open-source design and prototyping.")
FIGMA = lab("Figma", "https://www.figma.com/", "Figma", "browser", "Design and prototyping; a free plan is available.")
CONTRAST_CHECKER = lab("WebAIM contrast checker", "https://webaim.org/resources/contrastchecker/", "WebAIM", "browser", "Check text and background colours against WCAG.")
DUCKDB_SHELL = lab("DuckDB shell", "https://shell.duckdb.org/", "DuckDB (MIT)", "browser", "Query CSV and Parquet files with SQL in your browser.")
EXPLAINSHELL = lab("explainshell", "https://explainshell.com/", "explainshell (GPL)", "browser", "Paste a command and see what every part does.")
SHELLCHECK = lab("ShellCheck", "https://www.shellcheck.net/", "ShellCheck (GPL)", "browser", "Find bugs in shell scripts before they run.")
WOKWI = lab("Wokwi", "https://wokwi.com/", "Wokwi", "browser", "Simulate Arduino, ESP32 and Pico projects in the browser.")
TINKERCAD = lab("Tinkercad Circuits", "https://www.tinkercad.com/circuits", "Autodesk", "browser", "Build and simulate simple circuits with an Arduino.")
MOSQUITTO_TEST = lab("Mosquitto test broker", "https://test.mosquitto.org/", "Eclipse Mosquitto", "browser", "A public MQTT broker for experiments; never send private data to it.")
ARDUINO_IDE = lab("Arduino IDE", "https://www.arduino.cc/en/software", "Arduino (AGPL)", "local", "The free editor for Arduino and many other boards.")

# ----- Per path -----------------------------------------------------------------

SOFTWARE_DEV_PAY = {
    "role": "Software developer",
    "bands": [band("fresher", 4, 6), band("mid", 10, 18), band("senior", 20)],
    "trend": "steady",
    "trend_note": "Pay in standard IT services roles has been flat; cloud, data and AI skills earn a premium.",
    "sources": [SCALER_IT, FOUNDIT, TEAMLEASE_DH],
}

CAREERS: dict[str, dict] = {
    "backend-engineer": {
        "art": "backend",
        "skills_required": ["Python or Java", "REST API design", "SQL and PostgreSQL", "Git", "Docker", "Testing", "Cloud basics"],
        "fresher_roles": ["Junior backend developer", "Associate software engineer", "Software developer trainee", "API developer"],
        "experienced_roles": ["Senior backend engineer", "Full-stack engineer", "Tech lead", "Engineering manager"],
        "salary": SOFTWARE_DEV_PAY,
        "labs": [SQL_LAB, CODESPACES, PLAY_DOCKER, DB_FIDDLE, HOPPSCOTCH],
    },
    "frontend-developer": {
        "art": "frontend",
        "skills_required": ["HTML and CSS", "JavaScript and TypeScript", "React", "Accessibility", "Responsive design", "Testing", "Web performance"],
        "fresher_roles": ["Junior frontend developer", "UI developer", "React developer (trainee)", "Web developer"],
        "experienced_roles": ["Senior frontend engineer", "Full-stack engineer", "Frontend architect", "Design-system lead"],
        "salary": {
            "role": "Frontend developer",
            "bands": [band("fresher", 3, 9, "0–1"), band("mid", 6, 22, "2–4"), band("senior", 12, 36, "5–7")],
            "note": "Lower end: IT services firms; upper end: product companies. Top global firms pay more.",
            "trend": "steady",
            "trend_note": "Product companies pay far more than services firms; TypeScript and testing skills raise offers.",
            "sources": [INSTAHYRE_FE, INDEED_FE],
        },
        "labs": [STACKBLITZ, CODEPEN, MDN_PLAY],
    },
    "data-analyst": {
        "art": "data",
        "skills_required": ["SQL", "Excel", "Python and pandas", "Statistics", "Power BI or Tableau", "Data storytelling"],
        "fresher_roles": ["Data analyst trainee", "Junior data analyst", "MIS analyst", "Business analyst (associate)"],
        "experienced_roles": ["Senior data analyst", "Analytics manager", "Data scientist", "BI developer"],
        "salary": {
            "role": "Data analyst",
            "bands": [band("fresher", 3.5, 6, "0–1"), band("mid", 8, 15, "3–5"), band("senior", 14, 35, "5+")],
            "trend": "steady",
            "trend_note": "Entry pay is steady; data engineering and data science roles pay more.",
            "sources": [PLACEPREP_DA, INDEED_DA],
        },
        "labs": [SQL_LAB, PYTHON_LAB, COLAB, KAGGLE, JUPYTERLITE],
    },
    "ai-ml-engineer": {
        "art": "ai",
        "skills_required": ["Python", "Statistics and linear algebra", "scikit-learn", "PyTorch or TensorFlow", "SQL", "Model evaluation", "MLOps basics"],
        "fresher_roles": ["ML engineer (graduate)", "AI engineer trainee", "Junior data scientist", "AI research intern"],
        "experienced_roles": ["Senior ML engineer", "MLOps engineer", "Applied scientist", "AI architect"],
        "salary": {
            "role": "AI/ML engineer",
            "bands": [band("fresher", 6, 12, "0–2"), band("senior", 31, 35, "6–8")],
            "trend": "rising",
            "trend_note": "AI salaries rose 12% in a year, and AI-skilled freshers earn about double standard IT roles.",
            "sources": [AIM, TEAMLEASE_CXO, FOUNDIT],
        },
        "labs": [PYTHON_LAB, COLAB, KAGGLE, HF_SPACES],
    },
    "cloud-devops": {
        "art": "devops",
        "skills_required": ["Linux", "Networking", "Docker", "Kubernetes", "CI/CD", "Terraform", "AWS, Azure or GCP", "Monitoring"],
        "fresher_roles": ["Junior DevOps engineer", "Cloud support associate", "Site reliability engineer (graduate)", "Linux administrator"],
        "experienced_roles": ["Senior DevOps engineer", "Site reliability engineer", "Cloud architect", "Platform engineer"],
        "salary": {
            "role": "DevOps engineer",
            "bands": [band("fresher", 3.5, 9, "0–2"), band("mid", 12, 20, "3–6"), band("senior", 18, 35, "6–10")],
            "trend": "rising",
            "trend_note": "Cloud has the widest tech talent gap in India, at 55–60%.",
            "sources": [CODEGNAN_DEVOPS, TEAMLEASE_YS],
        },
        "labs": [KILLERCODA, PLAY_DOCKER, PLAY_K8S, GH_ACTIONS],
    },
    "research-foundations": {
        "art": "research",
        "skills_required": ["Literature review", "Research design", "Statistics", "Academic writing", "Reference management", "Research ethics"],
        "fresher_roles": ["Junior research fellow (JRF)", "Project assistant", "Research assistant", "Research analyst"],
        "experienced_roles": ["Senior research fellow (SRF)", "Research associate", "Scientist", "Assistant professor"],
        "salary": {
            "role": "Government research fellowships",
            "bands": [
                band("fresher", 4.4, 4.4, note="JRF: ₹37,000 a month, plus HRA"),
                band("mid", 5.0, 5.0, note="SRF: ₹42,000 a month, plus HRA"),
                band("senior", 7.0, 8.0, note="Research Associate I–III: ₹58,000–67,000 a month"),
            ],
            "trend": "steady",
            "trend_note": "Fellowship rates are unchanged since January 2023; scholars asked for a revision in May 2026.",
            "sources": [ISRO_FELLOWSHIPS, AIRSA],
        },
        "labs": [OVERLEAF, ZOTERO, JASP, COLAB],
    },
    "career-readiness": {
        "art": "career",
        "skills_required": ["Résumé and portfolio", "Communication", "Interviewing", "Teamwork", "Time management"],
        "fresher_roles": ["Graduate engineer trainee", "Associate software engineer", "Management trainee", "Analyst"],
        "experienced_roles": ["Team lead", "Product manager", "Consultant", "Engineering manager"],
        "salary": {
            "role": "IT freshers",
            "bands": [band("fresher", 3.5, 5, note="Standard IT roles"), band("fresher_skilled", 7.5, 9)],
            "trend": "mixed",
            "trend_note": "Entry-level IT pay dipped 1% last year, while freshers with job-ready AI, cloud or data skills average ₹7.5–9 LPA.",
            "sources": [TEAMLEASE_DH, FOUNDIT],
        },
        "labs": [ATS_CHECK, JO_MOCK, SHOWCASE],
    },
    "git-github": {
        "art": "git",
        "skills_required": ["Git", "GitHub", "Branching and merging", "Pull requests and code review", "Resolving conflicts", "Open-source etiquette"],
        "fresher_roles": ["Junior software developer", "DevOps intern", "Open-source contributor", "QA automation trainee"],
        "experienced_roles": ["Senior software engineer", "Release engineer", "DevOps engineer", "Open-source maintainer"],
        "salary": SOFTWARE_DEV_PAY,
        "labs": [LEARN_GIT, GH_SKILLS, CODESPACES],
    },
    "python-programming": {
        "art": "python",
        "skills_required": ["Python", "Object-oriented programming", "Testing with pytest", "Packaging", "SQL", "Django, Flask or FastAPI", "Git"],
        "fresher_roles": ["Python developer (fresher)", "Junior Django developer", "Automation engineer trainee", "Data analyst trainee"],
        "experienced_roles": ["Senior Python developer", "Backend engineer", "Data engineer", "ML engineer"],
        "salary": {
            "role": "Python developer",
            "bands": [band("fresher", 3.1, 3.4, "0–1"), band("junior", 4.5, 4.9, "1–3"), band("mid", 7.8, 8.7, "3–6")],
            "note": "Typical averages; Python roles in AI and data pay more.",
            "trend": "steady",
            "trend_note": "Python is the main language of AI and data work, where pay is rising fastest.",
            "sources": [SCALER_PY, FOUNDIT],
        },
        "labs": [PYTHON_LAB, PYTHON_TUTOR, JUPYTERLITE, COLAB, CODESPACES],
    },
    "data-structures-algorithms": {
        "art": "dsa",
        "skills_required": ["Arrays and hash maps", "Trees and graphs", "Recursion", "Dynamic programming", "Complexity analysis", "Problem solving against the clock"],
        "fresher_roles": ["Software development engineer (SDE-1)", "Graduate software engineer", "Associate software engineer", "Competitive programmer"],
        "experienced_roles": ["SDE-2", "Senior software engineer", "Staff engineer", "Tech lead"],
        "salary": {
            "role": "Software engineer (fresher offers)",
            "bands": [
                band("fresher", 3.3, 4.5, "0–1", "IT services"),
                band("fresher", 6, 22, "0–1", "Indian product companies"),
                band("fresher", 18, 45, "0–1", "Global product companies"),
            ],
            "note": "Compiled estimates; product companies test data structures and algorithms hardest.",
            "trend": "mixed",
            "trend_note": "IT services fresher pay is flat, while product companies pay several times more for strong problem solvers.",
            "sources": [JOBRISE, FOUNDIT],
        },
        "labs": [PYTHON_LAB, VISUALGO, PYTHON_TUTOR, CSES, CODEFORCES],
    },
    "system-design": {
        "art": "system",
        "skills_required": ["Scalability", "Caching", "Databases and sharding", "Queues", "Consistency trade-offs", "Reliability and SLOs", "Estimation"],
        "fresher_roles": ["Software engineer (SDE-1)", "Backend developer", "Cloud engineer (associate)"],
        "experienced_roles": ["SDE-2 or senior engineer", "Solutions architect", "Staff engineer", "Engineering manager"],
        "salary": {
            "role": "Senior engineers and architects",
            "bands": [
                band("mid", 10, 18),
                band("senior", 20),
                band("lead", 32, 59, note="Solution architect, total pay, middle half of reports"),
            ],
            "trend": "steady",
            "trend_note": "System design rounds are the usual gate to senior and architect roles.",
            "sources": [SCALER_IT, LEVELS_SA],
        },
        "labs": [EXCALIDRAW, PLAY_DOCKER, KILLERCODA],
    },
    "generative-ai": {
        "art": "genai",
        "skills_required": ["Python", "LLM APIs", "Prompt engineering", "Retrieval-augmented generation", "Agents and tool use", "Evaluation", "LLM security"],
        "fresher_roles": ["GenAI developer (associate)", "AI engineer trainee", "Prompt engineer", "LLM application developer"],
        "experienced_roles": ["Senior GenAI engineer", "LLM engineer", "MLOps engineer", "AI architect"],
        "salary": {
            "role": "GenAI developer",
            "bands": [band("fresher", 11.2, 11.2, "0–2", "Average"), band("senior", 34.5, 34.5, "6–8", "Average")],
            "trend": "rising",
            "trend_note": "There is about one qualified engineer for every ten open GenAI roles, and GenAI developer pay is projected to grow 16.2% in FY27–28.",
            "sources": [TEAMLEASE_CXO, TEAMLEASE_YS],
        },
        "labs": [COLAB, HF_SPACES, OLLAMA, KAGGLE],
    },
    "cybersecurity": {
        "art": "security",
        "skills_required": ["Networking", "Linux", "OWASP Top 10", "SIEM and logs", "Threat modelling", "Cryptography basics", "Incident response"],
        "fresher_roles": ["SOC analyst (L1)", "Security analyst trainee", "VAPT associate", "IT security associate"],
        "experienced_roles": ["Penetration tester", "Cloud security engineer", "Incident response lead", "Security architect"],
        "salary": {
            "role": "Cybersecurity analyst",
            "bands": [band("fresher", 4, 6, "0–2"), band("mid", 7, 20, "3–6"), band("senior", 20, 35, "7–10")],
            "trend": "rising",
            "trend_note": "Security pay rose 9% in a year, and the talent gap is still 25–30%.",
            "sources": [FUTURENSE_SEC, FOUNDIT, TEAMLEASE_YS],
        },
        "labs": [JUICE_SHOP, WEB_SECURITY_ACADEMY, BANDIT, PICOCTF],
    },
    "java-programming": {
        "art": "java",
        "skills_required": ["Core Java and OOP", "Collections and generics", "Exceptions and I/O", "JUnit", "Maven or Gradle", "Spring Boot", "SQL and JPA", "Git"],
        "fresher_roles": ["Java developer (fresher)", "Associate software engineer", "Junior Spring Boot developer", "Graduate engineer trainee"],
        "experienced_roles": ["Senior Java developer", "Java backend engineer", "Tech lead", "Solutions architect"],
        "salary": {
            "role": "Java developer",
            "bands": [band("fresher", 3.5, 10, "0–2"), band("mid", 6, 25, "3–7"), band("senior", 12, 50, "8–12"), band("lead", 18, 70, "12+")],
            "note": "Lower end: IT services firms; upper end: product companies.",
            "trend": "steady",
            "trend_note": "Java remains a core language of banking and enterprise systems, and product companies pay several times what services firms do.",
            "sources": [SCALER_JAVA, FOUNDIT],
        },
        "labs": [JAVA_PLAYGROUND, JAVA_TUTOR, SPRING_INITIALIZR, CODESPACES],
    },
    "javascript-node": {
        "art": "javascript",
        "skills_required": ["Modern JavaScript", "Asynchronous programming", "Node.js", "Express", "REST APIs", "npm", "Testing", "SQL or MongoDB"],
        "fresher_roles": ["Junior full-stack developer", "Node.js developer (fresher)", "MERN stack developer", "Web developer"],
        "experienced_roles": ["Senior full-stack engineer", "Senior Node.js engineer", "Tech lead", "Engineering manager"],
        "salary": {
            "role": "Node.js developer",
            "bands": [band("junior", 4.5, 10), band("mid", 11, 22), band("senior", 22, 50), band("lead", 45, 75)],
            "note": "Median about ₹7.2 LPA across reports, and about ₹4.8 LPA at 0–2 years.",
            "trend": "steady",
            "trend_note": "Pay spreads widely: services firms sit at the low end, product companies at the high end.",
            "sources": [SECONDTALENT_NODE, FLEXIPLE_NODE],
        },
        "labs": [STACKBLITZ, MDN_PLAY, HOPPSCOTCH, CODESPACES],
    },
    "sql-databases": {
        "art": "sql",
        "skills_required": ["SQL", "Joins and aggregates", "Schema design and normalisation", "Indexes and query plans", "Transactions", "Window functions", "Backups and security"],
        "fresher_roles": ["SQL developer", "Junior database administrator", "Data analyst trainee", "MIS executive"],
        "experienced_roles": ["Database administrator", "Database engineer", "Data engineer", "Database architect"],
        "salary": {
            "role": "SQL developer and database administrator",
            "bands": [
                band("fresher", 4, 8, note="SQL developer"),
                band("junior", 5, 12, note="Database administrator"),
                band("mid", 7, 13, note="Senior SQL developer"),
                band("mid", 9, 18, note="Senior DBA"),
                band("lead", 27, 55, note="Principal DBA"),
            ],
            "note": "Both SQL developers and DBAs average about ₹7 LPA.",
            "trend": "steady",
            "trend_note": "Most backend, data and analyst roles ask for SQL, so it pays off well beyond database jobs.",
            "sources": [GLASSDOOR_SQL, GLASSDOOR_DBA],
        },
        "labs": [SQL_LAB, PG_EXERCISES, SQLBOLT, DB_FIDDLE],
    },
    "cloud-computing": {
        "art": "cloud",
        "skills_required": ["Cloud concepts", "IAM", "Compute, storage and databases", "Networking (VPC)", "Terraform", "Linux", "Cost management", "AWS, Azure or Google Cloud"],
        "fresher_roles": ["Cloud support associate", "Junior cloud engineer", "Cloud operations engineer", "Cloud trainee (AWS or Azure)"],
        "experienced_roles": ["Cloud engineer", "Cloud solutions architect", "Site reliability engineer", "Cloud security engineer"],
        "salary": {
            "role": "AWS cloud engineer",
            "bands": [band("fresher", 3.5, 7, "0–1"), band("junior", 6, 12, "1–3"), band("mid", 12, 24, "3–6"), band("senior", 22, 40, "6–10"), band("lead", 35, 70, "10+")],
            "note": "An AWS Solutions Architect – Associate certificate adds about 25–35% to offers.",
            "trend": "rising",
            "trend_note": "Cloud has India's widest tech talent gap, at 55–60%.",
            "sources": [JOBRISE_AWS, INSTAHYRE_CLOUD, TEAMLEASE_YS],
        },
        "labs": [AWS_SKILL_BUILDER, MS_LEARN, GOOGLE_SKILLS, KILLERCODA],
    },
    "mobile-development": {
        "art": "mobile",
        "skills_required": ["Kotlin or Swift", "Flutter or React Native", "UI layouts", "State and navigation", "REST APIs", "Local storage", "Testing", "App publishing"],
        "fresher_roles": ["Junior Android developer", "Junior iOS developer", "Flutter developer (fresher)", "React Native developer (trainee)"],
        "experienced_roles": ["Senior mobile engineer", "Mobile architect", "Mobile tech lead", "Full-stack engineer"],
        "salary": {
            "role": "Mobile developer",
            "bands": [
                band("fresher", 4, 10, "0–1", "Android, iOS and cross-platform"),
                band("junior", 10, 26, "2–4"),
                band("lead", 25.9, 25.9, "12+", "Flutter, typical"),
            ],
            "note": "IT services firms often start Android freshers at ₹3.5–5 LPA. The median Flutter developer earns about ₹8 LPA.",
            "trend": "steady",
            "trend_note": "Cross-platform skills (Flutter or React Native) earn about 20–40% more than single-platform ones.",
            "sources": [INSTAHYRE_MOBILE, FLEXIPLE_FLUTTER],
        },
        "labs": [DARTPAD, EXPO_SNACK, ANDROID_STUDIO],
    },
    "software-testing": {
        "art": "testing",
        "skills_required": ["Test design", "Bug reporting", "Playwright or Selenium", "API testing", "SQL basics", "CI pipelines", "Performance testing", "Accessibility testing"],
        "fresher_roles": ["QA engineer trainee", "Manual tester", "Test automation engineer (fresher)", "SDET (graduate)"],
        "experienced_roles": ["Senior QA engineer", "SDET", "Test automation architect", "QA manager"],
        "salary": {
            "role": "QA and test automation engineer",
            "bands": [
                band("fresher", 2.5, 4.5, "0–1", "Manual testing"),
                band("fresher_skilled", 4, 9, "0–1", "Automation and SDET"),
                band("junior", 6, 11, "2–5"),
                band("mid", 11, 20, "5–8"),
                band("senior", 20, None, "8+"),
            ],
            "trend": "mixed",
            "trend_note": "Manual-only roles pay least; automation and SDET skills lift fresher offers to about ₹4–9 LPA.",
            "sources": [INSTAHYRE_QA, DEV_QA],
        },
        "labs": [PLAYWRIGHT, THE_INTERNET, SAUCE_DEMO, HOPPSCOTCH],
    },
    "ui-ux-design": {
        "art": "design",
        "skills_required": ["User research", "Personas and journey maps", "Information architecture", "Visual design", "Accessibility", "Design systems", "Prototyping in Figma or Penpot", "Usability testing"],
        "fresher_roles": ["UI/UX designer (fresher)", "Junior product designer", "Visual designer", "UX research intern"],
        "experienced_roles": ["Senior product designer", "UX researcher", "Design lead", "Design-system lead"],
        "salary": {
            "role": "UI/UX designer",
            "bands": [band("fresher", 3, 6, "0–1"), band("junior", 5, 10, "1–3"), band("mid", 9, 18, "3–5"), band("senior", 16, 32, "5–8"), band("lead", 28, 55, "8–12")],
            "trend": "steady",
            "trend_note": "A portfolio of real case studies raises offers by about 20–35%.",
            "sources": [SALARYINHAND_UX, INSTAHYRE_UX],
        },
        "labs": [PENPOT, FIGMA, CONTRAST_CHECKER, EXCALIDRAW],
    },
    "data-engineering": {
        "art": "dataeng",
        "skills_required": ["SQL", "Python", "Data modelling", "Apache Spark", "Kafka", "Airflow", "Parquet and data lakes", "Cloud data warehouses"],
        "fresher_roles": ["Junior data engineer", "ETL developer", "Big data engineer (trainee)", "Analytics engineer (associate)"],
        "experienced_roles": ["Senior data engineer", "Data platform engineer", "Data architect", "Analytics engineering lead"],
        "salary": {
            "role": "Data engineer",
            "bands": [band("junior", 8, 8, "1–3", "Average"), band("senior", 18.4, 18.4, "6–9", "Average")],
            "note": "The overall average is about ₹12.2 LPA (AmbitionBox data).",
            "trend": "rising",
            "trend_note": "AI-adjacent data engineering roles average ₹9.1 LPA at entry and ₹29.6 LPA with experience.",
            "sources": [SIMPLIAXIS_DE, TEAMLEASE_YS],
        },
        "labs": [SQL_LAB, DUCKDB_SHELL, COLAB, CODESPACES],
    },
    "linux-administration": {
        "art": "linux",
        "skills_required": ["Linux command line", "Users and permissions", "systemd and processes", "Package management", "Networking and SSH", "Bash scripting", "Logs and troubleshooting", "Backups"],
        "fresher_roles": ["Linux administrator (L1)", "System administrator trainee", "NOC engineer", "Technical support engineer"],
        "experienced_roles": ["Senior Linux administrator", "Site reliability engineer", "DevOps engineer", "Infrastructure architect"],
        "salary": {
            "role": "Linux system administrator",
            "bands": [band("fresher", 2.5, 2.5, "0–1", "Average"), band("junior", 4.9, 4.9, "1–4", "Average"), band("mid", 7, 7, "5–9", "Average")],
            "note": "The overall average is about ₹5.2 LPA.",
            "trend": "steady",
            "trend_note": "Adding cloud and DevOps skills is the usual route to higher pay: DevOps engineers earn about ₹12–20 LPA mid-career.",
            "sources": [PAYSCALE_LINUX, CODEGNAN_DEVOPS],
        },
        "labs": [KILLERCODA, BANDIT, EXPLAINSHELL, SHELLCHECK],
    },
    "embedded-iot": {
        "art": "embedded",
        "skills_required": ["Embedded C", "Microcontrollers", "GPIO, ADC and PWM", "Interrupts and timers", "UART, I2C and SPI", "RTOS", "Debugging tools", "MQTT and IoT security"],
        "fresher_roles": ["Embedded software engineer (trainee)", "Firmware engineer (graduate)", "IoT developer", "Hardware validation engineer"],
        "experienced_roles": ["Senior embedded engineer", "Embedded Linux engineer", "IoT solutions architect", "Automotive software engineer"],
        "salary": {
            "role": "Embedded systems engineer",
            "bands": [band("fresher", 3.5, 3.5, "0–1", "Average"), band("junior", 4.4, 4.4, "1–4", "Average"), band("mid", 12.5, 12.5, "5–9", "Average")],
            "note": "The overall average is about ₹5.3 LPA.",
            "trend": "steady",
            "trend_note": "India's embedded systems market is projected at about US$5.4 billion in 2026.",
            "sources": [PAYSCALE_EMBEDDED, INTERNSHALA_EMBEDDED],
        },
        "labs": [WOKWI, TINKERCAD, MOSQUITTO_TEST, ARDUINO_IDE],
    },
    "mentoring-skills": {
        "art": "mentor",
        "skills_required": ["Active listening", "Feedback", "Goal setting", "Code review", "Mock interviews", "Facilitation"],
        "fresher_roles": [],
        "experienced_roles": ["Bridgelyn mentor", "Technical trainer", "Team lead", "Engineering manager", "Learning and development specialist"],
        "salary": None,
        "labs": [PROJECT_REVIEWS, MENTOR_SESSIONS, EXCALIDRAW, JITSI],
    },
}


def careers_for(slug: str) -> dict:
    """The careers block for a path (without art and labs), or {}."""
    spec = CAREERS.get(slug)
    if not spec:
        return {}
    salary = spec.get("salary")
    return {
        "skills_required": spec.get("skills_required", []),
        "fresher_roles": spec.get("fresher_roles", []),
        "experienced_roles": spec.get("experienced_roles", []),
        "salary": {**salary, "checked": CHECKED} if salary else None,
    }
