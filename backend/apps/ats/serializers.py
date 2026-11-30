"""ATS API serializers."""
from rest_framework import serializers

from .models import ResumeAnalysis


class ResumeUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    target_role = serializers.CharField(required=False, allow_blank=True, max_length=120)

    def validate_file(self, value):
        # 5 MB cap — typical résumé is ≤ 1 MB.
        max_bytes = 5 * 1024 * 1024
        if value.size > max_bytes:
            raise serializers.ValidationError("Résumé file too large (5 MB max).")
        return value


class ResumeAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeAnalysis
        fields = (
            "id",
            "filename",
            "source_format",
            "target_role",
            "ats_compatibility",
            "quality_score",
            "industry_match",
            "length_score",
            "sections_found",
            "missing_skills",
            "word_count",
            "created_at",
        )
        read_only_fields = fields
