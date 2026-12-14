from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ClientProfile, Food, Hobby, MovieGenre

User = get_user_model()


class ClientProfileAPITests(APITestCase):
    def setUp(self):
        # Create common existing choices
        self.hobby_reading, _ = Hobby.objects.get_or_create(name="Reading")
        self.hobby_hiking, _ = Hobby.objects.get_or_create(name="Hiking")
        self.hobby_gaming, _ = Hobby.objects.get_or_create(name="Gaming")

        self.food_sushi, _ = Food.objects.get_or_create(name="Sushi")
        self.food_pasta, _ = Food.objects.get_or_create(name="Pasta")
        self.food_burgers, _ = Food.objects.get_or_create(name="Burgers")

        self.genre_scifi, _ = MovieGenre.objects.get_or_create(name="Sci-Fi")
        self.genre_drama, _ = MovieGenre.objects.get_or_create(name="Drama")
        self.genre_action, _ = MovieGenre.objects.get_or_create(name="Action")

        # Create user 1
        self.user1 = User.objects.create_user(
            email="alice@example.com",
            password="StrongPassword123!",
            first_name="Alice",
        )
        # Create user 2
        self.user2 = User.objects.create_user(
            email="bob@example.com",
            password="StrongPassword123!",
            first_name="Bob",
        )
        # Create user 3
        self.user3 = User.objects.create_user(
            email="charlie@example.com",
            password="StrongPassword123!",
            first_name="Charlie",
        )

        # Authenticate as user 1 by default
        self.client.force_authenticate(user=self.user1)

    def test_create_profile_success(self):
        payload = {
            "name": "   Alice Wonderland   ",
            "age": 24,
            "gender": "FEMALE",
            "occupation": "Data Scientist",
            "hobbies": ["Reading", "Hiking"],
            "favourite_foods": ["Sushi", "Pasta"],
            "preferred_movie_genres": ["Sci-Fi", "Drama"],
        }
        response = self.client.post("/api/clients/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        # Trimmed name
        self.assertEqual(response.data["name"], "Alice Wonderland")
        self.assertEqual(response.data["age"], 24)
        self.assertEqual(response.data["gender"], "FEMALE")
        self.assertEqual(len(response.data["hobbies"]), 2)

    def test_prevent_duplicate_profile_creation(self):
        payload = {
            "name": "Alice Wonderland",
            "age": 24,
            "gender": "FEMALE",
            "occupation": "Data Scientist",
        }
        resp1 = self.client.post("/api/clients/", payload, format="json")
        self.assertEqual(resp1.status_code, status.HTTP_201_CREATED)

        # Second attempt must be rejected
        resp2 = self.client.post("/api/clients/", payload, format="json")
        self.assertEqual(resp2.status_code, status.HTTP_400_BAD_REQUEST)

    def test_profile_name_validation(self):
        # Too short (< 2)
        resp_short = self.client.post(
            "/api/clients/",
            {"name": "A", "age": 25, "gender": "FEMALE"},
            format="json",
        )
        self.assertEqual(resp_short.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp_short.data)

        # Too long (> 50)
        resp_long = self.client.post(
            "/api/clients/",
            {"name": "A" * 51, "age": 25, "gender": "FEMALE"},
            format="json",
        )
        self.assertEqual(resp_long.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp_long.data)

    def test_profile_age_validation(self):
        # Age < 18
        resp_underage = self.client.post(
            "/api/clients/",
            {"name": "Alice", "age": 17, "gender": "FEMALE"},
            format="json",
        )
        self.assertEqual(resp_underage.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("age", resp_underage.data)

        # Age > 100
        resp_overage = self.client.post(
            "/api/clients/",
            {"name": "Alice", "age": 101, "gender": "FEMALE"},
            format="json",
        )
        self.assertEqual(resp_overage.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("age", resp_overage.data)

    def test_profile_gender_validation(self):
        resp_invalid_gender = self.client.post(
            "/api/clients/",
            {"name": "Alice", "age": 25, "gender": "INVALID"},
            format="json",
        )
        self.assertEqual(resp_invalid_gender.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("gender", resp_invalid_gender.data)

    def test_profile_occupation_max_length(self):
        resp_long_occ = self.client.post(
            "/api/clients/",
            {"name": "Alice", "age": 25, "gender": "FEMALE", "occupation": "O" * 101},
            format="json",
        )
        self.assertEqual(resp_long_occ.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("occupation", resp_long_occ.data)

    def test_unknown_m2m_choice_rejected(self):
        payload = {
            "name": "Alice",
            "age": 25,
            "gender": "FEMALE",
            "hobbies": ["Skydiving"],  # Unknown hobby
        }
        resp = self.client.post("/api/clients/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("hobbies", resp.data)

    def test_duplicate_m2m_choice_rejected(self):
        payload = {
            "name": "Alice",
            "age": 25,
            "gender": "FEMALE",
            "hobbies": ["Reading", "reading"],  # Duplicate hobby
        }
        resp = self.client.post("/api/clients/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("hobbies", resp.data)

    def test_list_profiles_returns_only_own_profile(self):
        # Create profile for user 1
        profile1 = ClientProfile.objects.create(
            user=self.user1,
            name="Alice",
            age=24,
            gender="FEMALE",
        )
        # Create profile for user 2
        ClientProfile.objects.create(
            user=self.user2,
            name="Bob",
            age=28,
            gender="MALE",
        )

        response = self.client.get("/api/clients/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = (
            response.data
            if isinstance(response.data, list)
            else response.data.get("results", [])
        )
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], profile1.id)

    def test_ownership_enforcement_view_other_profile(self):
        profile2 = ClientProfile.objects.create(
            user=self.user2,
            name="Bob",
            age=28,
            gender="MALE",
        )

        response = self.client.get(f"/api/clients/{profile2.id}/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_ownership_enforcement_modify_other_profile(self):
        profile2 = ClientProfile.objects.create(
            user=self.user2,
            name="Bob",
            age=28,
            gender="MALE",
        )

        response = self.client.patch(
            f"/api/clients/{profile2.id}/",
            {"name": "Hacked Bob"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        del_response = self.client.delete(f"/api/clients/{profile2.id}/")
        self.assertEqual(del_response.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_update_and_partial_update(self):
        profile1 = ClientProfile.objects.create(
            user=self.user1,
            name="Alice",
            age=24,
            gender="FEMALE",
            occupation="Intern",
        )

        # Partial update allows omitting required fields
        patch_resp = self.client.patch(
            f"/api/clients/{profile1.id}/",
            {"occupation": "Senior Engineer"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data["occupation"], "Senior Engineer")

    def test_matching_suggestions_ranking(self):
        alice_profile = ClientProfile.objects.create(
            user=self.user1,
            name="Alice",
            age=24,
            gender="FEMALE",
        )
        alice_profile.hobbies.add(self.hobby_reading, self.hobby_hiking)
        alice_profile.favourite_foods.add(self.food_sushi)
        alice_profile.preferred_movie_genres.add(self.genre_scifi)

        bob_profile = ClientProfile.objects.create(
            user=self.user2,
            name="Bob",
            age=26,
            gender="MALE",
        )
        bob_profile.hobbies.add(self.hobby_reading, self.hobby_hiking)
        bob_profile.favourite_foods.add(self.food_sushi)
        bob_profile.preferred_movie_genres.add(self.genre_scifi)

        charlie_profile = ClientProfile.objects.create(
            user=self.user3,
            name="Charlie",
            age=30,
            gender="MALE",
        )
        charlie_profile.hobbies.add(self.hobby_gaming)

        response = self.client.get("/api/clients/matches/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = (
            response.data
            if isinstance(response.data, list)
            else response.data.get("results", [])
        )

        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]["id"], bob_profile.id)
        self.assertEqual(results[0]["match_score"], 4)
        self.assertEqual(results[0]["compatibility_percentage"], 100.0)

        self.assertEqual(results[1]["id"], charlie_profile.id)
        self.assertEqual(results[1]["match_score"], 0)

    def test_matching_with_filters(self):
        ClientProfile.objects.create(
            user=self.user1,
            name="Alice",
            age=24,
            gender="FEMALE",
        )
        ClientProfile.objects.create(
            user=self.user2,
            name="Bob",
            age=26,
            gender="MALE",
        )
        ClientProfile.objects.create(
            user=self.user3,
            name="Charlie",
            age=35,
            gender="MALE",
        )

        response = self.client.get("/api/clients/matches/?min_age=20&max_age=30")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = (
            response.data
            if isinstance(response.data, list)
            else response.data.get("results", [])
        )
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["name"], "Bob")

    def test_filter_invalid_min_max_age_range(self):
        ClientProfile.objects.create(
            user=self.user1,
            name="Alice",
            age=24,
            gender="FEMALE",
        )
        response = self.client.get("/api/clients/matches/?min_age=40&max_age=20")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Minimum age cannot be greater than maximum age.", str(response.data))

