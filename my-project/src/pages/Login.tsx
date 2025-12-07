import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [username, setusername] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const form = new FormData();
    form.append("username", username);   // OAuth2 requires "username"
    form.append("password", password);

    try {
      const res = await api.post("/login", form);
      localStorage.setItem("token", res.data.access_token);
      nav("/tasks");
    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={submit}
        className="bg-white p-6 rounded-xl shadow-lg w-80 space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">Login</h1>

        <input
          className="w-full p-2 border rounded"
          placeholder="username"
          type="username"
          onChange={(e) => setusername(e.target.value)}
        />

        <input
          className="w-full p-2 border rounded"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Login
        </button>

        <button
          type="button"
          onClick={() => nav("/register")}
          className="w-full text-blue-600"
        >
          Create Account →
        </button>
      </form>
    </div>
  );
}
