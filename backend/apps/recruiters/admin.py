from django.contrib import admin

from .models import Company, RecruiterProfile


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ("name", "domain", "plan", "domain_verified", "created_at")
    list_filter = ("plan", "domain_verified")
    search_fields = ("name", "domain")


@admin.register(RecruiterProfile)
class RecruiterProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "company", "title", "created_at")
    search_fields = ("user__email", "company__name")
    list_select_related = ("user", "company")
