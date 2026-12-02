"""The open-licence learning library (ADR-029).

Lesson text, key points and questions are original Bridgelyn writing. Each lesson
links to free resources with their licence shown (CC BY, CC BY-SA, MIT, BSD,
Apache and public-domain material first; free-to-read items are labelled so).
Edit a path file and redeploy: ``migrate`` reloads the library.
"""
from __future__ import annotations

from .ai_ml import PATH as AI_ML
from .backend import PATH as BACKEND
from .career import PATH as CAREER
from .cloud import PATH as CLOUD
from .data import PATH as DATA
from .data_engineering import PATH as DATA_ENGINEERING
from .design import PATH as DESIGN
from .devops import PATH as DEVOPS
from .dsa import PATH as DSA
from .embedded import PATH as EMBEDDED
from .frontend import PATH as FRONTEND
from .genai import PATH as GENAI
from .git import PATH as GIT
from .java import PATH as JAVA
from .javascript import PATH as JAVASCRIPT
from .linux import PATH as LINUX
from .mentoring import PATH as MENTORING
from .mobile import PATH as MOBILE
from .python import PATH as PYTHON
from .research import PATH as RESEARCH
from .security import PATH as SECURITY
from .sql import PATH as SQL
from .system_design import PATH as SYSTEM_DESIGN
from .testing import PATH as TESTING

PATHS = [
    BACKEND,
    FRONTEND,
    DATA,
    AI_ML,
    DEVOPS,
    RESEARCH,
    CAREER,
    GIT,
    PYTHON,
    DSA,
    SYSTEM_DESIGN,
    GENAI,
    SECURITY,
    JAVA,
    JAVASCRIPT,
    SQL,
    CLOUD,
    MOBILE,
    TESTING,
    DESIGN,
    DATA_ENGINEERING,
    LINUX,
    EMBEDDED,
    MENTORING,
]
