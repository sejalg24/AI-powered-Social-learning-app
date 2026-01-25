import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
export default function Login() {
  const nav = useNavigate();
  const [username, setusername] = useState("");
  const [password, setPassword] = useState("");
 const { setUser } = useAuth();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
   
    const form = new FormData();
    form.append("username", username);
    form.append("password", password);

    try {
      const res = await api.post("/login", form);
      localStorage.setItem("token", res.data.access_token);
     
       const me = await api.get("/me"); 
  setUser(me.data);
  
      nav("/home");
    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    // Vibrant Gradient Background
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
      
      {/* Glassmorphism Card */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden">
        
        <div className="p-8">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Welcome Back
            </h1>
            <p className="text-gray-500 mt-2">Please enter your details to sign in</p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="Enter your username"
                type="text"
                onChange={(e) => setusername(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                type="password"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg shadow-lg shadow-indigo-200 transition-all transform active:scale-[0.98]">
              Sign In
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => nav("/register")}
                className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
        
      </div>
    </div>
  );
}