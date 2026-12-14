import django_filters
from django import forms
from django.db.models import Q
from .models import ClientProfile


class ClientProfileFilterForm(forms.Form):
    def clean(self):
        cleaned_data = super().clean()
        min_age = cleaned_data.get("min_age")
        max_age = cleaned_data.get("max_age")
        if min_age is not None and max_age is not None and min_age > max_age:
            raise forms.ValidationError(
                "Minimum age cannot be greater than maximum age."
            )
        return cleaned_data


class ClientProfileFilter(django_filters.FilterSet):
    """
    FilterSet for ClientProfile supporting filtering by:
    - Age (exact, min_age, max_age)
    - Gender (MALE, FEMALE, OTHER)
    - Occupation (case-insensitive substring)
    - Hobbies (name matching, comma-separated support)
    - Favourite foods (name matching, comma-separated support)
    - Preferred movie genres (name matching, comma-separated support)
    """

    # Age filters with validation
    age = django_filters.NumberFilter(
        field_name="age",
        min_value=18,
        max_value=100,
        help_text="Exact age between 18 and 100.",
    )
    min_age = django_filters.NumberFilter(
        field_name="age",
        lookup_expr="gte",
        min_value=18,
        max_value=100,
        help_text="Minimum age (>= 18).",
    )
    max_age = django_filters.NumberFilter(
        field_name="age",
        lookup_expr="lte",
        min_value=18,
        max_value=100,
        help_text="Maximum age (<= 100).",
    )

    # Gender filter
    gender = django_filters.ChoiceFilter(
        field_name="gender",
        choices=ClientProfile.GENDER_CHOICES,
        help_text="Filter by gender (MALE, FEMALE, OTHER).",
    )

    # Occupation filter
    occupation = django_filters.CharFilter(
        field_name="occupation",
        lookup_expr="icontains",
        help_text="Filter by occupation (case-insensitive substring).",
    )

    # Interest filters supporting single value or comma-separated names
    hobby = django_filters.CharFilter(
        method="filter_hobbies",
        help_text="Filter by hobby name (case-insensitive, can be comma-separated).",
    )
    hobbies = django_filters.CharFilter(
        method="filter_hobbies",
        help_text="Alias for hobby.",
    )

    food = django_filters.CharFilter(
        method="filter_foods",
        help_text="Filter by favourite food name (case-insensitive, can be comma-separated).",
    )
    favourite_foods = django_filters.CharFilter(
        method="filter_foods",
        help_text="Alias for food.",
    )

    genre = django_filters.CharFilter(
        method="filter_genres",
        help_text="Filter by preferred movie genre (case-insensitive, can be comma-separated).",
    )
    preferred_movie_genres = django_filters.CharFilter(
        method="filter_genres",
        help_text="Alias for genre.",
    )

    class Meta:
        model = ClientProfile
        form = ClientProfileFilterForm
        fields = [
            "age",
            "min_age",
            "max_age",
            "gender",
            "occupation",
            "hobby",
            "hobbies",
            "food",
            "favourite_foods",
            "genre",
            "preferred_movie_genres",
        ]

    def filter_hobbies(self, queryset, name, value):
        if not value:
            return queryset
        items = [item.strip() for item in value.split(",") if item.strip()]
        if not items:
            return queryset
        q = Q()
        for item in items:
            q |= Q(hobbies__name__icontains=item)
        return queryset.filter(q).distinct()

    def filter_foods(self, queryset, name, value):
        if not value:
            return queryset
        items = [item.strip() for item in value.split(",") if item.strip()]
        if not items:
            return queryset
        q = Q()
        for item in items:
            q |= Q(favourite_foods__name__icontains=item)
        return queryset.filter(q).distinct()

    def filter_genres(self, queryset, name, value):
        if not value:
            return queryset
        items = [item.strip() for item in value.split(",") if item.strip()]
        if not items:
            return queryset
        q = Q()
        for item in items:
            q |= Q(preferred_movie_genres__name__icontains=item)
        return queryset.filter(q).distinct()
