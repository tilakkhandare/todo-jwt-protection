const express = require("express");
const { randomUUID } = require("crypto");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// Demo storage. Data is lost when the server restarts.
let todos = [
  { id: "sample-1", title: "Learn JWT authentication", completed: false, userId: "demo-user-1" }
];

// Protect every CRUD endpoint in this router.
router.use(verifyToken);

// READ: get only the signed-in user's to-dos.
router.get("/", (req, res) => {
  res.json(todos.filter((todo) => todo.userId === req.user.userId));
});

// CREATE
router.post("/", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ message: "A to-do title is required." });

  const todo = {
    id: randomUUID(),
    title,
    completed: false,
    userId: req.user.userId
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// UPDATE
router.put("/:id", (req, res) => {
  const todo = todos.find(
    (item) => item.id === req.params.id && item.userId === req.user.userId
  );
  if (!todo) return res.status(404).json({ message: "To-do not found." });

  if (typeof req.body?.title === "string" && req.body.title.trim()) {
    todo.title = req.body.title.trim();
  }
  if (typeof req.body?.completed === "boolean") {
    todo.completed = req.body.completed;
  }
  res.json(todo);
});

// DELETE
router.delete("/:id", (req, res) => {
  const index = todos.findIndex(
    (item) => item.id === req.params.id && item.userId === req.user.userId
  );
  if (index === -1) return res.status(404).json({ message: "To-do not found." });

  const [deleted] = todos.splice(index, 1);
  res.json({ message: "To-do deleted", todo: deleted });
});

module.exports = router;
