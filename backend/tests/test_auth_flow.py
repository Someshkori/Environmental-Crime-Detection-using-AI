import unittest
from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app


class AuthFlowTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_register_login_and_me(self):
        email = f"authflowtest+{uuid4().hex}@example.com"
        username = f"authflowuser_{uuid4().hex[:8]}"
        password = "secret123"

        register_response = self.client.post(
            "/register",
            json={"username": username, "email": email, "password": password},
        )
        self.assertEqual(register_response.status_code, 200, register_response.text)

        login_response = self.client.post(
            "/login",
            data={"username": email, "password": password},
        )
        self.assertEqual(login_response.status_code, 200, login_response.text)

        token = login_response.json()["access_token"]
        me_response = self.client.get(
            "/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(me_response.status_code, 200, me_response.text)
        self.assertEqual(me_response.json()["email"], email)
        self.assertEqual(me_response.json()["username"], username)


if __name__ == "__main__":
    unittest.main()
