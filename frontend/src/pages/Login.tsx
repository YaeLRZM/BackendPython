import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const apiBase = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000";

export default function LoginPage(): JSX.Element {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const json = `{
  "usuario": "ADMIN",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmcmVzaCI6ZmFsc2UsImlhdCI6MTc2MzUyMjI5NywianRpIjoiMjQ4ODVhZWQtYmJkOC00NjQ3LWFiYmYtZmFmODYwOWJhZmU1IiwidHlwZSI6ImFjY2VzcyIsInN1YiI6IkFETUlOIiwibmJmIjoxNzYzNTIyMjk3LCJjc3JmIjoiMjQ2YThkNmUtZmE4NS00MWQ0LWIzY2YtYmYyOTgwMzFkODkyIiwiZXhwIjoxNzYzNTIzMTk3LCJyb2wiOiJBRE1JTiJ9.aBWO8lZsSxE1vBgGwl8c1KfblxdFrptxwb3c-xStRx8",
  "rol": "ADMIN",
  "fecha_expiracion": "2025-11-19T03:33:17.634504Z"
}`;
      const res = JSON.parse(json);
      /*const res = await fetch(`${apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });*/
      console.log(res);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          (data && (data.message || data.error)) || `Error ${res.status}`;
        throw new Error(msg);
      }

      // If the API returns a token, save it (adjust to your API shape)
      if (data?.token) {
        localStorage.setItem("token", data.token);
      }
      const userInfo = {
        usuario: data?.usuario ?? username,
        rol: data?.rol ?? "USER",
        fecha_expiracion: data?.fecha_expiracion ?? null,
      };
      localStorage.setItem("user", JSON.stringify(userInfo));

      // Redirect to home or dashboard
      const role = (userInfo.rol || "").toUpperCase();
      if (role === "ADMIN") navigate("/StatsEntradas");
      else if (role === "ALUMNO-SERVICIO") navigate("/RegistroEntradas");
      else if (role === "ALUMNO") navigate("/Recomendaciones");
      else navigate("/");
    } catch (err: any) {
      setError(err?.message || "Error de inicio de sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={logoWrapStyle}>
          <img
            src="public/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            width="300"
            height="300"
          ></img>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>
            <span style={inputIcon}>👤</span>
            <input
              placeholder="USUARIO"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
            />
          </label>

          <label style={labelStyle}>
            <span style={inputIcon}>🔒</span>
            <input
              placeholder="CONTRASEÑA"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
            />
          </label>

          {error && <div style={errorStyle}>{error}</div>}

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? "Cargando..." : "INICIAR SESIÓN"}
          </button>

          <a style={forgotStyle} href="#" onClick={(e) => e.preventDefault()}>
            Olvidaste tu contraseña?
          </a>
        </form>
      </div>
    </div>
  );
}

// --- Styles (inline for simplicity) ---
const containerStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background:
    "radial-gradient(circle at 10% 90%, #d35b2b 0%, transparent 30%), radial-gradient(circle at 90% 10%, #d35b2b 0%, transparent 30%), #111",
  padding: "40px",
};

const cardStyle: React.CSSProperties = {
  width: 420,
  maxWidth: "95%",
  background: "transparent",
  color: "#fff",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 20,
};

const logoWrapStyle: React.CSSProperties = {
  marginBottom: 4,
};

const formStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: 12,
  alignItems: "center",
};

const labelStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: 8,
  border: "1px solid rgba(255,255,255,0.25)",
  padding: "10px 12px",
  borderRadius: 6,
  background: "rgba(255,255,255,0.02)",
};

const inputIcon: React.CSSProperties = {
  opacity: 0.85,
  width: 28,
  textAlign: "center",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  background: "transparent",
  border: "none",
  outline: "none",
  color: "#fff",
  fontSize: 14,
};

const buttonStyle: React.CSSProperties = {
  width: "60%",
  padding: "10px 16px",
  borderRadius: 6,
  border: "none",
  cursor: "pointer",
  background: "#2b6cff",
  color: "#fff",
  fontWeight: 700,
  boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
  marginTop: 6,
};

const forgotStyle: React.CSSProperties = {
  color: "#ddd",
  fontSize: 13,
  marginTop: 8,
  textDecoration: "underline",
  opacity: 0.9,
};

const errorStyle: React.CSSProperties = {
  color: "#ffb4b4",
  background: "rgba(255,0,0,0.06)",
  padding: "8px 10px",
  borderRadius: 6,
  width: "100%",
  textAlign: "center",
};
