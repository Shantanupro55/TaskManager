import { useEffect, useState, type FormEvent } from "react";
import api from "./api";

type Task = {
  id: number;
  title: string;
  description: string;
  status: "todo" | "doing" | "done";
  due_date: string | null;
};

type Props = { onLogout: () => void };

export default function Tasks({ onLogout }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks/");
      setTasks(res.data.results);
    } catch {
      setError("Could not load tasks. Please log in again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks/", { title, description, status: "todo" });
      setTitle("");
      setDescription("");
      loadTasks();
    } catch {
      setError("Title must be at least 3 characters.");
    }
  };

  const changeStatus = async (id: number, status: string) => {
    await api.patch(`/tasks/${id}/`, { status });
    loadTasks();
  };

  const deleteTask = async (id: number) => {
    await api.delete(`/tasks/${id}/`);
    loadTasks();
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-600">My Tasks</h1>
          <button onClick={onLogout} className="bg-slate-700 text-white px-3 py-1 rounded">
            Log out
          </button>
        </div>

        <form onSubmit={addTask} className="bg-white p-4 rounded shadow space-y-3 mb-6">
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Add task
          </button>
        </form>

        {loading && <p>Loading...</p>}
        {!loading && tasks.length === 0 && <p className="text-slate-500">No tasks yet.</p>}

        <ul className="space-y-3">
          {tasks.map((t) => (
            <li key={t.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
              <div>
                <p className={`font-semibold ${t.status === "done" ? "line-through text-slate-400" : ""}`}>
                  {t.title}
                </p>
                <p className="text-sm text-slate-500">{t.description}</p>
              </div>
              <div className="flex gap-2 items-center">
                <select
                  className="border rounded px-2 py-1"
                  value={t.status}
                  onChange={(e) => changeStatus(t.id, e.target.value)}
                >
                  <option value="todo">To do</option>
                  <option value="doing">In progress</option>
                  <option value="done">Done</option>
                </select>
                <button
                  onClick={() => deleteTask(t.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}