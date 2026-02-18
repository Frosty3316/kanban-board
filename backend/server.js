const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.post("/reset", (req, res) => {
  tasks = [];
  res.status(200).json({ message: "Tasks cleared" });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// In-memory task storage
let tasks = [];

// Utility function to generate ID
const generateId = () => Math.random().toString(36).substring(2, 9);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Send all tasks to new client
  socket.emit("sync:tasks", tasks);

  // CREATE TASK
  socket.on("task:create", (taskData) => {
    const newTask = {
      id: generateId(),
      column: "todo",
      title: taskData.title || "",
      description: taskData.description || "",
      priority: taskData.priority || "Low",
      category: taskData.category || "Bug",
      attachments: taskData.attachments || [],
    };

    tasks.push(newTask);
    io.emit("task:create", newTask);
  });

  // UPDATE TASK
  socket.on("task:update", (updatedTask) => {
    tasks = tasks.map((task) =>
      task.id === updatedTask.id ? { ...task, ...updatedTask } : task
    );

    io.emit("task:update", updatedTask);
  });

  // MOVE TASK
  socket.on("task:move", ({ id, column }) => {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, column } : task
    );

    io.emit("task:move", { id, column });
  });

  // DELETE TASK
  socket.on("task:delete", (id) => {
    tasks = tasks.filter((task) => task.id !== id);

    io.emit("task:delete", id);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = 5000;

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
