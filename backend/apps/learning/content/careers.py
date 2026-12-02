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
        "labs": [CODESPACES, PLAY_DOCKER, DB_FIDDLE, HOPPSCOTCH],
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
        "labs": [COLAB, KAGGLE, JUPYTERLITE, DB_FIDDLE],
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
        "labs": [COLAB, KAGGLE, HF_SPACES],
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
        "labs": [PYTHON_TUTOR, JUPYTERLITE, COLAB, CODESPACES],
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
        "labs": [VISUALGO, PYTHON_TUTOR, CSES, CODEFORCES],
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
