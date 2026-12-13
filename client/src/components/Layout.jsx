import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const home = user?.role === "ADMIN" ? "/admin" : "/student";

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to={home}>CampusFix</Link>
        <nav className="nav">
          <NavLink to={home}>{user?.role === "ADMIN" ? "Dashboard" : "My issues"}</NavLink>
          {user?.role === "STUDENT" && <NavLink to="/student/new">Report issue</NavLink>}
        </nav>
        <div className="account">
          <span>{user?.name}</span>
          <button type="button" className="button secondary" onClick={logout}>Logout</button>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
