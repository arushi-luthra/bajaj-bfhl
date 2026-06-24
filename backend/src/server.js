require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { processData } = require("./processor");

const app = express();
const PORT = process.env.PORT || 8080;

const identity = {
  fullName: process.env.FULL_NAME || "Rajat Luthra",
  dobDDMMYYYY: process.env.DOB_DDMMYYYY || "27012000",
  emailId: process.env.EMAIL_ID || "your.college.email@college.edu",
  collegeRollNumber: process.env.COLLEGE_ROLL_NUMBER || "YOUR_ROLL_NUMBER",
};

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    message: "BFHL API is running. Use POST /bfhl with { data: [\"A->B\"] }",
  });
});

app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body || {};

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: "Invalid request body. Expected JSON: { data: [\"A->B\", \"A->C\"] }",
      });
    }

    const result = processData(data, identity);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`BFHL API running on port ${PORT}`);
});
