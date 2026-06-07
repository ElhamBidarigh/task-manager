// src/App.jsx — Task Manager
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addTask, toggleTask, deleteTask, setPriority,
  undo, redo, setFilter,
  selectFilteredTasks, selectCanUndo, selectCanRedo,
} from "./store/tasksSlice";

const PRIORITY_COLORS = { high: "#ff4d4f", medium: "#faad14", low: "#52c41a" };

export default function App() {
  const dispatch  = useDispatch();
  const tasks     = useSelector(selectFilteredTasks);
  const canUndo   = useSelector(selectCanUndo);
  const canRedo   = useSelector(selectCanRedo);
  const filter    = useSelector((s) => s.tasks.filter);
  const [input, setInput]   = useState("");

  const handleAdd = () => {
    if (!input.trim()) return;
    dispatch(addTask(input.trim()));
    setInput("");
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Task Manager</h1>
      <p style={{ color: "#888", fontSize: 13, marginBottom: 24 }}>
        Redux Toolkit · Undo/Redo · Priority
      </p>

      {/* Add task */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="New task…"
          style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 }}
        />
        <button
          onClick={handleAdd}
          style={{ padding: "8px 16px", borderRadius: 8, background: "#1677ff", color: "#fff", border: "none", cursor: "pointer" }}
        >
          Add
        </button>
      </div>

      {/* Toolbar: Filter + Undo/Redo */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "active", "done"].map((f) => (
            <button
              key={f}
              onClick={() => dispatch(setFilter(f))}
              style={{
                padding: "4px 12px", borderRadius: 20, border: "1px solid #ddd", cursor: "pointer",
                background: filter === f ? "#1677ff" : "#fff",
                color:      filter === f ? "#fff"    : "#555",
                fontSize: 13,
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => dispatch(undo())} disabled={!canUndo} style={btnStyle}>↩ Undo</button>
          <button onClick={() => dispatch(redo())} disabled={!canRedo} style={btnStyle}>↪ Redo</button>
        </div>
      </div>

      {/* Task list */}
      {tasks.length === 0 && (
        <p style={{ color: "#aaa", textAlign: "center", padding: 32 }}>No tasks here.</p>
      )}
      {tasks.map((task) => (
        <div
          key={task.id}
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 14px", marginBottom: 8,
            background: "#fafafa", borderRadius: 10,
            border: "1px solid #f0f0f0",
            opacity: task.done ? 0.5 : 1,
          }}
        >
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => dispatch(toggleTask(task.id))}
            style={{ cursor: "pointer" }}
          />
          <span style={{ flex: 1, fontSize: 14, textDecoration: task.done ? "line-through" : "none" }}>
            {task.title}
          </span>
          <select
            value={task.priority}
            onChange={(e) => dispatch(setPriority({ id: task.id, priority: e.target.value }))}
            style={{
              fontSize: 11, padding: "2px 6px", borderRadius: 12,
              border: `1px solid ${PRIORITY_COLORS[task.priority]}`,
              color: PRIORITY_COLORS[task.priority], background: "#fff", cursor: "pointer",
            }}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            onClick={() => dispatch(deleteTask(task.id))}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#ff4d4f", fontSize: 16 }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

const btnStyle = {
  padding: "4px 12px", borderRadius: 8, border: "1px solid #ddd",
  cursor: "pointer", fontSize: 12, background: "#fff",
};
