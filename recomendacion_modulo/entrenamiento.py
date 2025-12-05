import pandas as pd
import joblib
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.neighbors import NearestNeighbors
from scipy.sparse import csr_matrix

# --- Definir Rutas ---
INPUT_DIR = 'outputs'
LIBROS_PROCESADOS_PATH = os.path.join(INPUT_DIR, 'libros_procesados.csv')
PRESTAMOS_PROCESADOS_PATH = os.path.join(INPUT_DIR, 'prestamos_procesados.csv')

MODELS_DIR = 'outputs'
CB_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_content_based.pkl')
CF_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_collaborative.pkl')
CF_MATRIX_PATH = os.path.join(MODELS_DIR, 'matrix_collaborative.pkl') # <--- IMPORTANTE
CF_MAPS_PATH = os.path.join(MODELS_DIR, 'mappings_collaborative.pkl')

def entrenar_modelo_content_based(libros_df):
    print("\n--- Iniciando Entrenamiento: Modelo Basado en Contenido (CB) ---")
    libros_df['features'] = libros_df['features'].fillna('')
    tfidf = TfidfVectorizer(stop_words='english')
    tfidf_matrix = tfidf.fit_transform(libros_df['features'])
    cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)
    joblib.dump(cosine_sim, CB_MODEL_PATH)
    print(f"¡Modelo CB guardado exitosamente!")

def entrenar_modelo_collaborative(prestamos_df, libros_df):
    print("\n--- Iniciando Entrenamiento: Modelo Colaborativo (CF) ---")
    
    # 1. LIMPIEZA DE IDs (CRÍTICO)
    prestamos_df['book_id'] = prestamos_df['book_id'].astype(str).str.strip()
    libros_df['book_id'] = libros_df['book_id'].astype(str).str.strip()
    
    # 2. FILTRADO
    libros_existentes = libros_df['book_id'].unique()
    prestamos_df = prestamos_df[prestamos_df['book_id'].isin(libros_existentes)]
    
    if len(prestamos_df) == 0:
        print("¡ERROR! No hay coincidencias de IDs.")
        return

    # 3. MAPEOS
    book_id_to_idx = {book_id: i for i, book_id in enumerate(libros_existentes)}
    idx_to_book_id = {i: book_id for book_id, i in book_id_to_idx.items()}
    
    user_ids = prestamos_df['user_id'].unique()
    user_id_to_idx = {user_id: i for i, user_id in enumerate(user_ids)}
    idx_to_user_id = {i: user_id for user_id, i in user_id_to_idx.items()}
    
    print(f"Entrenando con {len(user_ids)} usuarios y {len(libros_existentes)} libros.")

    # 4. MATRIZ
    prestamos_df['user_idx'] = prestamos_df['user_id'].map(user_id_to_idx)
    prestamos_df['book_idx'] = prestamos_df['book_id'].map(book_id_to_idx)
    
    interactions = prestamos_df.groupby(['user_idx', 'book_idx']).size().reset_index(name='count')
    
    n_users = len(user_ids)
    n_books = len(libros_existentes)
    
    user_item_matrix = csr_matrix(
        (interactions['count'], (interactions['user_idx'], interactions['book_idx'])),
        shape=(n_users, n_books)
    )
    
    # 5. ENTRENAMIENTO
    model = NearestNeighbors(metric='cosine', algorithm='brute')
    model.fit(user_item_matrix)
    
    # 6. GUARDADO
    # Guardamos la matriz suelta para que la API la lea rápido
    joblib.dump(user_item_matrix, CF_MATRIX_PATH) 
    joblib.dump(model, CF_MODEL_PATH)
    
    mappings = {
        'user_id_to_idx': user_id_to_idx,
        'idx_to_user_id': idx_to_user_id,
        'book_id_to_idx': book_id_to_idx,
        'idx_to_book_id': idx_to_book_id
    }
    joblib.dump(mappings, CF_MAPS_PATH)
    
    print(f"¡Modelo CF y Matriz guardados exitosamente!")

def main():
    os.makedirs(MODELS_DIR, exist_ok=True)
    try:
        libros_df = pd.read_csv(LIBROS_PROCESADOS_PATH)
        prestamos_df = pd.read_csv(PRESTAMOS_PROCESADOS_PATH)
    except FileNotFoundError:
        print("Error: Ejecuta preparacion_datos.py primero.")
        return

    entrenar_modelo_content_based(libros_df)
    entrenar_modelo_collaborative(prestamos_df, libros_df)
    print("\n--- ¡Entrenamiento Finalizado! ---")

if __name__ == "__main__":
    main()