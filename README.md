# CareConnect — Telemedicine & Vetted Appointment Platform

CareConnect is a production-grade, full-stack HealthTech platform inspired by Practo and Zocdoc. It connects patients with verified medical specialists through a paperless, secure telehealth portal featuring real-time WebRTC video consultation rooms, dynamic digital prescription downloads, and paperless electronic health records.

This implementation has been designed with **resilient fallback systems** (such as automatic SQLite conversion, in-memory OTP/token managers, and interactive video simulation frameworks) allowing it to execute **out-of-the-box** on standard local environments without demanding heavy, complex external infrastructure like native Redis or PostgreSQL daemons.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Backend** | Python 3.12 + FastAPI | Thin API routers, async controllers, robust RBAC guards |
| **Database** | SQLite / PostgreSQL 15 | Relational storage (harmonized UUID strings for portability) |
| **ORM** | SQLAlchemy 2.x + Alembic | Object-Relational mapping |
| **Authentication** | JWT (PyJWT) + bcrypt | Stateless bearer tokens, JTI revocation blacklists |
| **Caching/OTP** | Redis / In-Memory Fallback | Rate-limiting, phone OTP, doctor listings caching |
| **Task Queue** | Threaded Async / Celery | Asynchronous background confirmations/reminders |
| **PDF Builder** | ReportLab | High-fidelity clinical prescription PDF compiling |
| **Frontend** | React 18 + Vite | Premium single page app (SPA) |
| **Styling** | Tailwind CSS v3 | Glassmorphic cards, custom radial ambient glows |
| **Charts** | Recharts | Revenue growth analytics graphs |

---

## 🚀 Installation & Local Launch

Ensure that **Node.js (v20+)** and **Python (v3.11+)** are installed on your environment.

### 1. Database Seeding & Initialization

A seeding utility is provided to reset the database and seed it with specialities, verified specialists, patient accounts, completed consultations, and star reviews.

```powershell
# Navigate to project root, install packages and execute seeder
pip install -r backend/requirements.txt
python backend/seed.py
```

### 2. Start the Backend API Server

Spin up the Uvicorn REST API listener on port `8000`:

```powershell
cd backend
python main.py
```
*The server will initialize on [http://localhost:8000](http://localhost:8000). The Swagger API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).*

### 3. Start the React Frontend

Open a new shell, install npm dependencies, and launch the Vite development server:

```powershell
cd frontend
npm install --legacy-peer-deps
npm run dev
```
*The React SPA will mount on [http://localhost:3000](http://localhost:3000).*

---

## 🔐 Seeded Accounts Checklist

To verify role-based flows immediately, log in using these pre-seeded profiles:

| Account Type | Email | Password | Details |
|---|---|---|---|
| **Administrator** | `admin@careconnect.com` | `AdminPass@123` | Statistics dashboards, Doctor approvals panel, Users soft-delete |
| **Verified Doctor** | `priya@example.com` | `SecurePass@123` | Dr. Priya Mehta (Cardiologist, approved, custom availability slots) |
| **Verified Doctor** | `rohan@example.com` | `SecurePass@123` | Dr. Rohan Shah (Pediatrician, approved, custom availability slots) |
| **Pending Doctor** | `sarah@example.com` | `SecurePass@123` | Dr. Sarah Jenkins (Neurologist, pending approval, needs Admin audit) |
| **Patient Profile** | `rahul@gmail.com` | `SecurePass@123` | Rahul Kumar (1 pre-completed consult & 5-star rating on record) |
| **Patient Profile** | `anjali@gmail.com` | `SecurePass@123` | Anjali Sharma (1 pre-completed consult & 4-star rating on record) |

---

## 📞 Interactive WebRTC Telehealth Simulator

CareConnect features a beautiful **WebRTC Video Consultation Room Simulator** on both patient and doctor interfaces. If the Daily.co API key is not configured, CareConnect automatically provisions an interactive meeting page:
- Uses `navigator.mediaDevices.getUserMedia` to access your local web camera for the picture-in-picture stream.
- Simulates a running duration timer.
- Offers interactive Mic, Camera, and Disconnect toggles to test remote clinical consult sessions seamlessly.

---

## 📋 Comprehensive API Route Reference

### 1. Authentication (`tags=["Authentication"]`)
- `POST /api/auth/register` — Standard register payload (Patient or Doctor)
- `POST /api/auth/login` — Issues access token (15m) + refresh token (7d)
- `POST /api/auth/logout` — Blacklists access token JTI in cache
- `POST /api/auth/refresh` — Standard token refreshes
- `POST /api/auth/verify-otp` — Verifies 6-digit register OTP
- `POST /api/auth/resend-otp` — Resends a fresh OTP
- `GET /api/auth/me` — Fetches current logged-in profile

### 2. Doctors (`tags=["Doctors"]`)
- `GET /api/doctors` — Paginated, cached listing (filter by fee, experience, specialty)
- `GET /api/doctors/search` — public keyword full-text searches
- `GET /api/doctors/{id}` — Doctor details, bio, and patient reviews
- `GET /api/doctors/{id}/availability` — Computes free slots on dates matching bookings
- `GET /api/doctors/dashboard` — Doctor stats, earnings, and upcoming queues (Doctor Only)
- `PUT /api/doctors/profile` — Updates qualifications, fee, bio (Doctor Only)
- `PATCH /api/doctors/availability` — Configures consulting slots (Doctor Only)

### 3. Appointments (`tags=["Appointments"]`)
- `POST /api/appointments` — Books an appointment (Patient Only)
- `GET /api/appointments/my` — Patient's appointment histories (Patient Only)
- `GET /api/appointments/doctor` — Doctor's incoming queues (Doctor Only)
- `PATCH /api/appointments/{id}/status` — Transition states (confirmed, in_progress, completed, cancelled)
- `DELETE /api/appointments/{id}` — Cancels pending consults (Patient Only)
- `POST /api/appointments/{id}/review` — Submits post-consult star reviews (Patient Only)
- `GET /api/appointments/{id}/meeting` — Provisions or fetches WebRTC room URL

### 4. Prescriptions (`tags=["Prescriptions"]`)
- `POST /api/prescriptions` — Issues e-prescription and completes appointment (Doctor Only)
- `GET /api/prescriptions/my` — Patient's prescription history logs (Patient Only)
- `GET /api/prescriptions/{id}` — Fetches prescription details and medications lists
- `GET /api/prescriptions/{id}/pdf` — Downloads beautifully styled ReportLab prescription PDF

### 5. Administration (`tags=["Admin Panel"]`)
- `GET /api/admin/users` — Browse all registered users (Admin Only)
- `DELETE /api/admin/users/{id}` — Soft-deactivates user profile (Admin Only)
- `GET /api/admin/doctors` — Lists doctor directories and approval states (Admin Only)
- `PATCH /api/admin/doctors/{id}/approve` — Approves doctor credentials (Admin Only)
- `PATCH /api/admin/doctors/{id}/suspend` — Suspends doctor profile (Admin Only)
- `GET /api/admin/stats` — Admin dashboard KPIs and Recharts feeds (Admin Only)
- `POST /api/admin/specialisations` — Inserts new specialty categories (Admin Only)
- `DELETE /api/admin/specialisations/{id}` — Removes specialty categories (Admin Only)

---

## 📬 Contact & Support

If you have any questions, feedback, or want to connect, feel free to reach out:
- **Name**: Bhumi
- **Email**: [bhumiarora2306@gmail.com](mailto:bhumiarora2306@gmail.com)
