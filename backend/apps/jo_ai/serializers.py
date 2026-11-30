"""DRF serializers for Jo endpoints."""
from __future__ import annotations

from rest_framework import serializers

from .models import CareerRoadmap, SkillGapReport


class CareerRoadmapRequestSerializer(serializers.Serializer):
    target_role = serializers.CharField(max_length=120)
    current_skills = serializers.ListField(
        child=serializers.CharField(max_length=60), default=list
    )
    goals = serializers.CharField(required=False, allow_blank=True, max_length=500)
    experience_summary = serializers.CharField(
        required=False, allow_blank=True, max_length=1500
    )


class CareerRoadmapResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = CareerRoadmap
        fields = ("id", "target_role", "payload", "model_used", "mocked", "created_at")
        read_only_fields = fields


class SkillGapRequestSerializer(serializers.Serializer):
    target_role = serializers.CharField(max_length=120)
    current_skills = serializers.ListField(
        child=serializers.CharField(max_length=60), default=list
    )
    jd_excerpt = serializers.CharField(required=False, allow_blank=True, max_length=4000)


class SkillGapResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillGapReport
        fields = (
            "id",
            "target_role",
            "overall_readiness",
            "payload",
            "model_used",
            "mocked",
            "created_at",
        )
        read_only_fields = fields


class ResumeAdviceRequestSerializer(serializers.Serializer):
    resume_text = serializers.CharField(max_length=20_000)
    target_role = serializers.CharField(required=False, allow_blank=True, max_length=120)
