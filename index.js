const express = require("express");
const { MongoClient } = require("mongodb");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.static("public"));

const uri = "mongodb+srv://ngk:ngk@cluster0.6s1plde.mongodb.net/?appName=Cluster0"; // replace this

const client = new MongoClient(uri);

let usersCollection;

// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const db = client.db("userDB");
    usersCollection = db.collection("users");
  } catch (err) {
    console.error(err);
  }
}
connectDB();

// API to register user
app.post("/register", async (req, res) => {
  try {
    const { name, username, password } = req.body;

    if (!name || !username || !password) {
      return res.json({ message: "All fields required" });
    }

    await usersCollection.insertOne({ name, username, password });

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.json({ message: "Error saving user" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});