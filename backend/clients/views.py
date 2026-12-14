from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .filters import ClientProfileFilter
from .models import ClientProfile, Food, Hobby, MovieGenre
from .permissions import IsOwner
from .serializers import (
    ClientProfileSerializer,
    FoodSerializer,
    HobbySerializer,
    MatchSuggestionSerializer,
    MovieGenreSerializer,
)


class ClientProfileViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Client Profiles.
    - list: Returns only the authenticated user's own profile.
    - create: Allows the user to create their single profile.
    - retrieve/update/partial_update/destroy: Restricted strictly to the owner.
      Attempting to access, modify, or delete another user's profile returns 403 Forbidden.
    - matches: Returns match suggestions based on shared hobbies, foods, and movie genres.
    """

    serializer_class = ClientProfileSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_class = ClientProfileFilter
    search_fields = [
        "name",
        "occupation",
        "hobbies__name",
        "favourite_foods__name",
        "preferred_movie_genres__name",
    ]
    ordering_fields = ["age", "created_at", "name"]
    ordering = ["-created_at"]

    def get_queryset(self):
        # When evaluating matches, query candidates excluding the requesting user
        if self.action == "matches":
            return (
                ClientProfile.objects.exclude(user=self.request.user)
                .select_related("user")
                .prefetch_related("hobbies", "favourite_foods", "preferred_movie_genres")
                .distinct()
            )

        # For list, retrieve, update, delete: limit to the user's own profile
        return (
            ClientProfile.objects.filter(user=self.request.user)
            .select_related("user")
            .prefetch_related("hobbies", "favourite_foods", "preferred_movie_genres")
            .distinct()
        )

    def get_object(self):
        """
        Look up the requested profile globally by primary key and verify object permissions.
        If another user's profile is requested, IsOwner raises 403 Forbidden.
        """
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        pk = self.kwargs.get(lookup_url_kwarg)
        obj = get_object_or_404(ClientProfile, pk=pk)
        self.check_object_permissions(self.request, obj)
        return obj

    def perform_create(self, serializer):
        """
        Enforce OneToOne constraint: each user may only have one profile.
        """
        if ClientProfile.objects.filter(user=self.request.user).exists():
            from rest_framework.exceptions import ValidationError

            raise ValidationError(
                {"detail": "You already have a profile. Use PUT or PATCH to update it."}
            )
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["get"], url_path="matches")
    def matches(self, request):
        """
        Suggests other client profiles ranked by shared interest compatibility.

        Matching Logic:
        1. Validates that the requesting user already created their own profile.
        2. Retrieves the set of interests (hobbies, favourite foods, movie genres)
           associated with the requesting user.
        3. Excludes the requesting user's profile from the candidate pool.
        4. Applies any active query filters (e.g. ?gender=FEMALE&min_age=20&hobby=Reading).
        5. For each candidate profile:
           - Computes intersection sets for hobbies, foods, and movie genres.
           - Calculates:
             * match_score = count of all shared interests across categories.
             * compatibility_percentage = (shared / total union of interests) * 100.
        6. Ranks candidate profiles in descending order of match_score, followed
           by compatibility_percentage.
        7. Returns serialized profiles enriched with match score and shared details.
        """
        try:
            user_profile = request.user.client_profile
        except ClientProfile.DoesNotExist:
            return Response(
                {"detail": "You must create your profile before requesting match suggestions."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_hobbies = set(user_profile.hobbies.values_list("name", flat=True))
        user_foods = set(user_profile.favourite_foods.values_list("name", flat=True))
        user_genres = set(user_profile.preferred_movie_genres.values_list("name", flat=True))
        user_all_interests = user_hobbies | user_foods | user_genres

        # Filter candidate pool excluding the user's own profile
        candidate_qs = self.filter_queryset(self.get_queryset())

        scored_candidates = []
        for candidate in candidate_qs:
            cand_hobbies = set(candidate.hobbies.values_list("name", flat=True))
            cand_foods = set(candidate.favourite_foods.values_list("name", flat=True))
            cand_genres = set(candidate.preferred_movie_genres.values_list("name", flat=True))
            cand_all_interests = cand_hobbies | cand_foods | cand_genres

            shared_h = sorted(list(user_hobbies & cand_hobbies))
            shared_f = sorted(list(user_foods & cand_foods))
            shared_g = sorted(list(user_genres & cand_genres))

            score = len(shared_h) + len(shared_f) + len(shared_g)
            union_interests = user_all_interests | cand_all_interests
            compat_pct = (
                round((score / len(union_interests)) * 100, 1)
                if union_interests
                else 0.0
            )

            candidate.match_score = score
            candidate.compatibility_percentage = compat_pct
            candidate.shared_interests = {
                "shared_hobbies": shared_h,
                "shared_favourite_foods": shared_f,
                "shared_preferred_movie_genres": shared_g,
                "total_shared_count": score,
            }
            scored_candidates.append(candidate)

        # Sort candidate profiles by highest match_score, then highest compatibility_percentage
        scored_candidates.sort(
            key=lambda c: (c.match_score, c.compatibility_percentage),
            reverse=True,
        )

        page = self.paginate_queryset(scored_candidates)
        if page is not None:
            serializer = MatchSuggestionSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = MatchSuggestionSerializer(scored_candidates, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class HobbyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Hobby.objects.all().order_by("name")
    serializer_class = HobbySerializer
    permission_classes = [permissions.IsAuthenticated]


class FoodViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Food.objects.all().order_by("name")
    serializer_class = FoodSerializer
    permission_classes = [permissions.IsAuthenticated]


class MovieGenreViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MovieGenre.objects.all().order_by("name")
    serializer_class = MovieGenreSerializer
    permission_classes = [permissions.IsAuthenticated]
