import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";
import IssueFormPage from "./pages/IssueFormPage";
import IssueDetailPage from "./pages/IssueDetailPage";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/student" element={<ProtectedRoute role="STUDENT" />}>
            <Route index element={<StudentDashboard />} />
            <Route path="new" element={<IssueFormPage />} />
            <Route path="issues/:id" element={<IssueDetailPage />} />
            <Route path="issues/:id/edit" element={<IssueFormPage />} />
          </Route>
          <Route path="/admin" element={<ProtectedRoute role="ADMIN" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="issues/:id" element={<IssueDetailPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
