import csv
from bs4 import BeautifulSoup

# CAMBIA ESTO por el nombre de tu archivo HTML
archivo_html = 'prestamos_historicos.html'
archivo_csv_salida = 'datos_de_tabla.csv'

try:
    # --- 1. LEER EL ARCHIVO HTML ---
    
    # NOTA SOBRE CODIFICACIÓN: Los '' que ves (en Ttulo)
    # indican un problema de codificación (encoding).
    # Prueba con 'latin-1'. Si no funciona, prueba 'cp1252'.
    with open(archivo_html, 'r', encoding='utf-8') as f:
        html_content = f.read()

    # --- 2. ANALIZAR (PARSEAR) EL HTML ---
    # 'html.parser' es tolerante con HTML roto
    soup = BeautifulSoup(html_content, 'html.parser')

    # --- 3. ABRIR EL ARCHIVO CSV PARA ESCRIBIR ---
    # Usamos 'utf-8' para la salida, que es el estándar moderno
    with open(archivo_csv_salida, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.writer(csvfile)
        
        # --- 4. EXTRAER LOS ENCABEZADOS (HEADERS) ---
        # Buscamos la fila de encabezados por su clase
        header_row = soup.find('tr', class_='formato_encabezado_tabla')
        
        if header_row:
            # Obtenemos el texto de cada celda de encabezado (td)
            headers = [h.get_text(strip=True) for h in header_row.find_all('td')]
            writer.writerow(headers)
        else:
            print("Advertencia: No se encontró la fila de encabezados (class='formato_encabezado_tabla').")

        # --- 5. EXTRAER LAS FILAS DE DATOS ---
        # ¡Esta es la corrección clave!
        # Buscamos 'tr' que tengan class 'celda1' O 'celda2'
        
        # Primero, encontramos la tabla principal
        tabla = soup.find('table', class_='formato_tabla')
        
        if tabla:
            # Buscamos todas las filas con 'celda1' o 'celda2' DENTRO de esa tabla
            data_rows = tabla.find_all('tr', class_=['celda1', 'celda2'])
            
            for row in data_rows:
                # Extraemos el texto de todas las celdas (td)
                # .get_text(strip=True) limpia espacios y maneja bien el '&nbsp;'
                data = [cell.get_text(strip=True) for cell in row.find_all('td')]
                
                # Escribimos la fila al CSV
                writer.writerow(data)
        else:
            print("Error: No se encontró la tabla principal (class='formato_tabla').")

    print(f"¡Éxito! Datos extraídos y guardados en '{archivo_csv_salida}'")

except FileNotFoundError:
    print(f"Error: No se encontró el archivo '{archivo_html}'. Asegúrate de que esté en la misma carpeta.")
except Exception as e:
    print(f"Ocurrió un error inesperado: {e}")