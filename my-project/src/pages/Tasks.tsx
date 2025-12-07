import { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

interface Task {
  id: string;
  title: string;
}

export default function Tasks() {
  const nav = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");

  const load = async () => {
    const res = await api.get("/task");
    setTasks(res.data);
  };

  const create = async () => {
    if (!title.trim()) return;
    await api.post("/task", { title });
    setTitle("");
    load();
  };

  const remove = async (id: string) => {
    await api.delete(`/task/${id}`);
    load();
  };

  const logout = () => {
    localStorage.removeItem("token");
    nav("/");
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Tasks</h1>
        <button
          onClick={logout}
          className="bg-red-600 text-white px-4 py-1 rounded"
        >
          Logout
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          className="flex-1 p-2 border rounded"
          placeholder="New Task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button onClick={create} className="bg-blue-600 text-white px-4 rounded">
          Add
        </button>
      </div>

      <ul className="space-y-2">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="flex justify-between bg-gray-100 p-3 rounded shadow"
          >
            {t.title}
            <button
              onClick={() => remove(t.id)}
              className="text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
