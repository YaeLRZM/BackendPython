import pandas as pd
import re
import os

def cargar_datos_ejemplo():
    """
    Carga los archivos CSV de préstamos y libros desde el directorio del script.
    """
    
    # --- Definir rutas a los archivos (FORMA ROBUSTA) ---
    
    # 1. Obtiene la ruta absoluta del directorio donde está este script (.py)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # 2. Construye la ruta completa a los archivos CSV
    # ¡ASEGÚRATE DE QUE ESTOS NOMBRES COINCIDAN EXACTAMENTE CON TUS ARCHIVOS!
    archivo_prestamos = os.path.join(script_dir, 'datos_historicos.csv')
    archivo_libros = os.path.join(script_dir, 'datos_libros.csv')

    print(f"Buscando archivos en: {script_dir}")

    try:
        # --- 1. Cargar datos de préstamos ---
        cols_prestamos = ['No. Cuenta', 'No_adquisicion']
        prestamos_df = pd.read_csv(
            archivo_prestamos, 
            usecols=cols_prestamos, 
            dtype=str,
            encoding='latin1'
        )
        prestamos_df = prestamos_df.rename(
            columns={'No. Cuenta': 'No. Cuenta Usuario'}
        )

        # --- 2. Cargar datos de libros ---
        # AGREGAMOS AQUÍ TODAS LAS COLUMNAS QUE NECESITAMOS PARA LA FICHA
        cols_libros = ['numadqui', 'titulo', 'clasificacion', 'autor', 'editorial', 'isbn', 'fecha', 'ficha_no'] 
        libros_df = pd.read_csv(
            archivo_libros,
            usecols=cols_libros,
            dtype=str,
            encoding='latin1'
        )
        libros_df['numadqui'] = libros_df['numadqui'].str.strip()
        
        # Renombramos a nombres internos
        libros_df = libros_df.rename(columns={
            'numadqui': 'book_id',
            'titulo': 'titulo',
            'clasificacion': 'Ficha_raw', # Para uso interno
            'autor': 'autor',
            'editorial': 'editorial',
            'isbn': 'isbn',
            'fecha': 'fecha_publicacion',
            'ficha_no': 'ficha_no'
        })

        print("¡Datos cargados con éxito!")
        return prestamos_df, libros_df

    except FileNotFoundError as e:
        print("---------------------------------------------------------")
        print(f"Error: No se pudo encontrar el archivo: {e.filename}")
        print("Asegúrate de que los nombres de archivo sean correctos:")
        print(f"1. ¿Existe '{archivo_prestamos}'?")
        print(f"2. ¿Existe '{archivo_libros}'?")
        print("---------------------------------------------------------")
        return pd.DataFrame(), pd.DataFrame()
    except ValueError as e:
        print(f"Error: ¿Están correctos los nombres de las columnas en tus CSV? {e}")
        return pd.DataFrame(), pd.DataFrame()
    except Exception as e:
        print(f"Ocurrió un error inesperado al leer los archivos: {e}")
        return pd.DataFrame(), pd.DataFrame()


if __name__ == "__main__":
    
    # --- FASE 1: CARGAR Y LIMPIAR ---
    
    # 1. Cargar Datos
    prestamos_df, libros_df = cargar_datos_ejemplo()

    if prestamos_df.empty or libros_df.empty:
        print("No se pudieron cargar los datos. Abortando.")
        exit()

    print("\n--- Datos de Préstamos (Crudos) ---")
    print(prestamos_df.head())

    print("\n--- Datos de Libros (Crudos) ---")
    print(libros_df.head())

    # 2. Estandarizar Nombres de Columnas
    prestamos_df = prestamos_df.rename(columns={
        'No. Cuenta Usuario': 'user_id',
        'No_adquisicion': 'book_id'
    })
    
    # 3. Limpieza y Creación de Ficha Técnica
    print("\nProcesando textos y fichas...")
    
    libros_df['titulo_limpio'] = libros_df['titulo'].fillna('').astype(str).str.lower()
    libros_df['ficha_limpia'] = libros_df['Ficha_raw'].fillna('').astype(str).str.lower()
    libros_df['autor'] = libros_df['autor'].fillna('Desconocido')
    libros_df['editorial'] = libros_df['editorial'].fillna('S/E')
    
    # --- AQUÍ CREAMOS EL TEXTO LARGO PARA EL MODAL ---
    libros_df['ficha_texto_completa'] = (
        "Título: " + libros_df['titulo'].fillna('') + "\n" +
        "Autor: " + libros_df['autor'] + "\n" +
        "Editorial: " + libros_df['editorial'] + "\n" +
        "ISBN: " + libros_df['isbn'].fillna('S/N') + "\n" +
        "Año: " + libros_df['fecha_publicacion'].fillna('S/F') + "\n" +
        "Clasificación: " + libros_df['Ficha_raw'].fillna('') + "\n" +
        "Ficha No: " + libros_df['ficha_no'].fillna('')
    )

    # Creamos la columna 'features' para la IA
    libros_df['features'] = libros_df['titulo_limpio'] + ' ' + libros_df['autor'].str.lower() + ' ' + libros_df['ficha_limpia']
    
    # Seleccionamos las columnas finales (NO BORRAMOS NADA IMPORTANTE)
    libros_procesados_df = libros_df[['book_id', 'titulo', 'features', 'autor', 'editorial', 'ficha_texto_completa']]
    
    # Limpiamos los préstamos
    prestamos_procesados_df = prestamos_df[['user_id', 'book_id']].dropna().astype(str)
    prestamos_procesados_df['book_id'] = prestamos_procesados_df['book_id'].str.strip()

    print("\n--- Libros Procesados (Ejemplo) ---")
    print(libros_procesados_df.head())
    
    # --- FASE 1.5: GUARDAR RESULTADOS ---
    
    output_dir = 'outputs'
    os.makedirs(output_dir, exist_ok=True)
    
    libros_output_path = os.path.join(output_dir, 'libros_procesados.csv')
    prestamos_output_path = os.path.join(output_dir, 'prestamos_procesados.csv')
    
    # Guardar los dataframes limpios en CSV
    libros_procesados_df.to_csv(libros_output_path, index=False)
    prestamos_procesados_df.to_csv(prestamos_output_path, index=False)
    
    print(f"\nFase 1 (Preparación de Datos) completada.")
    print(f"Datos procesados guardados en la carpeta: '{output_dir}'")