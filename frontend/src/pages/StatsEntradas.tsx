import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

// Definición de tipos
type Entrada = {
  NUM_CONTROL?: number;
  NOMBRE?: string;
  CARRERA?: string;
  Carrera?: string;
  carrera?: string;
  SEMESTRE?: string;
  ESTATUS?: number;
  FECHA_INGRESO?: string;
  [key: string]: any;
};

type ChartData = {
  name: string;
  entradas: number;
};

// URL de tu Backend
const apiBase = "http://127.0.0.1:5000";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884d8",
  "#82ca9d",
  "#ff7300",
  "#387908",
];

// Datos falsos para cuando falla la conexión
const MOCK_DATA: Entrada[] = [
  {
    NUM_CONTROL: 1,
    NOMBRE: "Juan",
    CARRERA: "Sistemas",
    SEMESTRE: "7",
    ESTATUS: 1,
    FECHA_INGRESO: "2025-12-01",
  },
  {
    NUM_CONTROL: 2,
    NOMBRE: "Ana",
    CARRERA: "Ingeniería Civil",
    SEMESTRE: "5",
    ESTATUS: 1,
    FECHA_INGRESO: "2021-08-25",
  },
  {
    NUM_CONTROL: 3,
    NOMBRE: "Raul",
    CARRERA: "Eléctrica",
    SEMESTRE: "7",
    ESTATUS: 1,
    FECHA_INGRESO: "2022-08-09",
  },
  {
    NUM_CONTROL: 4,
    NOMBRE: "Yael",
    CARRERA: "Sistemas",
    SEMESTRE: "7",
    ESTATUS: 1,
    FECHA_INGRESO: "2025-12-01",
  },
  {
    NUM_CONTROL: 5,
    NOMBRE: "Maria",
    CARRERA: "Gestión",
    SEMESTRE: "3",
    ESTATUS: 1,
    FECHA_INGRESO: "2023-01-10",
  },
  {
    NUM_CONTROL: 6,
    NOMBRE: "Luis",
    CARRERA: "Ingeniería Civil",
    SEMESTRE: "8",
    ESTATUS: 1,
    FECHA_INGRESO: "2020-08-15",
  },
];

export default function StatsEntradas() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const processData = (rawData: Entrada[]) => {
    const counts: Record<string, number> = {};

    console.log(`✅ Procesando ${rawData.length} registros válidos...`);

    rawData.forEach((item) => {
      // 1. OBTENCIÓN
      const nombreCrudo =
        item.CARRERA || item.Carrera || item.carrera || "Sin Asignar";

      const etiqueta = String(nombreCrudo).trim();

      // 3. CONTEO DINÁMICO
      if (counts[etiqueta]) {
        counts[etiqueta] += 1;
      } else {
        counts[etiqueta] = 1;
      }
    });

    // 4. TRANSFORMACIÓN
    const chartData: ChartData[] = Object.keys(counts).map((key) => ({
      name: key,
      entradas: counts[key],
    }));

    chartData.sort((a, b) => b.entradas - a.entradas);
    setData(chartData);
  };

  const fetchData = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      console.warn("No se encontró token, usando modo demo.");
      processData(MOCK_DATA);
      setIsDemo(true);
      setError("Usuario no autenticado (Falta Token). Mostrando demo.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/getEntradasCarrera`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error("Tu sesión ha expirado o no tienes permisos.");
        }
        throw new Error(`Error del servidor: ${res.status}`);
      }

      const rawData = await res.json();
      console.log("📡 RESPUESTA ORIGINAL:", rawData);

      let listaEntradas: Entrada[] = [];

      // --- LÓGICA DE EXTRACCIÓN MEJORADA ---
      if (Array.isArray(rawData)) {
        // Caso detectado: [{Entradas: [...]}, 200]
        if (
          rawData.length > 0 &&
          rawData[0]?.Entradas &&
          Array.isArray(rawData[0].Entradas)
        ) {
          console.log("📦 Detectada estructura envuelta en [0].Entradas");
          listaEntradas = rawData[0].Entradas;
        }
        // Caso: [{...}, {...}] (Array plano directo)
        else {
          // Filtramos para evitar leer el "200" como un alumno
          listaEntradas = rawData.filter(
            (item: any) =>
              typeof item === "object" &&
              item !== null &&
              (item.CARRERA || item.Carrera || item.carrera || item.NUM_CONTROL)
          );
        }
      } else if (rawData && typeof rawData === "object") {
        // Caso: { Entradas: [...] }
        if (rawData.Entradas && Array.isArray(rawData.Entradas)) {
          listaEntradas = rawData.Entradas;
        } else {
          // Caso objeto único o desconocido, intentamos meterlo en array si parece un alumno
          listaEntradas = [rawData];
        }
      }

      if (listaEntradas.length === 0) {
        console.warn("⚠️ La lista final a procesar está vacía.");
      }

      processData(listaEntradas);
      setIsDemo(false);
      setError(null);
    } catch (err: any) {
      console.warn("Error conectando a API:", err);
      processData(MOCK_DATA);
      setIsDemo(true);
      setError(err.message || "No se pudo conectar al servidor.");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div style={{ ...containerStyle, color: "white" }}>Cargando...</div>;

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Entradas por Carrera</h2>

      {isDemo && <div style={warningStyle}>⚠️ Modo Offline: {error}</div>}

      <div style={chartWrapperStyle}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#444"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              stroke="#fff"
              angle={-25}
              textAnchor="end"
              interval={0}
              tick={{ fontSize: 12 }}
              height={60}
            />
            <YAxis stroke="#fff" allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#333",
                border: "1px solid #555",
                color: "#fff",
              }}
              cursor={{ fill: "rgba(255,255,255,0.1)" }}
            />
            <Legend
              verticalAlign="top"
              wrapperStyle={{ paddingBottom: "10px" }}
            />
            <Bar
              dataKey="entradas"
              name="Alumnos"
              fill="#8884d8"
              radius={[4, 4, 0, 0]}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// --- ESTILOS ---

const containerStyle: React.CSSProperties = {
  width: "100%",
  padding: "20px",
  background: "#1e1e1e",
  borderRadius: "8px",
  color: "#fff",
  boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
};

const titleStyle: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "20px",
  fontSize: "1.5rem",
  fontWeight: "600",
};

const chartWrapperStyle: React.CSSProperties = {
  width: "100%",
  height: "400px",
};

const warningStyle: React.CSSProperties = {
  background: "rgba(255, 193, 7, 0.15)",
  color: "#ffd54f",
  padding: "10px",
  borderRadius: "4px",
  marginBottom: "20px",
  fontSize: "0.9rem",
  textAlign: "center",
  border: "1px solid rgba(255, 193, 7, 0.3)",
};
