type Props = {};
import ScannerQR from "../components/ScannerQR";
import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";

type Student = {
  NUM_CONTROL: number;
  NOMBRE: string;
  CARRERA: string;
  SEMESTRE: string;
  ESTATUS: number;
  FECHA_INGRESO: string;
};

function RegistroEntradas({}: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiBase = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000";

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(fetchStudents, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  async function fetchStudents() {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Usuario no autenticado");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/getStudents`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Error ${res.status}`);
      }

      const data = await res.json();
      const list: Student[] = Array.isArray(data) ? data : [];
      setStudents(list);
    } catch (e: any) {
      setError(e?.message || "Error cargando alumnos");
    } finally {
      setLoading(false);
    }
  }

  function exportToExcel() {
    if (students.length === 0) {
      alert("No hay datos para exportar");
      return;
    }

    const data = students.map((s) => ({
      "Número de Control": s.NUM_CONTROL,
      Nombre: s.NOMBRE,
      Carrera: s.CARRERA,
      Semestre: s.SEMESTRE,
      Estatus: s.ESTATUS,
      "Fecha de Ingreso": new Date(s.FECHA_INGRESO).toLocaleDateString("es-MX"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Alumnos");

    const fileName = `Registro_Entradas_${new Date()
      .toLocaleDateString("es-MX")
      .replace(/\//g, "-")}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={logoWrapStyle}>
          <img
            src="public/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            width={220}
            height={220}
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

        <div style={{ width: "100%", marginTop: 32 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h3 style={{ color: "#e5e7eb", margin: 0 }}>
              Alumnos con Registro Reciente
            </h3>
            <button
              onClick={exportToExcel}
              disabled={students.length === 0}
              style={{
                padding: "8px 16px",
                borderRadius: 6,
                background: students.length === 0 ? "#4b5563" : "#16a34a",
                color: "#fff",
                border: "none",
                fontWeight: 600,
                cursor: students.length === 0 ? "not-allowed" : "pointer",
                fontSize: 14,
              }}
            >
              Exportar a Excel
            </button>
          </div>
          {loading ? (
            <div style={{ color: "#cbd5e1", fontSize: 14 }}>
              Cargando alumnos...
            </div>
          ) : error ? (
            <div style={{ color: "#ffb4b4", fontSize: 14 }}>{error}</div>
          ) : students.length === 0 ? (
            <div style={{ color: "#9ca3af", fontSize: 14 }}>
              No hay registros recientes
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr style={headerRowStyle}>
                    <th style={thStyle}>Núm. Control</th>
                    <th style={thStyle}>Nombre</th>
                    <th style={thStyle}>Carrera</th>
                    <th style={thStyle}>Semestre</th>
                    <th style={thStyle}>Fecha Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.NUM_CONTROL} style={rowStyle}>
                      <td style={tdStyle}>{s.NUM_CONTROL}</td>
                      <td style={tdStyle}>{s.NOMBRE}</td>
                      <td style={tdStyle}>{s.CARRERA}</td>
                      <td style={tdStyle}>{s.SEMESTRE}</td>
                      <td style={tdStyle}>
                        {new Date(s.FECHA_INGRESO).toLocaleDateString("es-MX")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 14,
  background: "rgba(0, 0, 0, 0.3)",
  borderRadius: 8,
  overflow: "hidden",
};

const headerRowStyle: React.CSSProperties = {
  textAlign: "left",
  borderBottom: "1px solid rgba(255,255,255,0.1)",
};

const thStyle: React.CSSProperties = {
  padding: "8px 12px",
  color: "#cbd5e1",
  fontWeight: 600,
};

const rowStyle: React.CSSProperties = {
  borderBottom: "1px solid rgba(255,255,255,0.05)",
};

const tdStyle: React.CSSProperties = {
  padding: "8px 12px",
  color: "#e5e7eb",
};
