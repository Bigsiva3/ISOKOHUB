const express = require("express");
const cors = require("cors");
const axios = require("axios");
const crypto = require("crypto");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// HOME
// ==========================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ISOKOHUB PayPack Server Running",
  });
});

// ==========================================
// GET PAYPACK TOKEN
// ==========================================
async function getPaypackToken() {
  console.log("Getting PayPack Token...");

  const response = await axios.post(
    "https://payments.paypack.rw/api/auth/agents/authorize",
    {
      client_id: process.env.PAYPACK_CLIENT_ID,
      client_secret: process.env.PAYPACK_CLIENT_SECRET,
    },
    {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );

  console.log("Token Received");

  return response.data.access;
}

// ==========================================
// TEST TOKEN
// ==========================================
app.get("/paypack/token", async (req, res) => {
  try {
    const token = await getPaypackToken();

    res.json({
      success: true,
      token,
    });
  } catch (err) {
    console.log("TOKEN ERROR");

    if (err.response) {
      console.log(err.response.data);

      return res.status(err.response.status).json({
        success: false,
        error: err.response.data,
      });
    }

    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

// ==========================================
// CASH IN
// ==========================================
app.post("/paypack/cashin", async (req, res) => {
  console.log("==================================");
  console.log("Cashin endpoint reached");
  console.log(req.body);

  try {
    const { amount, number } = req.body;

    if (!amount || !number) {
      return res.status(400).json({
        success: false,
        message: "Amount and number are required.",
      });
    }

    const token = await getPaypackToken();

    // 32 character idempotency key
    const idempotencyKey = crypto.randomBytes(16).toString("hex");

    console.log("Sending payment...");

    const response = await axios.post(
      "https://payments.paypack.rw/api/transactions/cashin",
      {
        amount: Number(amount),
        number,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
      }
    );

    console.log("PAYMENT SUCCESS");
    console.log(response.data);

    res.json({
      success: true,
      payment: response.data,
    });

  } catch (err) {
    console.log("==================================");
    console.log("CASHIN ERROR");

    if (err.response) {
      console.log(err.response.data);

      return res.status(err.response.status).json({
        success: false,
        error: err.response.data,
      });
    }

    console.log(err.message);

    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

// ==========================================
// PAYMENT STATUS
// ==========================================
app.get("/paypack/status/:ref", async (req, res) => {
  try {
    const token = await getPaypackToken();

    const response = await axios.get(
      `https://payments.paypack.rw/api/transactions/find/${req.params.ref}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    res.json(response.data);

  } catch (err) {
    console.log("STATUS ERROR");

    if (err.response) {
      console.log(err.response.data);

      return res.status(err.response.status).json({
        success: false,
        error: err.response.data,
      });
    }

    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

// ==========================================
// ROUTES
// ==========================================
console.log("==================================");
console.log("ISOKOHUB PAYPACK SERVER");
console.log("==================================");
console.log("GET  /");
console.log("GET  /paypack/token");
console.log("POST /paypack/cashin");
console.log("GET  /paypack/status/:ref");
console.log("==================================");

// ==========================================
// START SERVER
// ==========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});