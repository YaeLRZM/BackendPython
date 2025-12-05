import pandas as pd
import joblib
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.neighbors import NearestNeighbors
from scipy.sparse import csr_matrix

# --- Definir Rutas ---
# Directorio de entrada
INPUT_DIR = 'outputs'
LIBROS_PROCESADOS_PATH = os.path.join(INPUT_DIR, 'libros_procesados.csv')
PRESTAMOS_PROCESADOS_PATH = os.path.join(INPUT_DIR, 'prestamos_procesados.csv')

# Directorio de salida para los modelos
MODELS_DIR = 'outputs'
CB_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_content_based.pkl')
CF_MODEL_PATH = os.path.join(MODELS_DIR, 'modelo_collaborative.pkl')
CF_MATRIX_PATH = os.path.join(MODELS_DIR, 'matrix_collaborative.pkl')
CF_MAPS_PATH = os.path.join(MODELS_DIR, 'mappings_collaborative.pkl')


def entrenar_modelo_content_based(libros_df):
    """
    Entrena y guarda el modelo de Filtro Basado en Contenido (CB).
    """
    print("\n--- Iniciando Entrenamiento: Modelo Basado en Contenido (CB) ---")
    
    # 1. Rellenar NaNs
    libros_df['features'] = libros_df['features'].fillna('')
    
    # 2. Vectorizar
    tfidf = TfidfVectorizer(stop_words='english')
    tfidf_matrix = tfidf.fit_transform(libros_df['features'])
    
    print(f"Matriz TF-IDF creada con forma: {tfidf_matrix.shape}")
    
    # 3. Guardar el vectorizador y la matriz por separado (¡Bien hecho!)
    modelo_cb = {
        'tfidf_vectorizer': tfidf,
        'tfidf_matrix': tfidf_matrix
    }
    
    joblib.dump(modelo_cb, CB_MODEL_PATH)
    
    print(f"¡Modelo CB (vectorizador y matriz) guardado en '{CB_MODEL_PATH}'!")

def entrenar_modelo_collaborative(prestamos_df, libros_df):
    """
    Entrena y guarda el modelo de Filtro Colaborativo (CF).
    """
    print("\n--- Iniciando Entrenamiento: Modelo Colaborativo (CF) ---")
    
    print(f"Tamaño original de prestamos_df: {len(prestamos_df)}")

    # 1. Asegurarnos de que solo usamos préstamos de libros que existen
    libros_existentes = libros_df['book_id'].unique()
    prestamos_df = prestamos_df[prestamos_df['book_id'].isin(libros_existentes)]
    
    print(f"Tamaño de prestamos_df DESPUÉS del filtro: {len(prestamos_df)}")
    if len(prestamos_df) == 0:
        print("¡ERROR DE DATOS! No hay préstamos válidos. Deteniendo CF.")
        return

    # 2. Crear Mapeos
    # Mapeo de book_id a índice (basado en el DF de libros principal)
    book_id_to_idx = {book_id: i for i, book_id in enumerate(libros_df['book_id'])}
    idx_to_book_id = {i: book_id for book_id, i in book_id_to_idx.items()}
    
    # Mapeo de user_id a índice
    user_ids = prestamos_df['user_id'].unique()
    user_id_to_idx = {user_id: i for i, user_id in enumerate(user_ids)}
    idx_to_user_id = {i: user_id for user_id, i in user_id_to_idx.items()}
    
    print(f"Datos listos: {len(user_ids)} usuarios únicos, {len(libros_df)} libros únicos.")

    # 3. --- ¡CÓDIGO FALTANTE AÑADIDO! ---
    # Crear la matriz dispersa
    n_users = len(user_ids)
    n_books = len(libros_df) # Usamos la longitud total de libros
    
    rows = []
    cols = []
    data = []
    
    # Usamos un conjunto para eficiencia al buscar book_id
    prestamos_books_set = set(prestamos_df['book_id'].unique())
    
    for row in prestamos_df.itertuples(index=False):
        if row.user_id in user_id_to_idx and row.book_id in book_id_to_idx:
            user_idx = user_id_to_idx[row.user_id]
            book_idx = book_id_to_idx[row.book_id]
            
            rows.append(user_idx)
            cols.append(book_idx)
            data.append(1) # 1 para indicar que el préstamo ocurrió
        
    if not rows:
        print("¡ERROR! No se pudo construir la matriz. Revisa los mapeos.")
        return

    user_item_matrix = csr_matrix((data, (rows, cols)), shape=(n_users, n_books))
    print(f"Matriz Usuario-Item creada con forma: {user_item_matrix.shape}")

    # 4. Entrenar el modelo NearestNeighbors
    # Usamos 'brute' porque es más eficiente con matrices dispersas
    model_cf = NearestNeighbors(metric='cosine', algorithm='brute', n_neighbors=11)
    model_cf.fit(user_item_matrix)
    print("Modelo NearestNeighbors entrenado.")

    # 5. Guardar los 3 componentes
    # El modelo
    joblib.dump(model_cf, CF_MODEL_PATH)
    # La matriz que usó para entrenar (la necesitamos en la API)
    joblib.dump(user_item_matrix, CF_MATRIX_PATH)
    # Los mapeos para traducir IDs
    mappings = {
        'user_id_to_idx': user_id_to_idx,
        'idx_to_user_id': idx_to_user_id,
        'book_id_to_idx': book_id_to_idx,
        'idx_to_book_id': idx_to_book_id
    }
    joblib.dump(mappings, CF_MAPS_PATH)
    
    print(f"¡Modelo CF (modelo, matriz y mapeos) guardado exitosamente en '{MODELS_DIR}'!")


def main():
    """
    Función principal para cargar datos y ejecutar los entrenamientos.
    """
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    try:
        libros_df = pd.read_csv(LIBROS_PROCESADOS_PATH)
        prestamos_df = pd.read_csv(PRESTAMOS_PROCESADOS_PATH)
        print("Datos procesados de la Fase 1 cargados correctamente.")

        # Asegura que las columnas de 'book_id' sean del mismo tipo
        libros_df['book_id'] = libros_df['book_id'].astype(str)
        prestamos_df['user_id'] = prestamos_df['user_id'].astype(str)
        prestamos_df['book_id'] = prestamos_df['book_id'].astype(str)

    except FileNotFoundError:
        print(f"Error: No se encontraron los archivos procesados en '{INPUT_DIR}'.")
        print("Asegúrate de ejecutar 'preparacion_datos.py' primero.")
        return
    except Exception as e:
        print(f"Error al cargar los datos: {e}")
        return

    # Entrenar ambos modelos
    entrenar_modelo_content_based(libros_df)
    entrenar_modelo_collaborative(prestamos_df, libros_df)
    
    print("\n--- ¡Fase 2 (Entrenamiento) completada! ---")
    print("Los modelos están listos en la carpeta 'outputs'.")


if __name__ == "__main__":
    main()