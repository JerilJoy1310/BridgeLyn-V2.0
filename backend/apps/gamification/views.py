"""Gamification API: leaderboard + the current user's XP summary."""
from __future__ import annotations

from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import XPAward, XPProfile
from .serializers import LeaderboardEntrySerializer, MyXPSerializer
from .service import rank_for

LEADERBOARD_SIZE = 20
RECENT_AWARDS = 10


class LeaderboardView(APIView):
    """GET /api/gamification/leaderboard/ — top users by total XP."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        profiles = list(
            XPProfile.objects.select_related("user").order_by("-total_xp", "user_id")[
                :LEADERBOARD_SIZE
            ]
        )
        for index, profile in enumerate(profiles, start=1):
            profile.rank = index
        return Response(LeaderboardEntrySerializer(profiles, many=True).data)


class MyXPView(APIView):
    """GET /api/gamification/me/ — the current user's XP, level, rank, recent awards."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        profile = XPProfile.objects.filter(user=request.user).first()
        total_xp = profile.total_xp if profile else 0
        level = profile.level if profile else 1
        recent = XPAward.objects.filter(user=request.user)[:RECENT_AWARDS]
        data = {
            "total_xp": total_xp,
            "level": level,
            "rank": rank_for(request.user.id),
            "recent_awards": recent,
        }
        return Response(MyXPSerializer(data).data)
