"""Jobs board serializers."""
from __future__ import annotations

from rest_framework import serializers

from .models import ApplicationStatus, EmploymentType, Job, JobApplication, WorkMode


class JobSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)
    application_count = serializers.IntegerField(source="applications.count", read_only=True)

    class Meta:
        model = Job
        fields = [
            "id", "company", "company_name", "title", "description", "location",
            "employment_type", "work_mode", "skills", "min_experience_years",
            "is_open", "application_count", "created_at",
        ]
        read_only_fields = ["id", "company", "company_name", "application_count", "created_at"]


class CreateJobSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    location = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    employment_type = serializers.ChoiceField(
        choices=EmploymentType.choices, default=EmploymentType.FULL_TIME
    )
    work_mode = serializers.ChoiceField(choices=WorkMode.choices, default=WorkMode.ONSITE)
    skills = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    min_experience_years = serializers.IntegerField(min_value=0, max_value=40, default=0)


class JobApplicationSerializer(serializers.ModelSerializer):
    applicant_name = serializers.CharField(source="applicant.get_full_name", read_only=True)
    job_title = serializers.CharField(source="job.title", read_only=True)

    class Meta:
        model = JobApplication
        fields = [
            "id", "job", "job_title", "applicant", "applicant_name", "cover_note",
            "status", "ai_score", "ai_summary", "ai_details", "created_at",
        ]
        read_only_fields = fields


class ApplySerializer(serializers.Serializer):
    cover_note = serializers.CharField(
        required=False, allow_blank=True, default="", max_length=4000
    )


class StatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=ApplicationStatus.choices)
