# Applause App

A web application where users can give “applause” (kudos) to other users each week.
**Backend:** FastAPI (Python 3)
**Frontend:** React (Vite)

---

## Features

- Each user gets 3 applause to give per week (resets weekly, does not accumulate).
- Users can give applause to others, with a message.
- Users can see applause they’ve received and given.
- Simple authentication (username/password).
- Demo data generation for easy testing.
- Clean, modern UI (React).

---

## How to Run

### 1. **Backend (FastAPI)**
```bash
cd backend
# (If not already done) python -m venv venv
# (Windows) venv\Scripts\activate
# (Mac/Linux) source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --app-dir backend
```
- The backend will run at [http://localhost:8000](http://localhost:8000)

### 2. **Frontend (React)**
```bash
cd frontend
npm install
npm run dev
```
- The frontend will run at [http://localhost:5173](http://localhost:5173)

---

## Demo Data

- Click the **“Demo Data”** button (top right of dashboard) to generate random users and applause.
- All demo users have the password: `password`
- Usernames are randomly generated.

---

## API Endpoints

### **Authentication**
- `POST /login`  
  HTTP Basic Auth (username/password). Returns user info.

- `POST /register`  
  JSON body: `{ "username": "...", "password": "..." }`  
  Registers a new user.

### **User Info**
- `GET /me`  
  Returns info about the currently logged-in user.

- `GET /users`  
  Returns a list of all users except the current user.

### **Applause**
- `POST /applause/give`  
  JSON body: `{ "receiver_id": ..., "message": "..." }`  
  Gives applause to another user (max 3 per week).

- `GET /applause/received`  
  Returns all applause received by the current user.

- `GET /applause/given`  
  Returns all applause given by the current user (this week).

### **Demo Data**
- `POST /fixtures/generate`  
  Generates random users and applause for demo/testing.

---

## How to Test

1. **Register** a new user or use a demo user (after generating demo data).
2. **Login** with username and password.
3. **Give applause** to other users (up to 3 per week).
4. **View applause received and given** in the dashboard.
5. **Generate demo data** to quickly populate the app for testing.

---

## Notes

- **No organization logic:** This version does not include organizations, as per your latest requirements.
- **Passwords:** Stored in plaintext for demo simplicity.
- **Weekly limit:** Each user can give 3 applause per week; resets every Monday.
- **No test coverage** included, but the code is structured for easy extension.

---

## Design & Decisions

- **FastAPI** was chosen for rapid API development and clear async support.
- **React** (Vite) for a modern, fast frontend.
- **Fixture/demo data** endpoint for easy reviewer testing.
- **Tabular UI** for clarity in received/given applause.
- **Simple authentication** for demo purposes.

---