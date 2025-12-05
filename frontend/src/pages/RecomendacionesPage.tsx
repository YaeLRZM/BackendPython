import React, { useMemo, useState, useEffect, type JSX } from "react";
import { useNavigate, useLocation } from "react-router-dom";

type Book = {
  codigo: string;
  nombre: string;
  autor: string;
  editorial: string;
  ficha: string;          // Score visible en la tabla
  ficha_texto: string;    // Texto completo para el modal
  estado: "Ocupado" | "Libre";
};

export default function RecomendacionesPage(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const noControl = location.state?.noControl || "Invitado";

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<keyof Book | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  // --- LÓGICA DE CARGA HÍBRIDA ---
  const loadBooks = async (searchTerm: string = "") => {
    try {
      setLoading(true); setError(null);
      let url = "";

      if (searchTerm.trim() === "") {
        url = "http://127.0.0.1:8000/catalog?limit=50";
      } else {
        url = `http://127.0.0.1:8000/search_magic?query=${encodeURIComponent(searchTerm)}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error("Error conectando al servidor");
      
      const data = await response.json();

      if (data.recommendations.length === 0 && searchTerm !== "") {
         setBooks([]); setError("No hay resultados."); setLoading(false); return;
      }

      // Mapeo sin Color
      const mappedBooks: Book[] = data.recommendations.map((rec: any) => ({
          codigo: rec.representative_book_id,
          nombre: rec.titulo,
          autor: rec.autor || "Desconocido",
          editorial: rec.editorial,
          ficha_texto: rec.ficha_tecnica || "Sin datos.", 
          // SCORE VISIBLE AQUÍ
          ficha: rec.score === "Catálogo" 
                 ? "Catálogo" 
                 : `Similitud: ${(Number(rec.score) * 100).toFixed(0)}%`,
          estado: "Libre"
      }));

      setBooks(mappedBooks);

    } catch (err) {
      console.error(err);
      setError("Error al cargar libros.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBooks(""); }, []);
  const handleKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") loadBooks(query); };

  // --- FILTRADO ---
  const processed = useMemo(() => {
    const q = query.toLowerCase();
    let l = books.filter(b => b.codigo.toLowerCase().includes(q) || b.nombre.toLowerCase().includes(q) || b.autor.toLowerCase().includes(q));
    if (sortBy) l.sort((a,b) => {
        const valA=String(a[sortBy]).toLowerCase(), valB=String(b[sortBy]).toLowerCase();
        return (valA < valB ? -1 : 1) * (sortAsc ? 1 : -1);
    });
    return l;
  }, [query, sortBy, sortAsc, books]);

  const handleSort = (c: keyof Book) => { if(sortBy===c) setSortAsc(!sortAsc); else {setSortBy(c); setSortAsc(true);} };
  function handleLogout() { navigate("/loginrecomendaciones"); }

  return (
    <div style={container}>
      {/* MODAL */}
      {selectedBook && (
        <div style={modalOverlay} onClick={() => setSelectedBook(null)}>
          <div style={modalContent} onClick={e => e.stopPropagation()}>
            <h2 style={{color:'#e55934', marginTop:0}}>{selectedBook.nombre}</h2>
            <p style={{color:'#aaa'}}><strong>Autor:</strong> {selectedBook.autor}</p>
            <hr style={{borderColor:'#444'}}/>
            <div style={{whiteSpace:'pre-line', lineHeight:1.6, maxHeight:'300px', overflowY:'auto'}}>
               {selectedBook.ficha_texto}
            </div>
            <button style={{...statusBadge, background:'#e55934', color:'white', border:'none', cursor:'pointer', float:'right', marginTop:20}} onClick={() => setSelectedBook(null)}>Cerrar</button>
          </div>
        </div>
      )}

      <header style={header}>
        <div style={headerLeft}><img src="/Instituto_Tecnologico_de_Oaxaca_-_original.svg.png" style={logo} onError={(e)=>e.currentTarget.style.display='none'}/></div>
        <div style={headerCenter}>
          <h2 style={title}>Recomendación de Libros</h2>
          <div style={searchWrap}><span style={searchIcon}>🔎</span><input placeholder="Buscar..." value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={handleKey} style={searchInput}/></div>
        </div>
        <div style={headerRight}>
           <div style={userInfo}><div style={{textAlign:"right", fontSize:12, color:"#ddd"}}><div style={{fontWeight:"bold", color:"#fff"}}>{noControl}</div></div><button onClick={handleLogout} style={iconButton}>⤵️</button></div>
        </div>
      </header>

      <main style={container}>
        {loading && <div style={{textAlign:'center', color:'#aaa'}}>Cargando...</div>}
        {error && <div style={{textAlign:'center', color:'#ff6b6b'}}>{error}</div>}
        
        {!loading && !error && (
        <div style={tableWrap}>
          <div style={tableHeaderRow}>
            <div style={th("15%")} onClick={()=>handleSort("codigo")}>Código</div>
            <div style={th("45%")} onClick={()=>handleSort("nombre")}>Nombre del libro</div>
            <div style={th("20%")} onClick={()=>handleSort("autor")}>Autor</div>
            <div style={th("10%")} onClick={()=>handleSort("editorial")}>Editorial</div>
            {/* SCORE AHORA SÍ ESTÁ */}
            <div style={th("10%")} onClick={()=>handleSort("ficha")}>Ficha </div>
            <div style={th("10%")} onClick={()=>handleSort("estado")}>Estado</div>
          </div>
          <div>
            {processed.map((b,i) => (
              <div key={i} style={row(i)} onClick={() => setSelectedBook(b)} title="Clic para ver detalles">
                <div style={td("15%")}>{b.codigo}</div>
                <div style={td("45%")}>{b.nombre}</div>
                <div style={td("20%")}>{b.autor}</div>
                <div style={td("10%")}>{b.editorial}</div>
                <div style={td("10%")}>{b.ficha}</div>
                <div style={td("10%")}><span style={{...statusBadge, background: b.estado==="Libre"?"rgba(40,167,69,0.15)":"rgba(220,53,69,0.08)", color: b.estado==="Libre"?"#28a745":"#dc3545"}}>{b.estado}</span></div>
              </div>
            ))}
          </div>
        </div>
        )}
      </main>
    </div>
  );
}

// ESTILOS ORIGINALES
const container: React.CSSProperties={minHeight:"100vh",background:"radial-gradient(circle at 6% 94%, rgba(211,91,43,0.95) 0%, rgba(211,91,43,0.0) 28%), radial-gradient(circle at 94% 6%, rgba(211,91,43,0.95) 0%, rgba(211,91,43,0.0) 28%), #0c0c0c",padding:18,boxSizing:"border-box",fontFamily:"Inter, Arial, sans-serif",color:"#fff"};
const header: React.CSSProperties={display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:"rgba(0,0,0,0.55)",borderRadius:8,boxShadow:"0 2px 8px rgba(0,0,0,0.6)",marginBottom:14};
const headerLeft={width:60,display:"flex",alignItems:"center",justifyContent:"center"}, logo={width:48,height:48,objectFit:"contain" as const,filter:"drop-shadow(0 3px 6px rgba(0,0,0,0.6))"};
const headerCenter={flex:1,display:"flex",flexDirection:"column" as const,gap:8,alignItems:"center"}, title={margin:0,fontSize:16,color:"#fff",fontWeight:600};
const searchWrap={width:"86%",display:"flex",alignItems:"center",gap:8,padding:"8px 12px",background:"rgba(255,255,255,0.06)",borderRadius:24,boxShadow:"inset 0 1px 0 rgba(255,255,255,0.02)"}, searchIcon={fontSize:16,opacity:0.9,color:"#fff"}, searchInput={flex:1,border:"none",outline:"none",background:"transparent",fontSize:13,color:"#fff"};
const headerRight={width:170,display:"flex",justifyContent:"flex-end"}, userInfo={display:"flex",alignItems:"center",gap:10,color:"#ddd"}, iconButton={border:"none",background:"transparent",cursor:"pointer",fontSize:18,padding:6,color:"#fff"};
const tableWrap={background:"rgba(255,255,255, 0.15)",borderRadius:8,minHeight:420,boxShadow:"0 2px 8px rgba(0,0,0,0.5)",overflow:"hidden",border:"1px solid rgba(255,255,255,0.03)"};
const tableHeaderRow={display:"flex",gap:0,alignItems:"center",padding:"10px 12px",borderBottom:"1px solid rgba(255,255,255,0.03)",background:"rgba(255,255,255,0.01)",fontSize:12,color:"#ddd",fontWeight:700};
const th=(w:string)=>({width:w,padding:"6px 8px",cursor:"pointer",display:"flex",alignItems:"center",gap:6}), row=(i:number)=>({display:"flex",alignItems:"center",padding:"10px 12px",background:i%2===0?"rgba(255,255,255,0.02)":"rgba(255,255,255,0.01)",borderBottom:"1px solid rgba(255,255,255,0.02)",fontSize:13,color:"#ddd",cursor:"pointer"});
const td=(w:string)=>({width:w,padding:"6px 8px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}), statusBadge={display:"inline-block",padding:"6px 10px",borderRadius:6,fontWeight:700,fontSize:12}, noRows={padding:28,textAlign:"center" as const,color:"rgba(255,255,255,0.55)"};

// Estilos del Modal
const modalOverlay: React.CSSProperties={position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.8)",display:"flex",justifyContent:"center",alignItems:"center",zIndex:1000};
const modalContent: React.CSSProperties={background:"#1a1a1a",padding:25,borderRadius:12,width:400,maxWidth:"90%",boxShadow:"0 10px 30px rgba(0,0,0,0.5)",border:"1px solid #333",color:"#ddd"};