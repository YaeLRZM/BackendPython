import pandas as pd
import joblib
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# --- 1. Configuración de la App ---
app = FastAPI(
    title="API de Recomendación de Libros",
    description="Provee recomendaciones basadas en contenido y colaborativas.",
    version="2.0.0"
)

# --- 2. Configuración de CORS (CRUCIAL PARA REACT) ---
origins = [
    "http://localhost:5173",    # Vite local
    "http://127.0.0.1:5173",    # Vite local IP numérica
    "*"                         # Permitir todo
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 3. Rutas de los Modelos y Archivos ---
MODELS_DIR = 'outputs'
LIBROS_PROCESADOS_PATH = os.path.join(MODELS_DIR, 'libros_procesados.csv')
PRESTAMOS_PROCESADOS_PATH = os.path.join(MODELS_DIR, 'prestamos_procesados.csv')
CB_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_content_based.pkl')
CF_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_collaborative.pkl')
CF_MATRIX_PATH = os.path.join(MODELS_DIR, 'matrix_collaborative.pkl')
CF_MAPS_PATH = os.path.join(MODELS_DIR, 'mappings_collaborative.pkl')

# --- 4. Cargar Modelos y Datos Globalmente ---
# Variables globales para acceso rápido en memoria
libros_df = None
id_to_titulo = {}
id_to_autor = {}
id_to_editorial = {}
id_to_ficha_completa = {}  # Aquí guardamos el texto largo del modal
book_id_to_idx_cb = {}
cosine_sim_matrix = None
model_cf = None
matrix_cf = None
mappings_cf = None

@app.on_event("startup")
async def load_models():
    """
    Carga todos los recursos necesarios al iniciar la API.
    Evita tener que leer el disco en cada petición.
    """
    global libros_df, id_to_titulo, id_to_autor, id_to_editorial, id_to_ficha_completa
    global book_id_to_idx_cb, cosine_sim_matrix, model_cf, matrix_cf, mappings_cf

    try:
        print("--- Cargando datos base... ---")
        # Cargar datos base
        libros_df = pd.read_csv(LIBROS_PROCESADOS_PATH).astype(str)
        libros_df['book_id'] = libros_df['book_id'].str.strip()
        
        # Validar y rellenar columnas opcionales
        if 'autor' not in libros_df.columns: libros_df['autor'] = "Desconocido"
        if 'editorial' not in libros_df.columns: libros_df['editorial'] = "S/E"
        if 'ficha_texto_completa' not in libros_df.columns: libros_df['ficha_texto_completa'] = "Sin datos"
        
        # Formato de título bonito
        if 'titulo' in libros_df.columns:
            libros_df['titulo'] = libros_df['titulo'].fillna('Desconocido').str.strip().str.title()

        # --- Mapeos clave para la agrupación ---
        # Estos diccionarios nos permiten buscar datos en O(1) muy rápido
        id_to_titulo = pd.Series(libros_df.titulo.values, index=libros_df.book_id).to_dict()
        id_to_autor = pd.Series(libros_df.autor.values, index=libros_df.book_id).to_dict()
        id_to_editorial = pd.Series(libros_df.editorial.values, index=libros_df.book_id).to_dict()
        id_to_ficha_completa = pd.Series(libros_df.ficha_texto_completa.values, index=libros_df.book_id).to_dict()
        
        book_id_to_idx_cb = pd.Series(libros_df.index, index=libros_df.book_id).to_dict()

        print("--- Cargando modelos matemáticos... ---")
        # Cargar modelo Content-Based (CB)
        cosine_sim_matrix = joblib.load(CB_MODEL_PATH)
        
        # Cargar modelo Collaborative-Filtering (CF)
        model_cf = joblib.load(CF_MODEL_PATH)
        mappings_cf = joblib.load(CF_MAPS_PATH)
        
        # Cargar matriz optimizada si existe
        if os.path.exists(CF_MATRIX_PATH):
            matrix_cf = joblib.load(CF_MATRIX_PATH)
        elif 'user_item_matrix' in mappings_cf:
            matrix_cf = mappings_cf['user_item_matrix']

        print("--- ¡Modelos y datos cargados exitosamente! ---")

    except FileNotFoundError:
        print("--- ¡ERROR FATAL! ---")
        print("No se encontraron los archivos de modelo en la carpeta 'outputs'.")
    except Exception as e:
        print(f"Error inesperado al cargar modelos: {e}")

# --- Helper para formatear respuesta ---
def format_book_response(bid, score_type, score_val):
    """Ayuda a dar formato consistente a los libros enviados al front"""
    return {
        "representative_book_id": bid,
        "titulo": id_to_titulo.get(bid, "Desconocido"),
        "autor": id_to_autor.get(bid, "Desconocido"),
        "editorial": id_to_editorial.get(bid, "S/E"),
        "ficha_tecnica": id_to_ficha_completa.get(bid, "Sin detalles disponibles"),
        "cantidad_disponible": 1,
        "score": score_type if score_type == "Catálogo" else float(score_val)
    }

# --- 5. Endpoints de la API ---

@app.get("/", tags=["Status"])
async def read_root():
    """Verifica que la API esté funcionando."""
    return {"status": "API de Recomendación funcionando"}

@app.get("/catalog", tags=["General"])
async def get_catalog(limit: int = 50):
    """
    Devuelve una lista inicial de libros variados (para cuando entras a la página).
    Reemplaza la lista vacía inicial.
    """
    if libros_df is None: 
        raise HTTPException(status_code=503, detail="Modelos no cargados.")
    
    # Muestra aleatoria para variedad
    sample = libros_df.sample(n=min(limit, len(libros_df))).fillna("Desconocido")
    
    results = []
    for _, row in sample.iterrows():
        book_data = format_book_response(str(row['book_id']), "Catálogo", 0)
        results.append(book_data)
        
    return {"recommendations": results}

@app.get("/search_magic", tags=["Content-Based"])
async def search_and_recommend(query: str):
    """
    Búsqueda Inteligente: 
    1. Busca por texto (título).
    2. Si encuentra, usa el ID para buscar libros matemáticamente similares (IA).
    """
    if cosine_sim_matrix is None:
        raise HTTPException(status_code=503, detail="Modelos no cargados.")
    
    query = query.lower().strip()
    
    # 1. Buscar coincidencia de texto
    matches = libros_df[libros_df['titulo'].str.lower().str.contains(query, na=False)]
    
    if matches.empty:
        return {"origin_book": None, "recommendations": []}
    
    # 2. Tomar el mejor candidato y buscar sus similares
    target_book = matches.iloc[0]
    target_id = str(target_book['book_id'])
    target_title = target_book['titulo']
    
    if target_id not in book_id_to_idx_cb:
         return {"origin_book": target_title, "recommendations": []}
         
    # --- MATEMÁTICA PURA ---
    book_idx = book_id_to_idx_cb[target_id]
    sim_scores = cosine_sim_matrix[book_idx]
    all_top_indices = sim_scores.argsort()[::-1]
    
    results = []
    seen = {target_title}
    
    for idx in all_top_indices:
        if len(results) >= 10: break
        
        curr_id = str(libros_df.iloc[idx]['book_id'])
        curr_title = id_to_titulo.get(curr_id, "Desconocido")
        
        if curr_title in seen: continue
        seen.add(curr_title)
        
        book_data = format_book_response(curr_id, "Similitud", sim_scores[idx])
        results.append(book_data)
        
    return {"origin_book": target_title, "recommendations": results}

@app.get("/recommendations/{user_id}", tags=["Collaborative Filtering"])
async def get_user_recommendations(user_id: str):
    """
    Recomienda libros para un usuario (Filtro Colaborativo).
    """
    user_id = str(user_id).strip()
    if model_cf is None:
        raise HTTPException(status_code=503, detail="Modelos no cargados.")

    # Si usuario nuevo -> Catálogo
    if user_id not in mappings_cf['user_id_to_idx']:
        return await get_catalog(limit=20)

    try:
        u_idx = mappings_cf['user_id_to_idx'][user_id]
        
        # Recuperar matriz
        matrix = matrix_cf if matrix_cf is not None else mappings_cf.get('user_item_matrix')
        user_vector = matrix.getrow(u_idx)
        
        distances, indices = model_cf.kneighbors(user_vector, n_neighbors=6)
        
        recs = {}
        for idx in indices.flatten():
            if idx == u_idx: continue
            neighbor_vec = matrix.getrow(idx)
            for b_idx in neighbor_vec.indices:
                bid = mappings_cf['idx_to_book_id'].get(b_idx)
                title = id_to_titulo.get(bid)
                if title:
                    if title not in recs: recs[title] = {'votes': 0, 'id': bid}
                    recs[title]['votes'] += 1
        
        sorted_recs = sorted(recs.items(), key=lambda x: x[1]['votes'], reverse=True)[:10]
        
        results = []
        for title, data in sorted_recs:
            book_data = format_book_response(data['id'], "Votos", data['votes'])
            results.append(book_data)
            
        return {"origin_user_id": user_id, "recommendations": results}

    except Exception as e:
        print(f"Error CF: {e}")
        return await get_catalog(limit=10)

# --- 6. Punto de entrada ---
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)