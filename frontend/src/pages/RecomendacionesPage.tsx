import React, { useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

type Book = {
  codigo: string;
  nombre: string;
  autor: string;
  editorial: string;
  color: string;
  ficha: string;
  estado: "Ocupado" | "Libre";
};

const mockBooks: Book[] = [
  {
    codigo: "AS21345",
    nombre: "Quimica",
    autor: "Rodriguez",
    editorial: "Planeta",
    color: "Rojo",
    ficha: "Libro de ...",
    estado: "Ocupado",
  },
  {
    codigo: "DSS235",
    nombre: "Calculo I",
    autor: "Martinez",
    editorial: "Planeta",
    color: "Azul",
    ficha: "Libro de ...",
    estado: "Libre",
  },
];

export default function RecomendacionesPage(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();

  // --- CAMBIO: Obtener el número de control desde el estado de navegación ---
  // Si no viene nada (acceso directo por URL), mostramos un fallback.
  const noControl = location.state?.noControl || "Invitado";

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<keyof Book | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const books = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = mockBooks.filter((b) => {
      if (!q) return true;
      return (
        b.codigo.toLowerCase().includes(q) ||
        b.nombre.toLowerCase().includes(q) ||
        b.autor.toLowerCase().includes(q) ||
        b.editorial.toLowerCase().includes(q)
      );
    });

    if (sortBy) {
      list = [...list].sort((a, b) => {
        const va = String(a[sortBy]).toLowerCase();
        const vb = String(b[sortBy]).toLowerCase();
        if (va < vb) return sortAsc ? -1 : 1;
        if (va > vb) return sortAsc ? 1 : -1;
        return 0;
      });
    }

    return list;
  }, [query, sortBy, sortAsc]);

  function handleSort(col: keyof Book) {
    if (sortBy === col) setSortAsc(!sortAsc);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  }

  // -> Cambiado: Ya no borra localStorage, solo redirige
  function handleLogout() {
    navigate("/loginrecomendaciones"); // Regresa al Login
  }

  return (
    <div style={container}>
      <header style={header}>
        <div style={headerLeft}>
          <img
            src="/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png"
            alt="logo"
            style={logo}
            // Fallback por si la imagen no carga
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        </div>

        <div style={headerCenter}>
          <h2 style={title}>Recomendación de Libros</h2>

          <div style={searchWrap}>
            <span style={searchIcon}>🔎</span>
            <input
              placeholder="Buscar por código, libro, autor o editorial..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={searchInput}
            />
          </div>
        </div>

        <div style={headerRight}>
          <div style={userInfo}>
            <div style={{ textAlign: "right", fontSize: 12, color: "#ddd" }}>
              {/* --- CAMBIO: Mostrar el número de control aquí --- */}
              <div style={{ fontWeight: "bold", color: "#fff" }}>{noControl}</div>
              <div style={{ opacity: 0.8, fontSize: 11 }}>
                {new Date().toLocaleDateString()}
              </div>
            </div>
            <button onClick={handleLogout} style={iconButton} title="Cerrar sesión">
              ⤴️
            </button>
          </div>
        </div>
      </header>

      <main style={container}>
        <div style={tableWrap}>
          <div style={tableHeaderRow}>
            <div style={th("10%")} onClick={() => handleSort("codigo")}>
              Código <span style={caret}>{sortBy === "codigo" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
            <div style={th("22%")} onClick={() => handleSort("nombre")}>
              Nombre del libro <span style={caret}>{sortBy === "nombre" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
            <div style={th("14%")} onClick={() => handleSort("autor")}>
              Autor <span style={caret}>{sortBy === "autor" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
            <div style={th("14%")} onClick={() => handleSort("editorial")}>
              Editorial <span style={caret}>{sortBy === "editorial" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
            <div style={th("10%")} onClick={() => handleSort("color")}>
              Color de banda <span style={caret}>{sortBy === "color" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
            <div style={th("18%")}>Ficha bibliográfica</div>
            <div style={th("12%")} onClick={() => handleSort("estado")}>
              Estado <span style={caret}>{sortBy === "estado" ? (sortAsc ? "▲" : "▼") : "↕"}</span>
            </div>
          </div>

          <div>
            {books.length === 0 && <div style={noRows}>No se encontraron libros.</div>}

            {books.map((b, i) => (
              <div key={b.codigo} style={row(i)}>
                <div style={td("10%")}>{b.codigo}</div>
                <div style={td("22%")}>{b.nombre}</div>
                <div style={td("14%")}>{b.autor}</div>
                <div style={td("14%")}>{b.editorial}</div>
                <div style={td("10%")}>
                  <span style={{ ...chip, background: b.color.toLowerCase() === "rojo" ? "#e55934" : "#2b6cff" }}>
                    {b.color}
                  </span>
                </div>
                <div style={td("18%")}>{b.ficha}</div>
                <div style={td("12%")}>
                  <span style={{ ...statusBadge, background: b.estado === "Libre" ? "rgba(40,167,69,0.15)" : "rgba(220,53,69,0.08)", color: b.estado === "Libre" ? "#28a745" : "#dc3545" }}>
                    {b.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

// ---------- estilos inline ----------
const container: React.CSSProperties = {
  minHeight: "100vh",
  // Fondo negro con formas naranja sutiles
  background:
    "radial-gradient(circle at 6% 94%, rgba(211,91,43,0.95) 0%, rgba(211,91,43,0.0) 28%), radial-gradient(circle at 94% 6%, rgba(211,91,43,0.95) 0%, rgba(211,91,43,0.0) 28%), #0c0c0c",
  padding: 18,
  boxSizing: "border-box",
  fontFamily: "Inter, Arial, sans-serif",
  color: "#fff",
};

const header: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "10px 14px",
  background: "rgba(0,0,0,0.55)", 
  borderRadius: 8,
  boxShadow: "0 2px 8px rgba(0,0,0,0.6)",
  marginBottom: 14,
};

const headerLeft: React.CSSProperties = {
  width: 60,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const logo: React.CSSProperties = {
  width: 48,
  height: 48,
  objectFit: "contain",
  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.6))",
};

const headerCenter: React.CSSProperties = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: 8,
  alignItems: "center",
};

const title: React.CSSProperties = {
  margin: 0,
  fontSize: 16,
  color: "#fff",
  fontWeight: 600,
};

const searchWrap: React.CSSProperties = {
  width: "86%",
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "8px 12px",
  background: "rgba(255,255,255,0.06)",
  borderRadius: 24,
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.02)",
};

const searchIcon: React.CSSProperties = {
  fontSize: 16,
  opacity: 0.9,
  color: "#fff",
};

const searchInput: React.CSSProperties = {
  flex: 1,
  border: "none",
  outline: "none",
  background: "transparent",
  fontSize: 13,
  color: "#fff",
};

const headerRight: React.CSSProperties = {
  width: 170,
  display: "flex",
  justifyContent: "flex-end",
};

const userInfo: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  color: "#ddd",
};

const iconButton: React.CSSProperties = {
  border: "none",
  background: "transparent",
  cursor: "pointer",
  fontSize: 18,
  padding: 6,
  color: "#fff",
};

// tabla
const tableWrap: React.CSSProperties = {
  // ANTES: background: "rgba(255,255,255,0.02)",
  
  // AHORA (Prueba con 0.10 o 0.15 para que se note más):
  background: "rgba(255,255,255, 0.15)", 

  borderRadius: 8,
  minHeight: 420,
  boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
  overflow: "hidden",
  border: "1px solid rgba(255,255,255,0.03)",
};

const tableHeaderRow: React.CSSProperties = {
  display: "flex",
  gap: 0,
  alignItems: "center",
  padding: "10px 12px",
  borderBottom: "1px solid rgba(255,255,255,0.03)",
  background: "rgba(255,255,255,0.01)",
  fontSize: 12,
  color: "#ddd",
  fontWeight: 700,
};

const th = (w: string): React.CSSProperties => ({
  width: w,
  padding: "6px 8px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 6,
});

const caret: React.CSSProperties = {
  fontSize: 11,
  opacity: 0.8,
  marginLeft: 6,
};

const row = (idx: number): React.CSSProperties => ({
  display: "flex",
  alignItems: "center",
  padding: "10px 12px",
  background: idx % 2 === 0 ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.01)",
  borderBottom: "1px solid rgba(255,255,255,0.02)",
  fontSize: 13,
  color: "#ddd",
});

const td = (w: string): React.CSSProperties => ({
  width: w,
  padding: "6px 8px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const chip: React.CSSProperties = {
  display: "inline-block",
  padding: "4px 8px",
  borderRadius: 999,
  color: "#fff",
  fontSize: 12,
  fontWeight: 700,
  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
};

const statusBadge: React.CSSProperties = {
  display: "inline-block",
  padding: "6px 10px",
  borderRadius: 6,
  fontWeight: 700,
  fontSize: 12,
};

const noRows: React.CSSProperties = {
  padding: 28,
  textAlign: "center",
  color: "rgba(255,255,255,0.55)",
};