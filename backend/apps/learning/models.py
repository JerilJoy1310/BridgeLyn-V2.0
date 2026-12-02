"""Learn (ADR-029): open-licence paths, three-level checks and spaced review.

A path holds modules; a module holds concepts (short lessons) and one hands-on
challenge. Each concept has three questions, one per level (recall, understand,
apply). Answers feed the learner's mastery, their spaced-review cards and their
evidence-weighted readiness for the roles they want.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class Level(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    ADVANCED = "advanced", "Advanced"


class Audience(models.TextChoices):
    STUDENT = "student", "Students"
    MENTOR = "mentor", "Mentors"


class ReviewStatus(models.TextChoices):
    SUBMITTED = "submitted", "Waiting for a mentor"
    APPROVED = "approved", "Approved by a mentor"
    CHANGES = "changes", "Changes requested"


class QuestionLevel(models.TextChoices):
    RECALL = "recall", "Recall"
    UNDERSTAND = "understand", "Understand"
    APPLY = "apply", "Apply"


class LearningPath(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=120)
    summary = models.TextField()
    # The role this path prepares for, e.g. "Backend Engineer".
    track = models.CharField(max_length=80, db_index=True)
    # Lower-case words that match a learner's target roles to this path.
    role_keywords = models.JSONField(default=list, blank=True)
    level = models.CharField(max_length=16, choices=Level.choices, default=Level.BEGINNER)
    # Who the path is for: students (and everyone), or mentors (how to mentor).
    audience = models.CharField(max_length=12, choices=Audience.choices, default=Audience.STUDENT, db_index=True)
    # Jobs, skills employers ask for, salary bands with sources (ADR-030).
    careers = models.JSONField(default=dict, blank=True)
    # Free hands-on labs: [{title, url, provider, kind, note}].
    labs = models.JSONField(default=list, blank=True)
    # Which illustration the app draws for this path.
    art = models.CharField(max_length=24, blank=True, default="")
    skills = models.JSONField(default=list, blank=True)
    hours = models.PositiveSmallIntegerField(default=10)
    order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "learning_path"
        ordering = ("order", "title")

    def __str__(self) -> str:
        return self.title


class PathModule(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    path = models.ForeignKey(LearningPath, on_delete=models.CASCADE, related_name="modules")
    order = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=120)
    summary = models.TextField(blank=True, default="")

    class Meta:
        db_table = "learning_module"
        ordering = ("path", "order")
        constraints = [
            models.UniqueConstraint(fields=["path", "order"], name="unique_module_order")
        ]

    def __str__(self) -> str:
        return f"{self.path.title} / {self.title}"


class Concept(models.Model):
    """One short lesson: an explanation, key points and open-licence resources."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    module = models.ForeignKey(PathModule, on_delete=models.CASCADE, related_name="concepts")
    slug = models.SlugField(max_length=80, unique=True)
    order = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=140)
    summary = models.TextField()
    key_points = models.JSONField(default=list, blank=True)
    # [{title, url, provider, licence, kind, minutes}]
    resources = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    minutes = models.PositiveSmallIntegerField(default=15)

    class Meta:
        db_table = "learning_concept"
        ordering = ("module", "order")

    def __str__(self) -> str:
        return self.title


class QuizQuestion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="questions")
    order = models.PositiveSmallIntegerField()
    level = models.CharField(max_length=12, choices=QuestionLevel.choices)
    prompt = models.TextField()
    options = models.JSONField(default=list)
    answer = models.PositiveSmallIntegerField()
    explanation = models.TextField(blank=True, default="")

    class Meta:
        db_table = "learning_question"
        ordering = ("concept", "order")
        constraints = [
            models.UniqueConstraint(fields=["concept", "order"], name="unique_question_order")
        ]

    def __str__(self) -> str:
        return f"{self.concept.slug} Q{self.order}"


class Challenge(models.Model):
    """A hands-on task that closes a module. Submitting a link is evidence."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    module = models.OneToOneField(PathModule, on_delete=models.CASCADE, related_name="challenge")
    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=140)
    brief = models.TextField()
    checklist = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    minutes = models.PositiveSmallIntegerField(default=60)

    class Meta:
        db_table = "learning_challenge"

    def __str__(self) -> str:
        return self.title


class Enrollment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="learning_enrollments"
    )
    path = models.ForeignKey(LearningPath, on_delete=models.CASCADE, related_name="enrollments")
    created_at = models.DateTimeField(auto_now_add=True)
    last_active_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "learning_enrollment"
        ordering = ("-last_active_at",)
        constraints = [
            models.UniqueConstraint(fields=["user", "path"], name="unique_enrollment")
        ]


class ConceptProgress(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="concept_progress"
    )
    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="progress")
    mastery = models.PositiveSmallIntegerField(default=0)  # 0-100
    attempts = models.PositiveSmallIntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)
    last_studied_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "learning_concept_progress"
        constraints = [
            models.UniqueConstraint(fields=["user", "concept"], name="unique_concept_progress")
        ]


class QuizAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="quiz_attempts"
    )
    concept = models.ForeignKey(Concept, on_delete=models.CASCADE, related_name="attempts")
    score = models.PositiveSmallIntegerField()
    total = models.PositiveSmallIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "learning_quiz_attempt"
        ordering = ("-created_at",)


class ReviewCard(models.Model):
    """Spaced-repetition state for one question (SM-2)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="review_cards"
    )
    question = models.ForeignKey(QuizQuestion, on_delete=models.CASCADE, related_name="cards")
    ease = models.FloatField(default=2.5)
    interval_days = models.PositiveSmallIntegerField(default=0)
    repetitions = models.PositiveSmallIntegerField(default=0)
    lapses = models.PositiveSmallIntegerField(default=0)
    due_at = models.DateTimeField(db_index=True)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "learning_review_card"
        ordering = ("due_at",)
        constraints = [
            models.UniqueConstraint(fields=["user", "question"], name="unique_review_card")
        ]


class ChallengeSubmission(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="challenge_submissions"
    )
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name="submissions")
    url = models.URLField(max_length=500)
    notes = models.TextField(blank=True, default="")
    # A verified mentor's review: approval makes the project's skills "assessed".
    status = models.CharField(
        max_length=12, choices=ReviewStatus.choices, default=ReviewStatus.SUBMITTED, db_index=True
    )
    feedback = models.TextField(blank=True, default="")
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_challenge_submissions",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "learning_challenge_submission"
        constraints = [
            models.UniqueConstraint(fields=["user", "challenge"], name="unique_submission")
        ]


class StudyDay(models.Model):
    """One row per learner per day they studied: streaks and weekly minutes."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="study_days"
    )
    day = models.DateField()
    minutes = models.PositiveIntegerField(default=0)
    actions = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "learning_study_day"
        ordering = ("-day",)
        constraints = [models.UniqueConstraint(fields=["user", "day"], name="unique_study_day")]


class LabCompletion(models.Model):
    """A practice-lab exercise the learner solved (ADR-031). Practice, not proof:
    checks run in the browser, so completions never count as skill evidence."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lab_completions"
    )
    exercise = models.CharField(max_length=64)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "learning_lab_completion"
        constraints = [
            models.UniqueConstraint(fields=["user", "exercise"], name="unique_lab_completion")
        ]


class Certificate(models.Model):
    """Issued once a learner passes every lesson check in a path (ADR-031).

    Anyone with the code can verify it; the page shows the holder's name, the
    path and its skills, and how many of its projects a mentor has approved.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="learning_certificates"
    )
    path = models.ForeignKey(LearningPath, on_delete=models.CASCADE, related_name="certificates")
    code = models.CharField(max_length=16, unique=True)
    # Snapshots, so the certificate reads as it was issued.
    holder_name = models.CharField(max_length=150, blank=True, default="")
    path_title = models.CharField(max_length=200)
    skills = models.JSONField(default=list, blank=True)
    issued_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "learning_certificate"
        ordering = ("-issued_at",)
        constraints = [
            models.UniqueConstraint(fields=["user", "path"], name="unique_certificate")
        ]
