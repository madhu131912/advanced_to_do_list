const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   DATABASE CONNECTION
========================= */
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* =========================
   MODELS
========================= */

// User Model
const User = mongoose.model("User", new mongoose.Schema({
  name: String,
  email: String,
  password: String
}));

// Todo Model
const Todo = mongoose.model("Todo", new mongoose.Schema({
  text: String,
  completed: Boolean,
  userId: String
}));

/* =========================
   AUTH MIDDLEWARE
========================= */
function auth(req, res, next) {
  const token = req.header("Authorization");

  if (!token) {
    return res.status(401).json("No token");
  }

  try {
    const decoded = jwt.verify(token, "secret123");
    req.user = decoded;
    next();
  } catch {
    res.status(400).json("Invalid token");
  }
}

/* =========================
   AUTH ROUTES
========================= */

// SIGNUP
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.json("User created successfully");
  } catch (err) {
    res.status(500).json(err.message);
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json("Wrong password");
    }

    const token = jwt.sign(
      { id: user._id },
      "secret123"
    );

    res.json({ token });

  } catch (err) {
    res.status(500).json(err.message);
  }
});

/* =========================
   TODO ROUTES
========================= */

// GET TODOS
app.get("/api/todos", auth, async (req, res) => {
  try {
    const todos = await Todo.find({
      userId: req.user.id
    });

    res.json(todos);

  } catch (err) {
    res.status(500).json(err.message);
  }
});

// ADD TODO
app.post("/api/todos", auth, async (req, res) => {
  try {
    const todo = new Todo({
      text: req.body.text,
      completed: false,
      userId: req.user.id
    });

    await todo.save();

    res.json(todo);

  } catch (err) {
    res.status(500).json(err.message);
  }
});

// DELETE TODO
app.delete("/api/todos/:id", auth, async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);

    res.json("Deleted Successfully");

  } catch (err) {
    res.status(500).json(err.message);
  }
});

// UPDATE TODO
app.put("/api/todos/:id", auth, async (req, res) => {
  try {
    const updatedTodo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedTodo);

  } catch (err) {
    res.status(500).json(err.message);
  }
});

/* =========================
   SERVER START
========================= */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});