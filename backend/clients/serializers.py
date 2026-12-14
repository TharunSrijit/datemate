from rest_framework import serializers
from .models import ClientProfile, Food, Hobby, MovieGenre


class HobbySerializer(serializers.ModelSerializer):
    class Meta:
        model = Hobby
        fields = ["id", "name"]


class FoodSerializer(serializers.ModelSerializer):
    class Meta:
        model = Food
        fields = ["id", "name"]


class MovieGenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = MovieGenre
        fields = ["id", "name"]


class ClientProfileSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)

    name = serializers.CharField(
        trim_whitespace=True,
        min_length=2,
        max_length=50,
        error_messages={
            "blank": "Name must be between 2 and 50 characters.",
            "min_length": "Name must be between 2 and 50 characters.",
            "max_length": "Name must be between 2 and 50 characters.",
        },
    )

    age = serializers.IntegerField(
        min_value=18,
        max_value=100,
        error_messages={
            "min_value": "Age must be between 18 and 100.",
            "max_value": "Age must be between 18 and 100.",
            "invalid": "Age must be a valid number between 18 and 100.",
        },
    )

    gender = serializers.ChoiceField(
        choices=ClientProfile.GENDER_CHOICES,
        error_messages={
            "invalid_choice": "Invalid gender choice. Valid options are: MALE, FEMALE, OTHER.",
        },
    )

    occupation = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=100,
        trim_whitespace=True,
        error_messages={
            "max_length": "Occupation cannot exceed 100 characters.",
        },
    )

    # Allow write with IDs, strings, or object representations
    hobbies = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        write_only=True,
    )
    favourite_foods = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        write_only=True,
    )
    preferred_movie_genres = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        write_only=True,
    )

    class Meta:
        model = ClientProfile
        fields = [
            "id",
            "user",
            "user_email",
            "name",
            "age",
            "gender",
            "occupation",
            "hobbies",
            "favourite_foods",
            "preferred_movie_genres",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at"]

    def validate_name(self, value):
        trimmed = value.strip()
        if len(trimmed) < 2 or len(trimmed) > 50:
            raise serializers.ValidationError(
                "Name must be between 2 and 50 characters."
            )
        return trimmed

    def validate_age(self, value):
        if value < 18 or value > 100:
            raise serializers.ValidationError("Age must be between 18 and 100.")
        return value

    def validate_gender(self, value):
        normalized = value.strip().upper()
        valid_genders = [choice[0] for choice in ClientProfile.GENDER_CHOICES]
        if normalized not in valid_genders:
            raise serializers.ValidationError(
                f"Invalid gender choice. Valid options are: {', '.join(valid_genders)}"
            )
        return normalized

    def validate_occupation(self, value):
        if value is None:
            return ""
        trimmed = value.strip()
        if len(trimmed) > 100:
            raise serializers.ValidationError("Occupation cannot exceed 100 characters.")
        return trimmed

    def _validate_and_resolve_m2m(self, field_name, model_class, raw_items):
        if raw_items is None:
            return []

        if not isinstance(raw_items, (list, tuple)):
            raise serializers.ValidationError("Must be provided as a list.")

        resolved = []
        seen_ids = set()

        for item in raw_items:
            obj = None
            if isinstance(item, int):
                obj = model_class.objects.filter(pk=item).first()
                if not obj:
                    raise serializers.ValidationError(
                        f"Unknown {model_class.__name__} ID: {item}. Please choose an existing option."
                    )
            elif isinstance(item, str):
                item_str = item.strip()
                if not item_str:
                    continue
                if item_str.isdigit():
                    obj = model_class.objects.filter(pk=int(item_str)).first()
                if not obj:
                    obj = model_class.objects.filter(name__iexact=item_str).first()
                if not obj:
                    raise serializers.ValidationError(
                        f"Unknown {model_class.__name__}: '{item_str}'. Please choose an existing option."
                    )
            elif isinstance(item, dict):
                pk = item.get("id")
                name = item.get("name")
                if pk is not None:
                    obj = model_class.objects.filter(pk=pk).first()
                    if not obj:
                        raise serializers.ValidationError(
                            f"Unknown {model_class.__name__} ID: {pk}. Please choose an existing option."
                        )
                elif name:
                    name_str = str(name).strip()
                    obj = model_class.objects.filter(name__iexact=name_str).first()
                    if not obj:
                        raise serializers.ValidationError(
                            f"Unknown {model_class.__name__}: '{name_str}'. Please choose an existing option."
                        )
                else:
                    raise serializers.ValidationError("Invalid item in list.")
            else:
                raise serializers.ValidationError("Invalid item type.")

            if obj:
                if obj.id in seen_ids:
                    raise serializers.ValidationError(
                        f"Duplicate selection: '{obj.name}'."
                    )
                seen_ids.add(obj.id)
                resolved.append(obj)

        return resolved

    def validate_hobbies(self, value):
        return self._validate_and_resolve_m2m("hobbies", Hobby, value)

    def validate_favourite_foods(self, value):
        return self._validate_and_resolve_m2m("favourite_foods", Food, value)

    def validate_preferred_movie_genres(self, value):
        return self._validate_and_resolve_m2m(
            "preferred_movie_genres", MovieGenre, value
        )

    def create(self, validated_data):
        hobbies_objs = validated_data.pop("hobbies", None)
        foods_objs = validated_data.pop("favourite_foods", None)
        genres_objs = validated_data.pop("preferred_movie_genres", None)

        profile = ClientProfile.objects.create(**validated_data)

        if hobbies_objs is not None:
            profile.hobbies.set(hobbies_objs)
        if foods_objs is not None:
            profile.favourite_foods.set(foods_objs)
        if genres_objs is not None:
            profile.preferred_movie_genres.set(genres_objs)

        return profile

    def update(self, instance, validated_data):
        hobbies_objs = validated_data.pop("hobbies", None)
        foods_objs = validated_data.pop("favourite_foods", None)
        genres_objs = validated_data.pop("preferred_movie_genres", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if hobbies_objs is not None:
            instance.hobbies.set(hobbies_objs)
        if foods_objs is not None:
            instance.favourite_foods.set(foods_objs)
        if genres_objs is not None:
            instance.preferred_movie_genres.set(genres_objs)

        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation["hobbies"] = HobbySerializer(
            instance.hobbies.all(), many=True
        ).data
        representation["favourite_foods"] = FoodSerializer(
            instance.favourite_foods.all(), many=True
        ).data
        representation["preferred_movie_genres"] = MovieGenreSerializer(
            instance.preferred_movie_genres.all(), many=True
        ).data
        return representation


class MatchSuggestionSerializer(ClientProfileSerializer):
    match_score = serializers.IntegerField(read_only=True)
    compatibility_percentage = serializers.FloatField(read_only=True)
    shared_interests = serializers.DictField(read_only=True)

    class Meta(ClientProfileSerializer.Meta):
        fields = ClientProfileSerializer.Meta.fields + [
            "match_score",
            "compatibility_percentage",
            "shared_interests",
        ]
