import pytest

def test_register_patient(client):
    """Verifies that a patient registration successfully completes and triggers OTP generation."""
    response = client.post(
        "/api/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": "SecurePass@123",
            "phone": "9876543219",
            "role": "patient"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True
    assert "user_id" in data["data"]
    assert data["data"]["otp_required"] is True

def test_login_unregistered_fails(client):
    """Verifies that invalid credentials yield a 401 Unauthorized response."""
    response = client.post(
        "/api/auth/login",
        json={
            "email": "notfound@example.com",
            "password": "WrongPassword"
        }
    )
    assert response.status_code == 401
    assert response.json()["success"] is False

def test_register_and_login_patient(client):
    """Verifies end-to-end user registration followed by a successful login."""
    # 1. Register
    reg_res = client.post(
        "/api/auth/register",
        json={
            "name": "Jane Doe",
            "email": "jane@example.com",
            "password": "SecurePass@123",
            "phone": "9876543218",
            "role": "patient"
        }
    )
    assert reg_res.status_code == 201
    
    # 2. Login
    login_res = client.post(
        "/api/auth/login",
        json={
            "email": "jane@example.com",
            "password": "SecurePass@123"
        }
    )
    assert login_res.status_code == 200
    data = login_res.json()["data"]
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["email"] == "jane@example.com"
    assert data["user"]["role"] == "patient"

def test_register_doctor(client, db_session):
    """Verifies doctor registration with specialty assignment and validation checks."""
    from backend.app.models.specialisation import Specialisation
    # Create specialisation first
    spec = Specialisation(name="Dermatology", icon="Sparkles")
    db_session.add(spec)
    db_session.commit()
    
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Dr. Sarah",
            "email": "sarah@example.com",
            "password": "SecurePass@123",
            "phone": "9876543217",
            "role": "doctor",
            "qualification": "MBBS, MD",
            "specialisation_id": spec.id,
            "experience_years": 5,
            "consultation_fee": 600.00
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True

def test_list_doctors_empty(client):
    """Verifies that accessing doctors list returns an empty paginated array when no approved doctors exist."""
    response = client.get("/api/doctors")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]) == 0
    assert data["meta"]["total"] == 0
