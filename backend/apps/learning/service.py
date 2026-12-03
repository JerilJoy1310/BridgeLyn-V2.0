"""The learning engine (ADR-029).

- Personalised recommendations and "next up" from the learner's goal, gaps and
  enrolments.
- Three-level concept checks that set mastery, award XP once, and schedule
  every question for spaced review (SM-2).
- Readiness for a target role, with each skill weighted by its strongest
  evidence: verified 100, assessed 85, document-backed 70, self-declared 40.
- Study streaks and weekly minutes, and "Ask Jo" grounded in a lesson.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import timedelta

from django.db import IntegrityError, transaction
from django.db.models import F, Sum
from django.utils import timezone

from .models import (
    Audience,
    Certificate,
    Challenge,
    ChallengeSubmission,
    Concept,
    ConceptProgress,
    Enrollment,
    LabCompletion,
    LearningPath,
    QuizAttempt,
    QuizQuestion,
    ReviewCard,
    ReviewStatus,
    StudyDay,
)

PASS_MARK = 70
XP_CONCEPT = 20
XP_CHALLENGE = 50
XP_PATH = 100
XP_LAB = 10

EVIDENCE_WEIGHTS = {"verified": 100, "assessed": 85, "document": 70, "self": 40}
EVIDENCE_LABELS = {
    "verified": "Verified",
    "assessed": "Assessed on Bridgelyn",
    "document": "Backed by your work",
    "self": "Self-declared",
}


class LearningError(Exception):
    """An invalid learning action (wrong number of answers, unknown card…)."""


# ----- Helpers ------------------------------------------------------------------


def _norm(skill: str) -> str:
    skill = skill.strip().lower()
    skill = re.sub(r"\.js$", "", skill)
    return re.sub(r"\s+", " ", skill)


def normalise_skill(skill: str) -> str:
    """The comparison key for a skill: "React.js " and "react" are the same skill."""
    return _norm(skill)


def _profile(user):
    from apps.students.models import StudentProfile

    return StudentProfile.objects.filter(user=user).first()


def target_roles(user) -> list[str]:
    profile = _profile(user)
    return [r for r in (profile.target_roles if profile else []) if isinstance(r, str) and r.strip()]


def _mentions(role: str, keyword: str) -> bool:
    """Whether a role names a keyword as a whole word, plurals and -er forms allowed.

    'java' matches 'Java developer' but not 'JavaScript developer'; 'ai' matches
    'AI engineer' but not 'maintenance'; 'ethical hack' matches 'ethical hacker'.
    """
    return bool(
        re.search(rf"(?<![a-z0-9]){re.escape(keyword)}(?:s|es|er|ers|ing)?(?![a-z0-9])", role)
    )


def path_matches_roles(path: LearningPath, roles: list[str]) -> list[str]:
    """The roles (as the learner wrote them) that this path prepares for."""
    matched = []
    track = path.track.lower()
    for role in roles:
        r = role.lower().strip()
        if _mentions(r, track) or _mentions(track, r) or any(k and _mentions(r, k) for k in path.role_keywords):
            matched.append(role)
    return matched


def _touch_study_day(user, *, minutes: int) -> None:
    today = timezone.localdate()
    day, _ = StudyDay.objects.get_or_create(user=user, day=today)
    StudyDay.objects.filter(pk=day.pk).update(
        minutes=F("minutes") + max(0, minutes), actions=F("actions") + 1
    )


# ----- Skill evidence and readiness --------------------------------------------


@dataclass
class Evidence:
    skill: str
    tier: str
    source: str

    @property
    def weight(self) -> int:
        return EVIDENCE_WEIGHTS[self.tier]


def skill_evidence(user) -> dict[str, Evidence]:
    """The strongest evidence the learner has for each skill, keyed by skill."""
    from apps.showcase.models import ShowcaseProject
    from apps.verification.models import VerificationKind, VerificationRequest, VerificationStatus

    best: dict[str, Evidence] = {}

    def add(skill: str, tier: str, source: str) -> None:
        key = _norm(skill)
        if not key:
            return
        current = best.get(key)
        if current is None or EVIDENCE_WEIGHTS[tier] > current.weight:
            best[key] = Evidence(skill=skill.strip(), tier=tier, source=source)

    profile = _profile(user)
    for skill in (profile.skills if profile else []) or []:
        if isinstance(skill, str):
            add(skill, "self", "Your profile")

    for project in ShowcaseProject.objects.filter(owner=user, is_published=True):
        for tag in project.tags or []:
            if isinstance(tag, str):
                add(tag, "document", f"Project: {project.title}")

    for sub in ChallengeSubmission.objects.filter(user=user).select_related("challenge"):
        approved = sub.status == ReviewStatus.APPROVED
        for skill in sub.challenge.skills:
            if approved:
                add(skill, "assessed", f"Project approved by a mentor: {sub.challenge.title}")
            else:
                add(skill, "document", f"Challenge: {sub.challenge.title}")

    mastered = ConceptProgress.objects.filter(
        user=user, mastery__gte=PASS_MARK, completed_at__isnull=False
    ).select_related("concept")
    for progress in mastered:
        for skill in progress.concept.skills:
            add(skill, "assessed", f"Check passed: {progress.concept.title}")

    verified = VerificationRequest.objects.filter(
        user=user, kind=VerificationKind.SKILL, status=VerificationStatus.APPROVED
    )
    for request in verified:
        if request.subject:
            add(request.subject, "verified", "Verified by Bridgelyn")

    return best


# ----- Skill proof for talent search (ADR-032) ----------------------------------

# How strongly a student has shown a skill, strongest first. Recruiters and
# mentors searching by skill see people with stronger proof first.
PROOF_LEVELS = {
    "verified": 6,  # Bridgelyn's verification team approved the skill
    "project": 5,  # a verified mentor approved a project that uses it
    "certificate": 4,  # finished a course that teaches it
    "check": 3,  # passed a lesson check on it
    "showcase": 2,  # published a project tagged with it
    "listed": 1,  # wrote it on their profile
}
PROVEN_LEVEL = PROOF_LEVELS["check"]


def skill_variants(skill: str) -> list[str]:
    """Lower-case spellings that count as the same skill ("React" = "React.js")."""
    key = _norm(skill)
    return [key, f"{key}.js"] if key else []


def json_list_has_skill(field: str, skill: str):
    """Q: the JSON list of strings in ``field`` names the skill, in any letter case.

    Matches the quoted element in the list's JSON text, so "Java" doesn't match
    "JavaScript".
    """
    from django.db.models import Q

    variants = skill_variants(skill)
    if not variants:
        return Q(pk__in=[])
    query = Q()
    for variant in variants:
        query |= Q(**{f"{field}__icontains": f'"{variant}"'})
    return query


def _items_teaching(model, key: str) -> list:
    """Ids of library rows (paths, lessons, projects) whose skills include ``key``."""
    return [
        item.id
        for item in model.objects.only("id", "skills")
        if any(isinstance(s, str) and _norm(s) == key for s in item.skills or [])
    ]


def proof_user_ids(skill: str) -> dict[str, object]:
    """For each proof level above "listed": a subquery of the user ids that have it."""
    from django.db.models import Q

    from apps.showcase.models import ShowcaseProject
    from apps.verification.models import VerificationKind, VerificationRequest, VerificationStatus

    key = _norm(skill)
    if not key:
        raise ValueError("A skill is needed.")
    subject = Q()
    for variant in skill_variants(skill):
        subject |= Q(subject__iexact=variant)
    return {
        "verified": VerificationRequest.objects.filter(
            subject, kind=VerificationKind.SKILL, status=VerificationStatus.APPROVED
        ).values("user_id"),
        "project": ChallengeSubmission.objects.filter(
            status=ReviewStatus.APPROVED, challenge_id__in=_items_teaching(Challenge, key)
        ).values("user_id"),
        "certificate": Certificate.objects.filter(
            path_id__in=_items_teaching(LearningPath, key)
        ).values("user_id"),
        "check": ConceptProgress.objects.filter(
            concept_id__in=_items_teaching(Concept, key),
            mastery__gte=PASS_MARK,
            completed_at__isnull=False,
        ).values("user_id"),
        "showcase": ShowcaseProject.objects.filter(
            json_list_has_skill("tags", skill), is_published=True
        ).values("owner_id"),
    }


@dataclass
class SkillProof:
    skill: str
    level: str
    title: str = ""  # the project, course or lesson that shows it

    @property
    def weight(self) -> int:
        return PROOF_LEVELS[self.level]

    def as_dict(self) -> dict:
        return {"skill": self.skill, "level": self.level, "title": self.title}


def skill_proofs(user_ids) -> dict:
    """Every skill each user has shown beyond listing it, strongest proof per skill.

    ``{user_id: {normalised skill: SkillProof}}`` in a fixed number of queries,
    for a page of search results.
    """
    from apps.showcase.models import ShowcaseProject
    from apps.verification.models import VerificationKind, VerificationRequest, VerificationStatus

    ids = list(user_ids)
    proofs: dict = {uid: {} for uid in ids}
    if not ids:
        return proofs

    def add(uid, skill, level: str, title: str = "") -> None:
        if not isinstance(skill, str) or not _norm(skill):
            return
        current = proofs[uid].get(_norm(skill))
        if current is None or PROOF_LEVELS[level] > current.weight:
            proofs[uid][_norm(skill)] = SkillProof(skill=skill.strip(), level=level, title=title)

    for project in ShowcaseProject.objects.filter(owner_id__in=ids, is_published=True).only(
        "owner_id", "title", "tags"
    ):
        for tag in project.tags or []:
            add(project.owner_id, tag, "showcase", project.title)
    for progress in ConceptProgress.objects.filter(
        user_id__in=ids, mastery__gte=PASS_MARK, completed_at__isnull=False
    ).select_related("concept"):
        for skill in progress.concept.skills or []:
            add(progress.user_id, skill, "check", progress.concept.title)
    for cert in Certificate.objects.filter(user_id__in=ids):
        for skill in cert.skills or []:
            add(cert.user_id, skill, "certificate", cert.path_title)
    for sub in ChallengeSubmission.objects.filter(
        user_id__in=ids, status=ReviewStatus.APPROVED
    ).select_related("challenge"):
        for skill in sub.challenge.skills or []:
            add(sub.user_id, skill, "project", sub.challenge.title)
    for request in VerificationRequest.objects.filter(
        user_id__in=ids, kind=VerificationKind.SKILL, status=VerificationStatus.APPROVED
    ):
        add(request.user_id, request.subject, "verified")
    return proofs


def readiness(user, role: str | None = None) -> dict:
    roles = [role] if role else target_roles(user)
    paths = [
        p for p in LearningPath.objects.filter(is_published=True) if path_matches_roles(p, roles)
    ]
    if not paths:
        enrolled = LearningPath.objects.filter(
            enrollments__user=user, is_published=True
        ).exclude(role_keywords=[])
        paths = list(enrolled)

    required: list[str] = []
    seen: set[str] = set()
    for path in paths:
        for skill in path.skills:
            if _norm(skill) not in seen:
                seen.add(_norm(skill))
                required.append(skill)

    evidence = skill_evidence(user)
    skills = []
    for skill in required:
        ev = evidence.get(_norm(skill))
        skills.append(
            {
                "skill": skill,
                "tier": ev.tier if ev else "missing",
                "label": EVIDENCE_LABELS[ev.tier] if ev else "Not shown yet",
                "weight": ev.weight if ev else 0,
                "source": ev.source if ev else "",
            }
        )
    score = round(sum(s["weight"] for s in skills) / len(skills)) if skills else 0

    missing = {_norm(s["skill"]) for s in skills if s["weight"] < EVIDENCE_WEIGHTS["assessed"]}
    done = set(
        ConceptProgress.objects.filter(user=user, completed_at__isnull=False).values_list(
            "concept_id", flat=True
        )
    )
    next_concepts = []
    covered: set[str] = set()
    concepts = Concept.objects.filter(module__path__in=paths).select_related("module__path")
    for concept in concepts.order_by("module__path__order", "module__order", "order"):
        if concept.id in done:
            continue
        gaps = {_norm(s) for s in concept.skills} & (missing - covered)
        if gaps:
            covered |= gaps
            next_concepts.append(concept)
        if len(next_concepts) == 3:
            break

    return {
        "role": role or (roles[0] if roles else ""),
        "readiness": score,
        "paths": [p.slug for p in paths],
        "skills": skills,
        "next_concepts": next_concepts,
    }


# ----- Recommendations and next steps --------------------------------------------


@dataclass
class Recommendation:
    """A suggested path. Each reason carries a `code` and `value` so the app can
    say it in the learner's language; `text` is the English sentence."""

    path: LearningPath
    score: float
    reasons: list[dict] = field(default_factory=list)

    def add(self, code: str, text: str, value: str = "") -> None:
        self.reasons.append({"code": code, "text": text, "value": value})


def sees_mentor_paths(user) -> bool:
    return getattr(user, "role", "") in {"mentor", "super_admin"}


def visible_paths(user):
    """Published paths this person sees: mentors see everything, mentors' own
    paths first; everyone else sees the student paths."""
    paths = LearningPath.objects.filter(is_published=True)
    if sees_mentor_paths(user):
        return sorted(paths, key=lambda p: (p.audience != Audience.MENTOR, p.order))
    return list(paths.filter(audience=Audience.STUDENT))


def recommend_paths(user, limit: int = 3) -> list[Recommendation]:
    roles = target_roles(user)
    profile = _profile(user)
    interests = [
        _norm(i)
        for i in [*(profile.interests if profile else []), *(profile.target_domains if profile else [])]
        if isinstance(i, str)
    ]
    evidence = skill_evidence(user)
    enrolled = set(Enrollment.objects.filter(user=user).values_list("path_id", flat=True))

    mentor = sees_mentor_paths(user)
    recs = []
    for path in visible_paths(user):
        if path.id in enrolled:
            continue
        rec = Recommendation(path=path, score=0.0)
        if mentor and path.audience == Audience.MENTOR:
            rec.score += 6
            rec.add("mentor", "Made for mentors")
        matched = path_matches_roles(path, roles)
        if matched:
            rec.score += 5
            rec.add("goal", f"Matches your goal: {matched[0]}", matched[0])
        gaps = [s for s in path.skills if _norm(s) not in evidence]
        if gaps and (matched or not roles):
            rec.score += min(len(gaps), 5) * 0.4
            shown = ", ".join(gaps[:3])
            rec.add("gaps", f"Builds skills you haven't shown yet: {shown}", shown)
        liked = [
            i
            for i in interests
            if i and (i in path.title.lower() or any(i in _norm(s) for s in path.skills))
        ]
        if liked:
            rec.score += 1
            rec.add("interest", f"Fits your interest in {liked[0]}", liked[0])
        if not path.role_keywords and path.audience == Audience.STUDENT:  # suits every student
            rec.score += 1.5
            rec.add("universal", "Useful for every role")
        if not rec.reasons:
            rec.add("start", "A strong starting point")
        rec.score -= path.order * 0.01  # stable tie-break in catalogue order
        recs.append(rec)

    recs.sort(key=lambda r: r.score, reverse=True)
    return recs[:limit]


def ordered_concepts(path: LearningPath):
    return Concept.objects.filter(module__path=path).order_by("module__order", "order")


def next_up(user, limit: int = 4) -> list[dict]:
    done = set(
        ConceptProgress.objects.filter(user=user, completed_at__isnull=False).values_list(
            "concept_id", flat=True
        )
    )
    items = []
    for enrollment in Enrollment.objects.filter(user=user, completed_at__isnull=True).select_related("path"):
        concepts = list(ordered_concepts(enrollment.path).select_related("module"))
        upcoming = next((c for c in concepts if c.id not in done), None)
        if upcoming is None:
            continue
        completed = sum(1 for c in concepts if c.id in done)
        items.append(
            {
                "path": enrollment.path,
                "concept": upcoming,
                "completed": completed,
                "total": len(concepts),
            }
        )
        if len(items) == limit:
            break
    return items


def path_progress(user, path: LearningPath) -> dict:
    concepts = list(ordered_concepts(path).values_list("id", flat=True))
    progress = {
        p.concept_id: p
        for p in ConceptProgress.objects.filter(user=user, concept_id__in=concepts)
    }
    completed = sum(1 for cid in concepts if progress.get(cid) and progress[cid].completed_at)
    mastery = [progress[cid].mastery for cid in concepts if cid in progress]
    return {
        "completed": completed,
        "total": len(concepts),
        "percent": round(100 * completed / len(concepts)) if concepts else 0,
        "mastery": round(sum(mastery) / len(mastery)) if mastery else 0,
        "by_concept": progress,
    }


@transaction.atomic
def enroll(user, path: LearningPath) -> Enrollment:
    enrollment, created = Enrollment.objects.get_or_create(user=user, path=path)
    if not created:
        Enrollment.objects.filter(pk=enrollment.pk).update(last_active_at=timezone.now())
    return enrollment


def _check_path_complete(user, path: LearningPath) -> int:
    """Mark the enrolment complete when every concept is done; returns XP given."""
    from apps.gamification.service import award_xp

    summary = path_progress(user, path)
    if summary["total"] and summary["completed"] == summary["total"]:
        updated = Enrollment.objects.filter(
            user=user, path=path, completed_at__isnull=True
        ).update(completed_at=timezone.now())
        issue_certificate(user, path)
        if updated:
            _, created = award_xp(
                user_id=user.id,
                points=XP_PATH,
                reason=f"Completed the {path.title} path"[:64],
                event_id=f"learn:path:{path.id}",
            )
            return XP_PATH if created else 0
    return 0


# ----- Spaced review (SM-2) --------------------------------------------------------


def schedule(card: ReviewCard, quality: int, *, now=None) -> ReviewCard:
    """Apply one SM-2 step. quality is 0-5; 3 or more counts as recalled."""
    now = now or timezone.now()
    if quality < 3:
        card.repetitions = 0
        card.interval_days = 0
        card.lapses += 1
        card.due_at = now + timedelta(minutes=10)
    else:
        card.repetitions += 1
        if card.repetitions == 1:
            card.interval_days = 1
        elif card.repetitions == 2:
            card.interval_days = 6
        else:
            card.interval_days = max(1, round(card.interval_days * card.ease))
        card.due_at = now + timedelta(days=card.interval_days)
    card.ease = max(1.3, card.ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    card.last_reviewed_at = now
    return card


def _review_card(user, question: QuizQuestion, *, correct: bool) -> ReviewCard:
    card = ReviewCard.objects.filter(user=user, question=question).first()
    if card is None:
        card = ReviewCard(user=user, question=question, due_at=timezone.now())
    schedule(card, 4 if correct else 1)
    card.save()
    return card


def due_reviews(user, limit: int = 20):
    return (
        ReviewCard.objects.filter(user=user, due_at__lte=timezone.now())
        .select_related("question__concept")
        .order_by("due_at")[:limit]
    )


@transaction.atomic
def answer_review(user, card_id, choice: int) -> dict:
    card = (
        ReviewCard.objects.select_for_update()
        .select_related("question__concept")
        .filter(user=user, id=card_id)
        .first()
    )
    if card is None:
        raise LearningError("That review card doesn't exist.")
    question = card.question
    correct = choice == question.answer
    schedule(card, 4 if correct else 1)
    card.save()
    translated = cached_translation(question.concept, getattr(user, "language", "en")) or {}
    explanation = next(
        (q["explanation"] for q in translated.get("questions", []) if q["id"] == str(question.id)),
        question.explanation,
    )

    progress = ConceptProgress.objects.filter(user=user, concept=question.concept).first()
    if progress is not None:
        progress.mastery = round(0.85 * progress.mastery + 0.15 * (100 if correct else 0))
        progress.save(update_fields=["mastery", "last_studied_at"])
    _touch_study_day(user, minutes=1)
    return {
        "correct": correct,
        "answer": question.answer,
        "explanation": explanation,
        "next_due_at": card.due_at,
        "interval_days": card.interval_days,
    }


# ----- Concept checks and challenges -------------------------------------------------


@transaction.atomic
def submit_quiz(user, concept: Concept, answers: list[int]) -> dict:
    from apps.gamification.service import award_xp

    questions = list(concept.questions.order_by("order"))
    if len(answers) != len(questions):
        raise LearningError(f"Answer all {len(questions)} questions.")
    translated = cached_translation(concept, getattr(user, "language", "en")) or {}
    explained = {q["id"]: q["explanation"] for q in translated.get("questions", [])}

    results = []
    correct_count = 0
    for question, choice in zip(questions, answers):
        correct = choice == question.answer
        correct_count += int(correct)
        _review_card(user, question, correct=correct)
        results.append(
            {
                "question": str(question.id),
                "level": question.level,
                "correct": correct,
                "answer": question.answer,
                "explanation": explained.get(str(question.id), question.explanation),
            }
        )
    score = round(100 * correct_count / len(questions)) if questions else 0

    progress, _ = ConceptProgress.objects.select_for_update().get_or_create(
        user=user, concept=concept
    )
    progress.mastery = score if progress.attempts == 0 else round(0.6 * score + 0.4 * progress.mastery)
    progress.attempts += 1
    newly_completed = progress.completed_at is None and score >= PASS_MARK
    if newly_completed:
        progress.completed_at = timezone.now()
    progress.save()
    QuizAttempt.objects.create(user=user, concept=concept, score=correct_count, total=len(questions))

    path = concept.module.path
    enroll(user, path)
    _touch_study_day(user, minutes=concept.minutes if newly_completed else 3)

    xp = 0
    if newly_completed:
        _, created = award_xp(
            user_id=user.id,
            points=XP_CONCEPT,
            reason=f"Passed the check: {concept.title}"[:64],
            event_id=f"learn:concept:{concept.id}",
        )
        xp += XP_CONCEPT if created else 0
        xp += _check_path_complete(user, path)

    return {
        "score": score,
        "correct": correct_count,
        "total": len(questions),
        "passed": score >= PASS_MARK,
        "mastery": progress.mastery,
        "completed": progress.completed_at is not None,
        "xp_awarded": xp,
        "results": results,
    }


@transaction.atomic
def submit_challenge(user, challenge: Challenge, *, url: str, notes: str = "") -> tuple[ChallengeSubmission, int]:
    from apps.gamification.service import award_xp

    existing = ChallengeSubmission.objects.filter(user=user, challenge=challenge).first()
    defaults = {"url": url, "notes": notes.strip()}
    if existing is None or existing.status == ReviewStatus.CHANGES or existing.url != url:
        # A new, reworked or moved project goes (back) to the mentors' queue.
        defaults.update(status=ReviewStatus.SUBMITTED, reviewed_at=None)
    submission, created = ChallengeSubmission.objects.update_or_create(
        user=user, challenge=challenge, defaults=defaults
    )
    enroll(user, challenge.module.path)
    _touch_study_day(user, minutes=10)
    xp = 0
    if created:
        _, awarded = award_xp(
            user_id=user.id,
            points=XP_CHALLENGE,
            reason=f"Challenge: {challenge.title}"[:64],
            event_id=f"learn:challenge:{challenge.id}",
        )
        xp = XP_CHALLENGE if awarded else 0
    return submission, xp


# ----- Learning stats -------------------------------------------------------------


def stats(user) -> dict:
    today = timezone.localdate()
    days = set(
        StudyDay.objects.filter(user=user, day__gte=today - timedelta(days=60)).values_list(
            "day", flat=True
        )
    )
    streak = 0
    cursor = today if today in days else today - timedelta(days=1)
    while cursor in days:
        streak += 1
        cursor -= timedelta(days=1)

    week_start = today - timedelta(days=6)
    week = {
        d.day: d.minutes
        for d in StudyDay.objects.filter(user=user, day__gte=week_start)
    }
    since = timezone.now() - timedelta(days=30)
    totals = QuizAttempt.objects.filter(user=user, created_at__gte=since).aggregate(
        score=Sum("score"), total=Sum("total")
    )
    accuracy = round(100 * totals["score"] / totals["total"]) if totals["total"] else None

    return {
        "streak_days": streak,
        "minutes_this_week": sum(week.values()),
        "days_this_week": sum(1 for m in week.values() if m > 0),
        "concepts_mastered": ConceptProgress.objects.filter(
            user=user, completed_at__isnull=False
        ).count(),
        "concepts_this_week": ConceptProgress.objects.filter(
            user=user, completed_at__date__gte=week_start
        ).count(),
        "reviews_due": ReviewCard.objects.filter(user=user, due_at__lte=timezone.now()).count(),
        "accuracy_30d": accuracy,
        "week": [
            {"day": (week_start + timedelta(days=i)).isoformat(), "minutes": week.get(week_start + timedelta(days=i), 0)}
            for i in range(7)
        ],
    }


# ----- Ask Jo about a lesson ----------------------------------------------------------


def _snippets(concept: Concept) -> list[dict]:
    snippets = [{"label": "Lesson", "text": concept.summary}]
    for i, point in enumerate(concept.key_points, start=1):
        snippets.append({"label": f"Key point {i}", "text": point})
    for question in concept.questions.order_by("order"):
        snippets.append({"label": "Check explanation", "text": question.explanation})
    return snippets


def _words(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-zA-Z0-9]+", text.lower()) if len(w) > 2}


def ask_about_concept(user, concept: Concept, question: str) -> dict:
    """Answer from the lesson only, with its sources; in the learner's language."""
    from apps.accounts.languages import language_name
    from core.ai import complete_text

    snippets = _snippets(concept)
    asked = _words(question)
    if not asked:
        # Asked in another script (हिन्दी, தமிழ்…): word overlap can't rank the
        # excerpts, so Jo gets the whole lesson and answers from all of it.
        top = list(range(len(snippets)))
    else:
        ranked = sorted(
            range(len(snippets)), key=lambda i: len(asked & _words(snippets[i]["text"])), reverse=True
        )
        top = [i for i in ranked[:3] if asked & _words(snippets[i]["text"])] or [0]
    sources = [{"n": n + 1, **snippets[i]} for n, i in enumerate(top)]

    if not asked:
        fallback = f"{concept.summary} [1]"
    elif any(asked & _words(snippets[i]["text"]) for i in top):
        fallback = " ".join(f"{s['text']} [{s['n']}]" for s in sources)
    else:
        fallback = (
            "This lesson doesn't cover that directly. Here's its core idea: "
            f"{concept.summary} [1] Try the linked resources for more."
        )

    numbered = "\n".join(f"[{s['n']}] {s['label']}: {s['text']}" for s in sources)
    language = language_name(getattr(user, "language", "en"))
    response = complete_text(
        system=(
            "You are Jo, Bridgelyn's learning companion. Answer the student's question "
            "using ONLY the numbered lesson excerpts. Cite them like [1]. If the "
            "excerpts don't answer it, say so in one sentence and suggest the lesson's "
            f"resources. Keep it under 120 words. Write in {language}."
        ),
        user=f"Lesson: {concept.title}\n\nExcerpts:\n{numbered}\n\nQuestion: {question[:500]}",
        mock_response=fallback,
        max_tokens=400,
    )
    return {"answer": response.raw_text, "sources": sources, "mocked": response.mocked}


# ----- A lesson in the learner's language --------------------------------------------

TRANSLATION_TTL = 60 * 60 * 24 * 30  # a month; the key changes when the lesson does


def _lesson_source(concept: Concept) -> dict:
    return {
        "title": concept.title,
        "summary": concept.summary,
        "key_points": list(concept.key_points),
        "questions": [
            {"id": str(q.id), "prompt": q.prompt, "options": list(q.options), "explanation": q.explanation}
            for q in concept.questions.order_by("order")
        ],
    }


def _translation_key(concept: Concept, language: str, source: dict) -> str:
    import hashlib
    import json

    digest = hashlib.sha256(json.dumps(source, sort_keys=True).encode()).hexdigest()[:16]
    return f"learn:lesson:{concept.slug}:{language}:{digest}"


def _public_lesson(data: dict, language: str, *, translated: bool) -> dict:
    """What the app may see: everything except the explanations (they give answers away)."""
    return {
        "language": language,
        "translated": translated,
        "title": data["title"],
        "summary": data["summary"],
        "key_points": data["key_points"],
        "questions": [
            {"id": q["id"], "prompt": q["prompt"], "options": q["options"]} for q in data["questions"]
        ],
    }


def cached_translation(concept: Concept, language: str) -> dict | None:
    """A translation made earlier, if the lesson hasn't changed since."""
    from django.core.cache import cache

    if language == "en":
        return None
    return cache.get(_translation_key(concept, language, _lesson_source(concept)))


def translate_lesson(concept: Concept, language: str) -> dict:
    """The lesson, its key points and its check in the learner's language.

    Made by Jo once per lesson and language, then cached. Explanations are
    translated too but kept server-side: they reveal answers, so they are only
    sent with the results of a check. Without an AI key the lesson stays in
    English and `translated` is False.
    """
    from django.core.cache import cache
    from pydantic import BaseModel

    from apps.accounts.languages import language_name
    from core.ai import complete_structured

    source = _lesson_source(concept)
    if language == "en":
        return _public_lesson(source, language, translated=False)
    key = _translation_key(concept, language, source)
    hit = cache.get(key)
    if hit:
        return _public_lesson(hit, language, translated=True)

    class _Question(BaseModel):
        id: str
        prompt: str
        options: list[str]
        explanation: str

    class _Lesson(BaseModel):
        title: str
        summary: str
        key_points: list[str]
        questions: list[_Question]

    import json

    result, response = complete_structured(
        schema=_Lesson,
        system=(
            "You translate short lessons for Indian students. Translate every string "
            f"value of the JSON into {language_name(language)}, in plain, natural words a "
            "first-year student would use. Keep the JSON shape, keys and ids exactly. Keep "
            "code, commands, file names, numbers and the names of tools, languages and "
            "technologies in English. Return only the JSON."
        ),
        user=json.dumps(source, ensure_ascii=False),
        mock_factory=lambda: _Lesson.model_validate(source),
        max_tokens=4000,
    )
    data = result.model_dump()
    same_shape = (
        len(data["key_points"]) == len(source["key_points"])
        and [q["id"] for q in data["questions"]] == [q["id"] for q in source["questions"]]
        and all(
            len(t["options"]) == len(o["options"])
            for t, o in zip(data["questions"], source["questions"])
        )
    )
    if response.mocked or not same_shape:
        return _public_lesson(source, language, translated=False)
    cache.set(key, data, TRANSLATION_TTL)
    return _public_lesson(data, language, translated=True)


# ----- Mentors review students' projects ------------------------------------------

XP_REVIEW = 15


def can_review(user) -> bool:
    """Verified mentors (and admins) review projects."""
    from apps.mentors.models import MentorProfile

    if getattr(user, "role", "") == "super_admin":
        return True
    return getattr(user, "role", "") == "mentor" and MentorProfile.objects.filter(
        user=user, is_verified=True
    ).exists()


def review_queue(reviewer, limit: int = 30):
    """Projects waiting for a mentor, oldest first; never your own."""
    return (
        ChallengeSubmission.objects.filter(status=ReviewStatus.SUBMITTED)
        .exclude(user=reviewer)
        .select_related("user", "challenge__module__path")
        .order_by("updated_at")[:limit]
    )


@transaction.atomic
def review_submission(reviewer, submission_id, *, approve: bool, feedback: str) -> ChallengeSubmission:
    from apps.gamification.service import award_xp
    from apps.notifications.service import create_notification

    submission = (
        ChallengeSubmission.objects.select_for_update()
        .select_related("challenge")
        .filter(id=submission_id)
        .exclude(user=reviewer)
        .first()
    )
    if submission is None:
        raise LearningError("That project isn't in the review queue.")
    if submission.status != ReviewStatus.SUBMITTED:
        raise LearningError("Another mentor has already reviewed this project.")
    feedback = feedback.strip()
    if not approve and len(feedback) < 10:
        raise LearningError("Say what to change, in a sentence or two.")

    submission.status = ReviewStatus.APPROVED if approve else ReviewStatus.CHANGES
    submission.feedback = feedback
    submission.reviewer = reviewer
    submission.reviewed_at = timezone.now()
    submission.save(update_fields=["status", "feedback", "reviewer", "reviewed_at", "updated_at"])

    event = f"learn:review:{submission.id.hex}:{int(submission.reviewed_at.timestamp())}"
    award_xp(
        user_id=reviewer.id,
        points=XP_REVIEW,
        reason=f"Reviewed a project: {submission.challenge.title}"[:64],
        event_id=event,
    )
    create_notification(
        recipient_id=submission.user_id,
        kind="learn.project_reviewed",
        title=(
            f"Your project was approved: {submission.challenge.title}"
            if approve
            else f"A mentor asked for changes: {submission.challenge.title}"
        )[:200],
        body=feedback[:500],
        data={"challenge": submission.challenge.slug, "path": submission.challenge.module.path.slug},
        event_id=event,
    )
    return submission


# ----- Practice lab (ADR-031) ---------------------------------------------------------


def lab_payload(user) -> dict:
    """The exercises, the SQL seed and which exercises this learner has solved."""
    from .content.lab import EXERCISES, SEED_SQL, public_exercise

    slugs = {exercise["slug"] for exercise in EXERCISES}
    concept_titles = dict(
        _concepts_for(user)
        .filter(slug__in=[exercise["concept"] for exercise in EXERCISES])
        .values_list("slug", "title")
    )
    done = LabCompletion.objects.filter(user=user, exercise__in=slugs).values_list("exercise", flat=True)
    return {
        "seed": SEED_SQL,
        "exercises": [public_exercise(exercise, concept_titles) for exercise in EXERCISES],
        "completed": sorted(done),
    }


def _concepts_for(user):
    return Concept.objects.filter(module__path__in=visible_paths(user))


@transaction.atomic
def complete_lab_exercise(user, slug: str) -> int:
    """Record a solved exercise once; returns the XP awarded (0 on repeats)."""
    from apps.gamification.service import award_xp

    from .content.lab import BY_SLUG

    exercise = BY_SLUG.get(slug)
    if exercise is None:
        raise LearningError("That exercise doesn't exist.")
    _, created = LabCompletion.objects.get_or_create(user=user, exercise=slug)
    if not created:
        return 0
    _touch_study_day(user, minutes=5)
    _, awarded = award_xp(
        user_id=user.id,
        points=XP_LAB,
        reason=f"Lab: {exercise['title']}"[:64],
        event_id=f"learn:lab:{slug}",
    )
    return XP_LAB if awarded else 0


# ----- Certificates (ADR-031) -----------------------------------------------------------

CERTIFICATE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no 0/O or 1/I to misread


def _certificate_code() -> str:
    import secrets

    return "".join(secrets.choice(CERTIFICATE_ALPHABET) for _ in range(10))


def issue_certificate(user, path: LearningPath) -> Certificate | None:
    """The learner's certificate for a path, issued once every lesson check is passed.

    Returns None until then. Safe to call repeatedly: a certificate issued before
    the learner added their name picks the name up later.
    """
    from apps.notifications.service import create_notification

    existing = Certificate.objects.filter(user=user, path=path).first()
    name = (getattr(user, "full_name", "") or "").strip()[:150]
    if existing is not None:
        if not existing.holder_name and name:
            existing.holder_name = name
            existing.save(update_fields=["holder_name"])
        return existing

    summary = path_progress(user, path)
    if not summary["total"] or summary["completed"] < summary["total"]:
        return None

    certificate = None
    for _ in range(5):
        try:
            with transaction.atomic():
                certificate = Certificate.objects.create(
                    user=user,
                    path=path,
                    code=_certificate_code(),
                    holder_name=name,
                    path_title=path.title[:200],
                    skills=list(path.skills)[:24],
                )
            break
        except IntegrityError:
            # Another request issued it first, or (very rarely) the code clashed.
            existing = Certificate.objects.filter(user=user, path=path).first()
            if existing is not None:
                return existing
    if certificate is None:
        return None
    create_notification(
        recipient_id=user.id,
        kind="learn.certificate_issued",
        title=f"You earned a certificate: {path.title}"[:200],
        data={"code": certificate.code, "path": path.slug},
        event_id=f"learn:certificate:{path.id}",
    )
    return certificate


def certificate_payload(certificate: Certificate) -> dict:
    """What a certificate shows, to its holder or to anyone verifying it."""
    challenges = Challenge.objects.filter(module__path_id=certificate.path_id)
    approved = ChallengeSubmission.objects.filter(
        user_id=certificate.user_id, challenge__in=challenges, status=ReviewStatus.APPROVED
    ).count()
    return {
        "code": certificate.code,
        "holder_name": certificate.holder_name,
        "path": {
            "slug": certificate.path.slug,
            "title": certificate.path_title,
            "hours": certificate.path.hours,
            "level": certificate.path.level,
        },
        "skills": certificate.skills,
        "projects": {"approved": approved, "total": challenges.count()},
        "issued_at": certificate.issued_at,
    }
