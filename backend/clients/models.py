from django.db import models

# Create your models here.

from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class ClientProfile(models.Model):

    GENDER_CHOICES = [
        ("MALE", "Male"),
        ("FEMALE", "Female"),
        ("OTHER", "Other"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="client_profile",
    )

    name = models.CharField(max_length=100)

    age = models.PositiveIntegerField(
        validators=[
            MinValueValidator(18),
            MaxValueValidator(100),
        ]
    )

    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
    )

    occupation = models.CharField(max_length=100, blank=True)

    hobbies = models.ManyToManyField(
        "Hobby",
        blank=True,
        related_name="profiles",
    )

    favourite_foods = models.ManyToManyField(
        "Food",
        blank=True,
        related_name="profiles",
    )

    preferred_movie_genres = models.ManyToManyField(
        "MovieGenre",
        blank=True,
        related_name="profiles",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name



class Hobby(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Food(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class MovieGenre(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name