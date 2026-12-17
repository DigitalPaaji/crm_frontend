
import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { track_url } from "../../components/utlis";
import {
  FiX, FiPlus, FiEdit2, FiTrash2, FiCalendar, FiLoader,
  FiSearch, FiCheckCircle, FiClock, FiAlertCircle,
  FiList, FiGrid, FiTarget, FiRefreshCw, FiClipboard,
  FiTrendingUp, FiArrowUpRight, FiFlag
} from "react-icons/fi";

const API = {
  get: `${track_url}/trackley/todo/get`,
  create: `${track_url}/trackley/todo/create`,
  update: (id) => `${track_url}/trackley/todo/update/${id}`,
  remove: (id) => `${track_url}/trackley/todo/delete/${id}`,
};

const STATUS = [
  { value: "todo", label: "To Do", color: "text-slate-600 bg-slate-100", dot: "bg-slate-500", accent: "border-t-slate-400" },
  { value: "in_progress", label: "In Progress", color: "text-blue-700 bg-blue-50", dot: "bg-blue-500", accent: "border-t-blue-500" },
  { value: "review", label: "In Review", color: "text-purple-700 bg-purple-50", dot: "bg-purple-500", accent: "border-t-purple-500" },
  { value: "completed", label: "Completed", color: "text-emerald-700 bg-emerald-50", dot: "bg-emerald-500", accent: "border-t-emerald-500" },
  { value: "cancelled", label: "Cancelled", color: "text-red-700 bg-red-50", dot: "bg-red-500", accent: "border-t-red-500" },
];

const PRIORITY = [
  { value: "low", label: "Low", color: "text-slate-600 bg-slate-100", dot: "bg-slate-400" },
  { value: "medium", label: "Medium", color: "text-blue-700 bg-blue-50", dot: "bg-blue-500" },
  { value: "high", label: "High", color: "text-orange-700 bg-orange-50", dot: "bg-orange-500" },
  { value: "urgent", label: "Urgent", color: "text-red-700 bg-red-50", dot: "bg-red-500" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

const btnLight =
  "rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50";

const errorText = (error) =>
  error?.response?.data?.message || error?.message || "Something went wrong";

const colorOf = (list, value) =>
  list.find((i) => i.value === value)?.color || "";

const toDay = (date) => (date ? date.slice(0, 10) : "");

const showDate = (date) =>
  new Date(`${toDay(date)}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const Options = ({ list }) =>
  list.map((i) => (
    <option key={i.value} value={i.value}>
      {i.label}
    </option>
  ));

const Todo = () => {
  const { token } = useSelector((state) => state.token);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [view, setView] = useState("list");

  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchTasks = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const { data } = await axios.get(API.get, config);
      if (data.success) setTasks(data.tasks);
      else setLoadError(data.message || "Unable to load tasks");
    } catch (error) {
      setLoadError(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchTasks();
  }, [token]);

  const quickUpdate = async (task, changes) => {
    if (changes.status)
      changes.isCompleted = changes.status === "completed";

    const replace = (next) =>
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? next : t))
      );

    setBusyId(task._id);
    replace({ ...task, ...changes });

    try {
      const { data } = await axios.put(
        API.update(task._id),
        changes,
        config
      );

      if (!data.success) throw new Error(data.message);

      toast.success("Task updated successfully");
    } catch (error) {
      replace(task);
      toast.error(errorText(error));
    } finally {
      setBusyId(null);
    }
  };

  const deleteTask = async () => {
    const id = deleting._id;
    setBusyId(id);

    try {
      const { data } = await axios.delete(API.remove(id), config);

      if (!data.success)
        return toast.error(data.message || "Unable to delete task");

      setTasks((prev) => prev.filter((t) => t._id !== id));
      setDeleting(null);
      toast.success("Task deleted successfully");
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusyId(null);
    }
  };

  const onSaved = (saved, isEdit) =>
    setTasks((prev) =>
      isEdit
        ? prev.map((t) => (t._id === saved._id ? saved : t))
        : [saved, ...prev]
    );

  const today = new Date().toLocaleDateString("en-CA");

  const isOverdue = (t) =>
    Boolean(t.dueDate) &&
    !["completed", "cancelled"].includes(t.status) &&
    toDay(t.dueDate) < today;

  const visible = tasks.filter(
    (t) =>
      `${t.title} ${t.description || ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (statusFilter === "all" ||
        (statusFilter === "overdue"
          ? isOverdue(t)
          : t.status === statusFilter)) &&
      (priorityFilter === "all" || t.priority === priorityFilter)
  );

  const count = (status) =>
    tasks.filter((t) => t.status === status).length;

  const percent = tasks.length
    ? Math.round((count("completed") / tasks.length) * 100)
    : 0;

  const stats = [
    {
      key: "all",
      label: "Total Tasks",
      value: tasks.length,
      icon: FiClipboard,
      gradient: "from-indigo-500 to-violet-600",
      light: "bg-indigo-50",
      iconColor: "text-indigo-600",
    },
    {
      key: "in_progress",
      label: "In Progress",
      value: count("in_progress"),
      icon: FiClock,
      gradient: "from-blue-500 to-cyan-500",
      light: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      key: "completed",
      label: "Completed",
      value: count("completed"),
      icon: FiCheckCircle,
      gradient: "from-emerald-500 to-teal-500",
      light: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      key: "overdue",
      label: "Overdue",
      value: tasks.filter(isOverdue).length,
      icon: FiAlertCircle,
      gradient: "from-rose-500 to-orange-500",
      light: "bg-rose-50",
      iconColor: "text-rose-600",
    },
  ];

  const onDrop = (e, status) => {
    e.preventDefault();

    const task = tasks.find(
      (t) => t._id === e.dataTransfer.getData("id")
    );

    if (task && task.status !== status && !busyId)
      quickUpdate(task, { status });
  };

  const renderTask = (task) => {
    const done = task.status === "completed";
    const busy = busyId === task._id;
    const board = view === "board";
    const priority = PRIORITY.find((p) => p.value === task.priority);
    const status = STATUS.find((s) => s.value === task.status);

    return (
      <li
        key={task._id}
        draggable={board && !busy}
        onDragStart={(e) => e.dataTransfer.setData("id", task._id)}
        className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50 ${
          board ? "cursor-grab" : "md:flex-row md:items-center"
        } ${busy ? "opacity-60" : ""}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <input
            type="checkbox"
            checked={done}
            disabled={busy}
            onChange={() =>
              quickUpdate(task, {
                status: done ? "todo" : "completed",
              })
            }
            aria-label="Mark as completed"
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-indigo-600"
          />

          <div className="min-w-0 flex-1">
            <h3
              className={`break-words font-bold text-[15px] ${
                done
                  ? "text-slate-400 line-through"
                  : "text-slate-800"
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p className="mt-1.5 line-clamp-2 break-words text-sm leading-relaxed text-slate-500">
                {task.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {task.dueDate && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    isOverdue(task)
                      ? "bg-rose-50 text-rose-600"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <FiCalendar size={12} />
                  {isOverdue(task) ? "Overdue · " : "Due · "}
                  {showDate(task.dueDate)}
                </span>
              )}

              {priority && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${priority.color}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${priority.dot}`} />
                  {priority.label} priority
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 md:border-0 md:pt-0">
          <select
            aria-label="Task status"
            value={task.status}
            disabled={busy}
            onChange={(e) =>
              quickUpdate(task, { status: e.target.value })
            }
            className={`cursor-pointer rounded-xl border-0 px-3 py-2 text-xs font-bold outline-none ring-1 ring-transparent focus:ring-indigo-300 ${colorOf(
              STATUS,
              task.status
            )}`}
          >
            <Options list={STATUS} />
          </select>

          <select
            aria-label="Task priority"
            value={task.priority}
            disabled={busy}
            onChange={(e) =>
              quickUpdate(task, { priority: e.target.value })
            }
            className={`cursor-pointer rounded-xl border-0 px-3 py-2 text-xs font-bold outline-none ring-1 ring-transparent focus:ring-indigo-300 ${colorOf(
              PRIORITY,
              task.priority
            )}`}
          >
            <Options list={PRIORITY} />
          </select>

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setEditing(task)}
              disabled={busy}
              title="Edit task"
              className="rounded-xl p-2.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
              <FiEdit2 size={16} />
            </button>

            <button
              onClick={() => setDeleting(task)}
              disabled={busy}
              title="Delete task"
              className="rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white shadow-xl shadow-indigo-200 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold">
                <FiTarget />
                Personal Productivity
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                My Tasks
              </h1>

              <p className="mt-2 max-w-md text-sm text-indigo-100 sm:text-base">
                Organize your work, track progress and get things done.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="h-2 w-36 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-300 transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="text-sm font-bold">
                  {percent}% completed
                </span>
              </div>
            </div>

            <button
              onClick={() => setEditing({})}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <FiPlus size={19} />
              Create New Task
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.key}
                onClick={() => setStatusFilter(item.key)}
                aria-pressed={statusFilter === item.key}
                className={`group relative overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg sm:p-5 ${
                  statusFilter === item.key
                    ? "border-indigo-300 ring-2 ring-indigo-500/20"
                    : "border-slate-200/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`rounded-xl p-3 ${item.light}`}>
                    <Icon className={item.iconColor} size={21} />
                  </div>

                  <FiArrowUpRight
                    className="text-slate-300 transition group-hover:text-indigo-500"
                    size={19}
                  />
                </div>

                <div className="mt-4">
                  <p className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">
                    {item.label}
                  </p>
                </div>

                <div
                  className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${item.gradient}`}
                />
              </button>
            );
          })}
        </div>

        {/* Progress card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <FiTrendingUp size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Overall Progress
                </h3>
                <p className="text-xs text-slate-400">
                  Your task completion overview
                </p>
              </div>
            </div>

            <span className="text-lg font-extrabold text-emerald-600">
              {percent}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-400">
            {count("completed")} out of {tasks.length} tasks completed
          </p>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">Manage Tasks</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Search, filter and organize your tasks
              </p>
            </div>

            <button
              onClick={fetchTasks}
              disabled={loading}
              title="Refresh tasks"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
            >
              <FiRefreshCw className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <FiSearch
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by task title or description..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} lg:w-48`}
            >
              <option value="all">All statuses</option>
              <option value="overdue">Overdue</option>
              <Options list={STATUS} />
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={`${inputClass} lg:w-44`}
            >
              <option value="all">All priorities</option>
              <Options list={PRIORITY} />
            </select>

            <div className="flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => setView("list")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  view === "list"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-500 hover:text-indigo-600"
                }`}
              >
                <FiList size={17} />
                List
              </button>

              <button
                onClick={() => setView("board")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  view === "board"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-500 hover:text-indigo-600"
                }`}
              >
                <FiGrid size={17} />
                Board
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {visible.length} of {tasks.length} tasks
            </span>
            <span className="hidden sm:block">
              {view === "board"
                ? "Drag tasks between columns"
                : "Select a task to update its status"}
            </span>
          </div>
        </div>

        {/* Task content */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center shadow-sm">
            <FiLoader className="mx-auto animate-spin text-indigo-600" size={32} />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              Loading your tasks...
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-rose-100 bg-white py-16 text-center">
            <FiAlertCircle className="mx-auto text-rose-500" size={35} />
            <p className="mt-3 text-sm font-semibold text-rose-600">
              {loadError}
            </p>
            <button
              onClick={fetchTasks}
              className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          </div>
        ) : view === "board" ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STATUS.map((col) => {
              const items = visible.filter(
                (t) => t.status === col.value
              );

              return (
                <section
                  key={col.value}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onDrop(e, col.value)}
                  className={`min-h-72 w-[290px] shrink-0 rounded-2xl border border-slate-200 bg-slate-100/80 p-3`}
                >
                  <div className={`mb-4 flex items-center justify-between rounded-xl border-t-4 bg-white px-3 py-3 shadow-sm ${col.accent}`}>
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                      <h2 className="text-sm font-extrabold text-slate-700">
                        {col.label}
                      </h2>
                    </div>

                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                      {items.length}
                    </span>
                  </div>

                  <ul className="space-y-3">
                    {items.map(renderTask)}
                  </ul>

                  {items.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 py-8 text-center">
                      <FiClipboard className="mx-auto text-slate-300" size={25} />
                      <p className="mt-2 text-xs text-slate-400">
                        Drop tasks here
                      </p>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
              <FiClipboard size={30} />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              {tasks.length
                ? "No matching tasks found"
                : "Your task list is empty"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {tasks.length
                ? "Try changing your filters or search keyword."
                : "Create your first task and start organizing your work."}
            </p>

            {!tasks.length && (
              <button
                onClick={() => setEditing({})}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
              >
                <FiPlus />
                Create First Task
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map(renderTask)}
          </ul>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editing && (
        <TaskModal
          task={editing}
          config={config}
          onSaved={onSaved}
          onClose={() => setEditing(null)}
        />
      )}

      {/* Delete Confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-gradient-to-br from-rose-500 to-red-600 p-6 text-center text-white">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <FiTrash2 size={27} />
              </div>
              <h2 className="mt-3 text-xl font-extrabold">
                Delete Task?
              </h2>
              <p className="mt-1 text-sm text-rose-100">
                This action cannot be undone.
              </p>
            </div>

            <div className="p-6">
              <p className="break-words text-center text-sm text-slate-600">
                Are you sure you want to permanently delete{" "}
                <strong className="text-slate-800">
                  "{deleting.title}"
                </strong>
                ?
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleting(null)}
                  disabled={!!busyId}
                  className={`${btnLight} flex-1`}
                >
                  Cancel
                </button>

                <button
                  onClick={deleteTask}
                  disabled={!!busyId}
                  className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {busyId ? "Deleting..." : "Delete Task"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// CREATE / EDIT MODAL
const TaskModal = ({ task, config, onSaved, onClose }) => {
  const isEdit = Boolean(task._id);

  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: task.title || "",
    description: task.description || "",
    status: task.status || "todo",
    priority: task.priority || "medium",
    startDate: toDay(task.startDate),
    dueDate: toDay(task.dueDate),
  });

  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim())
      return toast.warn("Task title is required");

    if (
      form.startDate &&
      form.dueDate &&
      form.dueDate < form.startDate
    )
      return toast.error("Due date cannot be before start date");

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      startDate: form.startDate || null,
      dueDate: form.dueDate || null,
      isCompleted: form.status === "completed",
    };

    setSaving(true);

    try {
      const { data } = isEdit
        ? await axios.put(API.update(task._id), payload, config)
        : await axios.post(API.create, payload, config);

      if (!data.success)
        return toast.error(data.message || "Unable to save task");

      onSaved(data.task || { ...task, ...payload }, isEdit);

      toast.success(
        isEdit ? "Task updated successfully" : "Task created successfully"
      );

      onClose();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const bind = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    className: inputClass,
  });

  const field = (label, control, icon) => (
    <label className="block text-sm font-bold text-slate-700">
      <span className="mb-2 flex items-center gap-2">
        {icon && <span className="text-indigo-500">{icon}</span>}
        {label}
      </span>
      {control}
    </label>
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        onSubmit={onSubmit}
        className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-6 py-6 text-white sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full border-[20px] border-white/10" />

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/20 p-3">
                {isEdit ? <FiEdit2 size={22} /> : <FiPlus size={22} />}
              </div>

              <div>
                <h2 className="text-xl font-extrabold">
                  {isEdit ? "Edit Task" : "Create New Task"}
                </h2>
                <p className="mt-1 text-xs text-indigo-100">
                  {isEdit
                    ? "Update your task information"
                    : "Add a new task to your workspace"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close"
              className="rounded-xl bg-white/15 p-2.5 text-white transition hover:bg-white/25"
            >
              <FiX size={21} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-5 p-5 sm:p-8">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            {field(
              "Task Title *",
              <input
                {...bind("title")}
                maxLength={200}
                autoFocus
                required
                placeholder="What needs to be done?"
                className="w-full rounded-xl border border-indigo-100 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />,
              <FiClipboard />
            )}
          </div>

          {field(
            "Description",
            <textarea
              {...bind("description")}
              rows={3}
              maxLength={10000}
              placeholder="Add more details about this task..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
            />,
            <FiList />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {field(
              "Task Status",
              <select {...bind("status")}>
                <Options list={STATUS} />
              </select>,
              <FiTarget />
            )}

            {field(
              "Priority Level",
              <select {...bind("priority")}>
                <Options list={PRIORITY} />
              </select>,
              <FiFlag />
            )}

            {field(
              "Start Date",
              <input type="date" {...bind("startDate")} />,
              <FiCalendar />
            )}

            {field(
              "Due Date",
              <input
                type="date"
                {...bind("dueDate")}
                min={form.startDate || undefined}
              />,
              <FiClock />
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={btnLight}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <FiLoader className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {isEdit ? <FiCheckCircle /> : <FiPlus />}
                  {isEdit ? "Save Changes" : "Create Task"}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Todo;
