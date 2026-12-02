"""Languages a Bridgelyn user can pick (ADR-029).

English plus eleven Indian languages written left to right. The code is the
BCP-47 tag the web app uses; the English name goes into AI prompts so Jo
answers in the learner's language.
"""
from __future__ import annotations

# (code, English name, native name)
LANGUAGES: tuple[tuple[str, str, str], ...] = (
    ("en", "English", "English"),
    ("hi", "Hindi", "हिन्दी"),
    ("bn", "Bengali", "বাংলা"),
    ("mr", "Marathi", "मराठी"),
    ("te", "Telugu", "తెలుగు"),
    ("ta", "Tamil", "தமிழ்"),
    ("gu", "Gujarati", "ગુજરાતી"),
    ("kn", "Kannada", "ಕನ್ನಡ"),
    ("ml", "Malayalam", "മലയാളം"),
    ("or", "Odia", "ଓଡ଼ିଆ"),
    ("pa", "Punjabi", "ਪੰਜਾਬੀ"),
    ("as", "Assamese", "অসমীয়া"),
)

LANGUAGE_CHOICES = [(code, f"{english} ({native})") for code, english, native in LANGUAGES]
DEFAULT_LANGUAGE = "en"
_ENGLISH_NAMES = {code: english for code, english, _ in LANGUAGES}


def language_name(code: str | None) -> str:
    """English name of a language code, falling back to English."""
    return _ENGLISH_NAMES.get(code or DEFAULT_LANGUAGE, "English")
