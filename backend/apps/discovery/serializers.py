from __future__ import annotations

from rest_framework import serializers

from apps.learning import service as learning
from apps.students.models import StudentProfile

from .models import ProfileView
from .service import approved_badges

# Proven skills shown on a card, strongest first.
PROOF_SHOWN = 6


class CandidateSerializer(serializers.ModelSerializer):
    """A student profile as a talent-search result / public candidate card.

    ``proof``: skills the student has shown beyond listing them, strongest first.
    ``match``: for each skill searched for, how the student shows it.
    """

    full_name = serializers.CharField(source="user.get_full_name", read_only=True)
    user_id = serializers.UUIDField(source="user.id", read_only=True)
    badges = serializers.SerializerMethodField()
    proof = serializers.SerializerMethodField()
    match = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = [
            "user_id", "full_name", "institution", "education_level", "graduation_year",
            "skills", "target_roles", "target_domains", "xp", "reputation_score", "badges",
            "proof", "match",
        ]

    def get_badges(self, obj) -> list[str]:
        badges = self.context.get("badges")
        if badges is not None and obj.user_id in badges:
            return badges[obj.user_id]
        return approved_badges(obj.user_id)

    def _proofs(self, obj) -> dict:
        cache = self.context.setdefault("proofs", {})
        if obj.user_id not in cache:
            cache.update(learning.skill_proofs([obj.user_id]))
        return cache[obj.user_id]

    def get_proof(self, obj) -> list[dict]:
        shown = sorted(self._proofs(obj).values(), key=lambda p: (-p.weight, p.skill.lower()))
        return [proof.as_dict() for proof in shown[:PROOF_SHOWN]]

    def get_match(self, obj) -> list[dict]:
        proofs = self._proofs(obj)
        listed = {learning.normalise_skill(s) for s in obj.skills or [] if isinstance(s, str)}
        match = []
        for skill in self.context.get("skills", []):
            key = learning.normalise_skill(skill)
            proof = proofs.get(key)
            if proof is not None:
                match.append({**proof.as_dict(), "skill": skill})
            else:
                level = "listed" if key in listed else "none"
                match.append({"skill": skill, "level": level, "title": ""})
        return match


class ProfileViewerSerializer(serializers.ModelSerializer):
    viewer_name = serializers.CharField(source="viewer.get_full_name", read_only=True)
    viewer_role = serializers.CharField(source="viewer.role", read_only=True)

    class Meta:
        model = ProfileView
        fields = ["viewer_name", "viewer_role", "viewed_on", "created_at"]
        read_only_fields = fields
