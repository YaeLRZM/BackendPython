import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "12px 20px",
  background: "#0f1720",
  color: "#fff",
  borderBottom: "1px solid rgba(255,255,255,0.04)",
};

const tabsStyle: React.CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "center",
};

const tabLink = (active: boolean): React.CSSProperties => ({
  color: active ? "#fff" : "#cbd5e1",
  padding: "8px 12px",
  borderRadius: 6,
  textDecoration: "none",
  background: active ? "rgba(255,255,255,0.06)" : "transparent",
  fontWeight: 600,
});

const logoStyle: React.CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "center",
};

export default function AdminLayout(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0b0c0f" }}>
      <header style={headerStyle}>
        <div style={logoStyle}>
          <img
            src="/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            alt="logo"
            width={36}
            height={36}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontWeight: 700 }}>Panel Admin</span>
            <small style={{ color: "#9ca3af" }}>Instituto</small>
          </div>
        </div>

        <nav style={tabsStyle}>
          <Link
            to="/dashboard/statsEntradas"
            style={tabLink(location.pathname === "/dashboard/statsEntradas")}
          >
            Estadísticas de entradas
          </Link>
          <Link
            to="/dashboard/users"
            style={tabLink(location.pathname.startsWith("/dashboard/users"))}
          >
            Administrar Usuarios
          </Link>
        </nav>

        <div>
          <button
            onClick={handleLogout}
            style={{
              background: "#ef4444",
              color: "#fff",
              border: "none",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <main style={{ padding: 20 }}>
        <Outlet />
      </main>
    </div>
  );
}
