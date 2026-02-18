import { useEffect, useState, useMemo } from "react";
import { useDrag, useDrop } from "react-dnd";
import Select from "react-select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { socket } from "../socket";

const ItemType = "TASK";

const columns = [
  { id: "todo", title: "To Do" },
  { id: "in-progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

const priorityOptions = [
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
];

const categoryOptions = [
  { value: "Bug", label: "Bug" },
  { value: "Feature", label: "Feature" },
  { value: "Enhancement", label: "Enhancement" },
];

const selectStyles = {
  control: (provided) => ({
    ...provided,
    minHeight: "36px",
    width: "160px",
  }),
  menu: (provided) => ({
    ...provided,
    width: "160px",
  }),
};

function TaskCard({ task }) {
  const [error, setError] = useState("");

  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemType,
    item: { id: task.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const handlePriorityChange = (selected) => {
    socket.emit("task:update", { ...task, priority: selected.value });
  };

  const handleCategoryChange = (selected) => {
    socket.emit("task:update", { ...task, category: selected.value });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PNG, JPEG, PDF allowed.");
      return;
    }

    setError("");

    const reader = new FileReader();
    reader.onload = () => {
      socket.emit("task:update", {
        ...task,
        attachments: [
          ...(task.attachments || []),
          {
            name: file.name,
            type: file.type,
            url: reader.result,
          },
        ],
      });
    };

    reader.readAsDataURL(file);
  };

  const removeAttachment = (indexToRemove) => {
    const updatedAttachments = task.attachments.filter(
      (_, index) => index !== indexToRemove
    );

    socket.emit("task:update", {
      ...task,
      attachments: updatedAttachments,
    });
  };

  const deleteTask = () => {
    socket.emit("task:delete", task.id);
  };

  return (
    <div
      ref={drag}
      data-testid={`task-${task.id}`}
      style={{
        opacity: isDragging ? 0.6 : 1,
        padding: "14px",
        marginBottom: "14px",
        background: "#ffffff",
        borderRadius: "10px",
        boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
        cursor: "grab",
        width: "85%",
        marginInline: "auto",
        position: "relative",
      }}
    >
      <button
        onClick={deleteTask}
        style={{
          position: "absolute",
          top: "8px",
          right: "8px",
          background: "#e74c3c",
          border: "none",
          color: "#fff",
          borderRadius: "6px",
          padding: "4px 8px",
          cursor: "pointer",
          fontSize: "12px",
        }}
      >
        Delete
      </button>

      <strong style={{ fontSize: "16px" }}>{task.title}</strong>

      <div style={{ marginTop: "12px" }}>
        <Select
          classNamePrefix="react-select"
          styles={selectStyles}
          options={priorityOptions}
          value={priorityOptions.find((opt) => opt.value === task.priority)}
          onChange={handlePriorityChange}
        />
      </div>

      <div style={{ marginTop: "10px" }}>
        <Select
          classNamePrefix="react-select"
          styles={selectStyles}
          options={categoryOptions}
          value={categoryOptions.find((opt) => opt.value === task.category)}
          onChange={handleCategoryChange}
        />
      </div>

      <div style={{ marginTop: "12px" }}>
        <input type="file" onChange={handleFileUpload} />
        {error && (
          <p style={{ color: "red", fontSize: "12px" }}>{error}</p>
        )}
      </div>

      {task.attachments &&
        task.attachments.map((file, index) => (
          <div key={index} style={{ marginTop: "8px", position: "relative" }}>
            <button
              onClick={() => removeAttachment(index)}
              style={{
                position: "absolute",
                top: "0",
                right: "0",
                background: "#e74c3c",
                border: "none",
                color: "#fff",
                borderRadius: "4px",
                padding: "2px 6px",
                cursor: "pointer",
                fontSize: "10px",
              }}
            >
              X
            </button>

            {file.type.startsWith("image") ? (
              <img
                src={file.url}
                alt={file.name}
                style={{
                  width: "100%",
                  maxHeight: "120px",
                  objectFit: "cover",
                  borderRadius: "6px",
                }}
              />
            ) : (
              <p>📄 {file.name}</p>
            )}
          </div>
        ))}
    </div>
  );
}

function Column({ column, tasks }) {
  const [, drop] = useDrop(() => ({
    accept: ItemType,
    drop: (item) => {
      socket.emit("task:move", {
        id: item.id,
        column: column.id,
      });
    },
  }));

  return (
    <div
      ref={drop}
      style={{
        flex: 1,
        minWidth: "300px",
        background: "#f4f4f4",
        padding: "20px",
        borderRadius: "12px",
      }}
    >
      <h3 style={{ marginBottom: "20px" }}>{column.title}</h3>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");

  useEffect(() => {
    socket.connect();

    const handleSync = (serverTasks) => {
      setTasks(serverTasks);
      setLoading(false);
    };

    const handleCreate = (task) => {
      setTasks((prev) => [...prev, task]);
    };

    const handleUpdate = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      );
    };

    const handleMove = ({ id, column }) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, column } : t))
      );
    };

    const handleDelete = (id) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    };

    socket.on("sync:tasks", handleSync);
    socket.on("task:create", handleCreate);
    socket.on("task:update", handleUpdate);
    socket.on("task:move", handleMove);
    socket.on("task:delete", handleDelete);

    return () => {
      socket.off("sync:tasks", handleSync);
      socket.off("task:create", handleCreate);
      socket.off("task:update", handleUpdate);
      socket.off("task:move", handleMove);
      socket.off("task:delete", handleDelete);
      socket.disconnect();
    };
  }, []);

  const chartData = useMemo(() => {
    return columns.map((col) => ({
      name: col.title,
      count: tasks.filter((t) => t.column === col.id).length,
    }));
  }, [tasks]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.column === "done").length;
  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const handleCreate = () => {
    if (!title.trim()) return;
    socket.emit("task:create", { title });
    setTitle("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleCreate();
  };

  const clearAllTasks = () => {
    tasks.forEach((task) => socket.emit("task:delete", task.id));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ padding: "40px", maxWidth: "1200px", margin: "auto" }}>
      {/* GRAPH */}
      <div
        style={{
          background: "#ffffff",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px",
        }}
      >
        <h3>Task Progress</h3>
        <p>{completionPercentage}% Completed</p>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#3498db" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ADD TASK */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "30px" }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter new task..."
          style={{
            flex: 1,
            padding: "14px",
            fontSize: "16px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={handleCreate}
          style={{
            padding: "14px 22px",
            borderRadius: "8px",
            border: "none",
            background: "#111",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Add Task
        </button>

        <button
          onClick={clearAllTasks}
          style={{
            padding: "14px 22px",
            borderRadius: "8px",
            border: "none",
            background: "#e74c3c",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Clear All
        </button>
      </div>

      {/* COLUMNS */}
      <div style={{ display: "flex", gap: "30px" }}>
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            tasks={tasks.filter((task) => task.column === column.id)}
          />
        ))}
      </div>
    </div>
  );
}