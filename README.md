# Chitkara BFHL Full Stack Project

Working solution for Chitkara Full Stack Engineering Challenge Round 1.

## Structure

```text
backend/   Node.js + Express REST API
frontend/  Plain HTML/CSS/JS frontend
```

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Edit `.env` before submitting:

```env
FULL_NAME=Rajat Luthra
DOB_DDMMYYYY=27012000
EMAIL_ID=your.college.email@college.edu
COLLEGE_ROLL_NUMBER=YOUR_ROLL_NUMBER
PORT=8080
```

API route:

```http
POST /bfhl
Content-Type: application/json
```

Body:

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

## Frontend

Open `frontend/index.html`, paste your backend base URL, enter nodes, and submit.

## Deployment suggestion

- Backend: Render Web Service
- Frontend: Netlify static site
- Repository: public GitHub repo

## Submission form fields

- GitHub Repository URL: your public repo URL
- GitHub Profile URL: your GitHub profile URL
- Frontend URL: your Netlify/Vercel deployed frontend URL
- Backend API Base URL: your Render/Railway/Heroku backend URL only, without `/bfhl`
