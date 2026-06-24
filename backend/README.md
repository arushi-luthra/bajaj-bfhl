# BFHL Backend API

Node.js/Express API for Chitkara Full Stack Engineering Challenge Round 1.

## Local setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Test the API:

```bash
curl -X POST http://localhost:8080/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D"]}'
```

## Required environment variables

- `FULL_NAME`
- `DOB_DDMMYYYY`
- `EMAIL_ID`
- `COLLEGE_ROLL_NUMBER`
- `PORT`

The hosted API base URL should be submitted without `/bfhl`. Example: `https://your-app.onrender.com`
