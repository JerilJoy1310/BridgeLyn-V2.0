"""Free video lessons for every path (ADR-032).

Open lectures and full courses that their makers publish free on YouTube
(freeCodeCamp, Harvard CS50, Andrej Karpathy, Microsoft Research, TEDx and
others). Bridgelyn doesn't host or copy them: the course page plays them from
YouTube's privacy-enhanced player, only after the learner presses play.

Every id was checked against YouTube's oEmbed endpoint, which also confirms the
owner allows the video to be embedded. Titles and channels are as YouTube shows
them. Re-check a video when it's added or replaced.
"""

from __future__ import annotations

FCC = "freeCodeCamp.org"


def _v(video_id: str, title: str, channel: str = FCC) -> dict:
    return {"id": video_id, "title": title, "channel": channel}


VIDEOS: dict[str, list[dict]] = {
    "backend-engineer": [
        _v(
            "vzGllw18DkA",
            "Harvard CS50's Web Programming with Python and JavaScript – Full University Course",
        ),
        _v("F5mRW0jo-U4", "Python Django Web Framework - Full Course for Beginners"),
        _v("Oe421EPjeBE", "Node.js and Express.js - Full Course"),
    ],
    "frontend-developer": [
        _v("a_iQb1lnAEQ", "Learn HTML & CSS – Full Course for Beginners"),
        _v("PkZNo7MFNFg", "Learn JavaScript - Full Course for Beginners"),
        _v("x4rFhThSX04", "Learn React JS - Full Beginner's Tutorial & Practice Projects"),
    ],
    "data-analyst": [
        _v("GPVsHOlRBBI", "Data Analysis with Python Course - Numpy, Pandas, Data Visualization"),
        _v("mXW7JHJM34k", "Intuitive SQL For Data Analytics - Tutorial"),
    ],
    "ai-ml-engineer": [
        _v("i_LwzRVP7bg", "Machine Learning for Everybody – Full Course"),
        _v("VyWAvY2CF9c", "Deep Learning Crash Course for Beginners"),
    ],
    "cloud-devops": [
        _v(
            "fqMOX6JJhGo",
            "Docker Tutorial for Beginners - A Full DevOps Course on "
            "How to Run Applications in Containers",
        ),
        _v("d6WC5n9G_sM", "Kubernetes Course - Full Beginners Tutorial (Containerize Your Apps!)"),
    ],
    "research-foundations": [
        _v("WP-FkUaOcOM", "How to Write a Great Research Paper", "Microsoft Research"),
        _v(
            "IeaD0ZaUJ3Y",
            "How to Read a Paper Efficiently (By Prof. Pete Carr)",
            "Surviving and Thriving in Higher Education",
        ),
    ],
    "career-readiness": [
        _v(
            "XKu_SEDAykw",
            "How to: Work at Google — Example Coding/Engineering Interview",
            "Life at Google",
        ),
        _v("Ti5vfu9arXQ", "How to solve a Google coding interview question", "Life at Google"),
    ],
    "git-github": [
        _v("RGOj5yH7evk", "Git and GitHub for Beginners - Crash Course"),
        _v(
            "Uszj_k0DGsg",
            "Git for Professionals Tutorial - Tools & Concepts for "
            "Mastering Version Control with Git",
        ),
    ],
    "python-programming": [
        _v(
            "nLRL_NcnK-4",
            "Harvard CS50's Introduction to Programming with Python – Full University Course",
        ),
        _v("rfscVS0vtbw", "Learn Python - Full Course for Beginners [Tutorial]"),
    ],
    "data-structures-algorithms": [
        _v("pkYVOmU3MgA", "Data Structures and Algorithms in Python - Full Course for Beginners"),
        _v("ybe6EGe_wjo", "Learn Data Structures and Algorithms in Python with Visualizations"),
    ],
    "system-design": [
        _v("m8Icp_Cid5o", "System Design for Beginners Course"),
        _v("o-k7h2G3Gco", "How to Crack Any System Design Interview", "ByteByteGo"),
    ],
    "generative-ai": [
        _v("zjkBMFhNj_g", "[1hr Talk] Intro to Large Language Models", "Andrej Karpathy"),
        _v(
            "kCc8FmEb1nY", "Let's build GPT: from scratch, in code, spelled out.", "Andrej Karpathy"
        ),
    ],
    "cybersecurity": [
        _v("aFfeYlz90vw", "Cybersecurity for Back End Developers – Full Course"),
        _v(
            "3Kq1MIfTWCE",
            "Full Ethical Hacking Course - Network Penetration Testing for Beginners (2019)",
        ),
    ],
    "java-programming": [
        _v("GoXwIVyNvX0", "Intro to Java Programming - Course for Absolute Beginners"),
        _v("A74TOX803D0", "Java Programming for Beginners – Full Course"),
    ],
    "javascript-node": [
        _v("PkZNo7MFNFg", "Learn JavaScript - Full Course for Beginners"),
        _v("RLtyhwFtXQA", "Learn Node.js - Full Tutorial for Beginners"),
        _v("Oe421EPjeBE", "Node.js and Express.js - Full Course"),
    ],
    "sql-databases": [
        _v("HXV3zeQKqGY", "SQL Tutorial - Full Database Course for Beginners"),
        _v("SpfIwlAYaKk", "PostgreSQL Tutorial for Beginners"),
    ],
    "cloud-computing": [
        _v(
            "7HKot-brXFE",
            "AWS Certified Cloud Practitioner Certification Course 2026 (CLF-C02) - Pass the Exam!",
        ),
        _v(
            "5abffC-K40c",
            "Microsoft Azure Fundamentals Certification Course "
            "(AZ-900) UPDATED – Pass the exam in 8 hours!",
        ),
    ],
    "mobile-development": [
        _v(
            "VPvVD8t02U8",
            "Flutter Course for Beginners – 37-hour Cross Platform App Development Tutorial",
        ),
        _v("F9UC9DY-vIU", "Kotlin Course - Tutorial for Beginners"),
    ],
    "software-testing": [
        _v(
            "wawbt1cATsk",
            "Playwright with TypeScript : Learn Playwright "
            "Automation Tutorial from Scratch [6 Hours]",
            "TestMu AI (Formerly LambdaTest)",
        ),
        _v(
            "rjbaIVOGfyo",
            "Test like a pro with Playwright and GitHub Copilot",
            "Visual Studio Code",
        ),
    ],
    "ui-ux-design": [
        _v("D4NyQ5iOMF0", "Figma UX tutorial for beginners - Wireframe", "Aliena Cai"),
        _v("oZAKb_gs2Uo", "Figma UX tutorial for beginners - Mockup", "Aliena Cai"),
    ],
    "data-engineering": [
        _v("PHsC_t0j1dU", "Data Engineering Course for Beginners"),
        _v("_C8kWso4ne4", "PySpark Tutorial"),
    ],
    "linux-administration": [
        _v("sWbUDq4S6Y8", "Introduction to Linux – Full Course for Beginners"),
        _v("ROjZy1WbCIA", "Linux Operating System - Crash Course for Beginners"),
    ],
    "embedded-iot": [
        _v("zJ-LqeX_fLU", "Arduino Course for Beginners - Open-Source Electronics Platform"),
        _v(
            "hnj-7XwTYRI",
            "#0 Modern Embedded Systems Programming: Getting Started",
            "Quantum Leaps, LLC",
        ),
    ],
    "mentoring-skills": [
        _v(
            "tEwVCExNaTk",
            "How you can be a good mentor | Gilberto Herrera | TEDxBirmingham",
            "TEDx Talks",
        ),
        _v("4TSufh7z-N0", "AuthorAID webinar: how to be a good mentor", "Rising Scholars"),
    ],
}


def videos_for(slug: str) -> list[dict]:
    """The path's video lessons, in the order to watch them."""
    return [dict(video) for video in VIDEOS.get(slug, [])]
