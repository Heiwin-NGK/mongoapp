const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static("public"));

// MongoDB URI from Render environment
const uri = process.env.MONGO_URI;

if (!uri) {
  console.error("❌ MONGO_URI is not defined");
  process.exit(1);
}

const client = new MongoClient(uri);

let usersCollection;

// ✅ Connect to MongoDB FIRST, then start server
async function startServer() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const db = client.db("userDB");
    usersCollection = db.collection("users");

    // ✅ API route
    app.post("/register", async (req, res) => {
      try {
        const { name, username, password } = req.body;

        if (!name || !username || !password) {
          return res.json({ message: "All fields required" });
        }

        if (!usersCollection) {
          return res.json({ message: "Database not ready" });
        }

        await usersCollection.insertOne({ name, username, password });

        res.json({ message: "User registered successfully" });

      } catch (err) {
        console.error("❌ INSERT ERROR:", err);
        res.json({ message: "Error saving user" });
      }
    });

    // Start server ONLY after DB is ready
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log("🚀 Server running on port " + PORT);
    });

  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err);
  }
}

// Start everything
startServer();