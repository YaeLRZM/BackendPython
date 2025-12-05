import React, { useState, type JSX } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage(): JSX.Element {
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validación simple
    if (!username.trim()) {
      setError("Por favor ingresa un número de control.");
      return;
    }

    // --- LOGICA DE REDIRECCIÓN ---
    // Redirigimos a la página de recomendaciones.
    // Pasamos el 'noControl' mediante el estado del router.
    navigate("/RecomendacionesPage", { 
      state: { noControl: username } 
    });
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={logoWrapStyle}>
          {/* Ajusta la ruta de la imagen si es necesario */}
          <img
            src="/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            alt="Logo ITO"
            style={logoStyle}
            width={260}
            height={260}
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>
            <span style={inputIcon}>👤</span>
            <input
              placeholder="NO_CONTROL"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
              aria-label="usuario"
            />
          </label>
          
          {error && <div style={errorStyle}>{error}</div>}

          <button type="submit" style={buttonStyle}>
            RECOMENDACION
          </button>

        </form>
      </div>
    </div>
  );
}

// --- Estilos ---
const containerStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background:
    "radial-gradient(circle at 6% 92%, rgba(211,91,43,1) 0%, rgba(211,91,43,0.0) 30%), radial-gradient(circle at 94% 8%, rgba(211,91,43,1) 0%, rgba(211,91,43,0.0) 30%), #111",
  padding: "40px",
};

const cardStyle: React.CSSProperties = {
  width: 460,
  maxWidth: "95%",
  background: "transparent",
  color: "#fff",
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  gap: 20,
};

const logoWrapStyle: React.CSSProperties = {
  marginBottom: 2,
  display: "flex",
  justifyContent: "center",
};

const logoStyle: React.CSSProperties = {
  display: "block",
  filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.6))",
};

const formStyle: React.CSSProperties = {
  width: "100%",
  display: "flex",
  flexDirection: "column" as const,
  gap: 12,
  alignItems: "center",
};

const labelStyle: React.CSSProperties = {
  width: "80%",
  display: "flex",
  alignItems: "center",
  gap: 8,
  border: "1px solid rgba(255,255,255,0.25)",
  padding: "10px 12px",
  borderRadius: 6,
  background: "rgba(255,255,255,0.02)",
};

const inputIcon: React.CSSProperties = {
  opacity: 0.9,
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
  fontWeight: 600,
  letterSpacing: 0.5,
};

const buttonStyle: React.CSSProperties = {
  width: "60%",
  padding: "10px 16px",
  borderRadius: 6,
  border: "none",
  cursor: "pointer",
  background: "#ffffff",
  color: "#1b2b4a",
  fontWeight: 800,
  boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
  marginTop: 6,
  textTransform: "uppercase" as const,
};

const errorStyle: React.CSSProperties = {
  color: "#ffb4b4",
  background: "rgba(255,0,0,0.06)",
  padding: "8px 10px",
  borderRadius: 6,
  width: "80%",
  textAlign: "center" as const,
};