from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password as django_validate_password
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(
        source="first_name",
        trim_whitespace=True,
        min_length=2,
        max_length=50,
        error_messages={
            "blank": "Name must be between 2 and 50 characters.",
            "min_length": "Name must be between 2 and 50 characters.",
            "max_length": "Name must be between 2 and 50 characters.",
        },
    )

    password = serializers.CharField(
        write_only=True,
    )

    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
            "password",
            "confirm_password",
        ]

    def validate_name(self, value):
        trimmed = value.strip()
        if len(trimmed) < 2 or len(trimmed) > 50:
            raise serializers.ValidationError(
                "Name must be between 2 and 50 characters."
            )
        return trimmed

    def validate_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError(
                "Password must be at least 8 characters long."
            )
        django_validate_password(value)
        return value

    def validate_email(self, value):
        value = User.objects.normalize_email(value).strip()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate(self, attrs):
        if attrs.get("password") != attrs.get("confirm_password"):
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")

        return User.objects.create_user(**validated_data)