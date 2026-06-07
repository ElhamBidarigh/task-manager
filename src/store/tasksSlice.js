// src/store/tasksSlice.js
// ─────────────────────────────────────────────────────
// Tasks slice با قابلیت undo/redo
//
// مفهوم کلیدی: history pattern
//  past: [state1, state2, ...]   ← برای undo
//  present: currentState
//  future: [stateA, stateB, ...] ← برای redo
// ─────────────────────────────────────────────────────

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// شبیه‌سازی یک mock API برای save
export const saveTask = createAsyncThunk(
  "tasks/saveTask",
  async (task) => {
    await new Promise((r) => setTimeout(r, 300)); // تاخیر مصنوعی
    return task;
  }
);

const initialTasks = [
  { id: 1, title: "Set up Redux Toolkit", done: true,  priority: "high"   },
  { id: 2, title: "Learn React Query",    done: false, priority: "high"   },
  { id: 3, title: "Build Dashboard",      done: false, priority: "medium" },
  { id: 4, title: "Write unit tests",     done: false, priority: "low"    },
];

const tasksSlice = createSlice({
  name: "tasks",
  initialState: {
    past:    [],
    present: initialTasks,  // آرایه task‌های فعلی
    future:  [],
    saving:  false,
    filter:  "all",         // all | active | done
  },

  reducers: {
    // ── history helper ─────────────────────────────
    // قبل از هر تغییر، present را به past push می‌کنیم
    _pushHistory(state) {
      state.past.push([...state.present]);
      state.future = [];   // وقتی action جدید داریم، future پاک میشه
    },

    addTask(state, action) {
      state.past.push([...state.present]);
      state.future = [];
      state.present.push({
        id:       Date.now(),
        title:    action.payload,
        done:     false,
        priority: "medium",
      });
    },

    toggleTask(state, action) {
      state.past.push([...state.present]);
      state.future = [];
      const t = state.present.find((t) => t.id === action.payload);
      if (t) t.done = !t.done;
    },

    deleteTask(state, action) {
      state.past.push([...state.present]);
      state.future = [];
      state.present = state.present.filter((t) => t.id !== action.payload);
    },

    setPriority(state, action) {
      const { id, priority } = action.payload;
      state.past.push([...state.present]);
      state.future = [];
      const t = state.present.find((t) => t.id === id);
      if (t) t.priority = priority;
    },

    // ── Undo ───────────────────────────────────────
    undo(state) {
      if (state.past.length === 0) return;
      state.future.unshift([...state.present]);
      state.present = state.past.pop();
    },

    // ── Redo ───────────────────────────────────────
    redo(state) {
      if (state.future.length === 0) return;
      state.past.push([...state.present]);
      state.present = state.future.shift();
    },

    setFilter(state, action) {
      state.filter = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(saveTask.pending,   (state) => { state.saving = true;  })
      .addCase(saveTask.fulfilled, (state) => { state.saving = false; })
      .addCase(saveTask.rejected,  (state) => { state.saving = false; });
  },
});

export const { addTask, toggleTask, deleteTask, setPriority, undo, redo, setFilter } = tasksSlice.actions;
export default tasksSlice.reducer;

// Selectors
export const selectFilteredTasks = (state) => {
  const { present, filter } = state.tasks;
  if (filter === "active") return present.filter((t) => !t.done);
  if (filter === "done")   return present.filter((t) =>  t.done);
  return present;
};

export const selectCanUndo = (state) => state.tasks.past.length   > 0;
export const selectCanRedo = (state) => state.tasks.future.length > 0;
