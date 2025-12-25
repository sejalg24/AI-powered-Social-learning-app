import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import Feed from "./pages/Feed.tsx"; 
import UserProfilePage from "./pages/Profile.tsx";
import type { JSX } from "react"
import AppLayout from "./AppLayout.tsx"
import Task from "./pages/Task.tsx";

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <AppLayout>
              <Feed />
              </AppLayout>
            </ProtectedRoute>
          }
        />
     
       <Route
          path="user/:user_name"
          element={
            <ProtectedRoute>
              <AppLayout>
              <UserProfilePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

          <Route
          path="/:id"
          element={
            <ProtectedRoute>
              <AppLayout>
              <Task/>
              </AppLayout>
            </ProtectedRoute>
          }
        />

      </Routes>

      
    </BrowserRouter>
  );
}
