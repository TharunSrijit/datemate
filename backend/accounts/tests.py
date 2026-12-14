from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AuthenticationAPITests(APITestCase):
    def test_user_signup_and_jwt_token(self):
        signup_payload = {
            "name": "Jane Doe",
            "email": "jane@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        # 1. Signup
        signup_resp = self.client.post(
            "/api/users/signup/", signup_payload, format="json"
        )
        self.assertEqual(signup_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(signup_resp.data["email"], "jane@example.com")
        self.assertEqual(signup_resp.data["name"], "Jane Doe")

        # 2. Token Obtain Pair (Login)
        token_payload = {
            "email": "jane@example.com",
            "password": "Password123!",
        }
        token_resp = self.client.post("/api/token/", token_payload, format="json")
        self.assertEqual(token_resp.status_code, status.HTTP_200_OK)
        self.assertIn("access", token_resp.data)
        self.assertIn("refresh", token_resp.data)

        # 3. Token Refresh
        refresh_payload = {"refresh": token_resp.data["refresh"]}
        refresh_resp = self.client.post(
            "/api/token/refresh/", refresh_payload, format="json"
        )
        self.assertEqual(refresh_resp.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_resp.data)

    def test_name_too_short_rejected(self):
        payload = {
            "name": "A",
            "email": "short@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp.data)

    def test_name_trimmed_too_short_rejected(self):
        payload = {
            "name": "   A   ",
            "email": "trimmedshort@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp.data)

    def test_name_whitespace_only_rejected(self):
        payload = {
            "name": "     ",
            "email": "whitespace@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp.data)

    def test_name_too_long_rejected(self):
        payload = {
            "name": "A" * 51,
            "email": "toolong@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("name", resp.data)

    def test_name_trimmed_and_saved_correctly(self):
        payload = {
            "name": "   Alex Taylor   ",
            "email": "alex.taylor@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data["name"], "Alex Taylor")

        user = User.objects.get(email="alex.taylor@example.com")
        self.assertEqual(user.first_name, "Alex Taylor")

    def test_name_boundary_2_and_50_chars_valid(self):
        # Exactly 2 chars
        resp_min = self.client.post(
            "/api/users/signup/",
            {
                "name": "Jo",
                "email": "jo@example.com",
                "password": "Password123!",
                "confirm_password": "Password123!",
            },
            format="json",
        )
        self.assertEqual(resp_min.status_code, status.HTTP_201_CREATED)

        # Exactly 50 chars
        resp_max = self.client.post(
            "/api/users/signup/",
            {
                "name": "A" * 50,
                "email": "maxname@example.com",
                "password": "Password123!",
                "confirm_password": "Password123!",
            },
            format="json",
        )
        self.assertEqual(resp_max.status_code, status.HTTP_201_CREATED)

    def test_password_too_short_rejected(self):
        payload = {
            "name": "Valid Name",
            "email": "shortpass@example.com",
            "password": "Pass1!",
            "confirm_password": "Pass1!",
        }
        resp = self.client.post("/api/users/signup/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", resp.data)
