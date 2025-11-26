type Props = {};
import ScannerQR from "../components/ScannerQR";
import React from "react";

function RegistroEntradas({}: Props) {
  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={logoWrapStyle}>
          <img
            src="public/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            width={220}
            height={120}
            alt="logo"
          />
        </div>

        <h2 style={{ margin: 0 }}>Registro de Entradas</h2>
        <p style={{ color: "#ddd", marginTop: 4 }}>
          Apunta el QR al lector para registrar la entrada.
        </p>

        <div style={{ width: "100%", marginTop: 12 }}>
          <ScannerQR />
        </div>
      </div>
    </div>
  );
}

export default RegistroEntradas;

// Reuse styles from Login for consistent visual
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
  width: 720,
  maxWidth: "95%",
  background: "transparent",
  color: "#fff",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 12,
  padding: 18,
  borderRadius: 8,
};

const logoWrapStyle: React.CSSProperties = {
  marginBottom: 2,
};
