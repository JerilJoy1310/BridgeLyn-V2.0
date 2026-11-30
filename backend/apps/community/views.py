"""Community links API: public directory + Super Admin management."""
from __future__ import annotations

from rest_framework import generics

from apps.accounts.permissions import IsSuperAdmin

from .models import CommunityLink
from .serializers import CommunityLinkSerializer


class LinkListView(generics.ListAPIView):
    """GET /api/community/links/?category= — active links (any authenticated user)."""

    serializer_class = CommunityLinkSerializer

    def get_queryset(self):
        qs = CommunityLink.objects.filter(is_active=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs


class LinkAdminView(generics.ListCreateAPIView):
    """GET/POST /api/community/admin/links/ — manage links (Super Admin)."""

    serializer_class = CommunityLinkSerializer
    permission_classes = (IsSuperAdmin,)
    queryset = CommunityLink.objects.all()


class LinkAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/community/admin/links/<id>/ (Super Admin)."""

    serializer_class = CommunityLinkSerializer
    permission_classes = (IsSuperAdmin,)
    lookup_field = "id"
    queryset = CommunityLink.objects.all()
