import requests
from bs4 import BeautifulSoup
import re 
from datetime import datetime
from app.services.student_service import register_entry

def limpiar_texto(texto, reemplazar=""):
    if not texto: return ""
    return texto.replace(reemplazar, "").strip()

def proceso_fecha(fecha_texto): 
    meses = {
        "Enero": "01", "Febrero": "02", "Marzo": "03", "Abril": "04",
        "Mayo": "05", "Junio": "06", "Julio": "07", "Agosto": "08",
        "Septiembre": "09", "Octubre": "10", "Noviembre": "11", "Diciembre": "12"
    }
    
    try: 
        partes = limpiar_texto(fecha_texto, "Estudiante desde el ").split()
        dia = partes[0].zfill(2)
        mes = meses.get(partes[2].capitalize(), "01")
        anio = partes[4]
        return f"{anio}-{mes}-{dia}"
    except:
        return datetime.now().strftime("%Y-%m-%d")
    
def procesar_qr_mindbox(url_qr): 
    if "mindbox.app" not in url_qr:
        return {"error": "El código QR no es de Mindbox"}, 400
    
    try: 
        headers = {'User-Agent': 'Mozilla/5.0'} 
        response = requests.get(url_qr, headers=headers, timeout=10)

        if response.status_code != 200:
            return {"error": "No se pudo acceder a la URL del código QR"}, 400
        
        soup = BeautifulSoup(response.text, 'html.parser')

        tag_nombre = soup.find('span', class_='text-mb-primary')
        nombre = tag_nombre.get_text(strip=True) if tag_nombre else "Desconocido"

        tag_matricula = soup.find('span', class_='text-mb-accent')
        num_control = limpiar_texto(tag_matricula.get_text(), "Matrícula:") if tag_matricula else "S/N"

        carrera = "Sin carrera"
        tag_carrera = soup.find(string=re.compile("Plan de estudios:"))
        if tag_carrera:
            carrera = limpiar_texto(tag_carrera.parent.get_text(), "Plan de estudios:")

        semestre = 1
        tag_grado = soup.find(string=re.compile("Grado:"))
        if tag_grado:
            try:
                txt = limpiar_texto(tag_grado.parent.get_text(), "Grado:")
                semestre = int(txt)
            except:
                semestre = 1
        
        fecha_ingreso = datetime.now().strftime("%Y-%m-%d")
        tag_fecha = soup.find(string=re.compile("Estudiante desde el"))
        if tag_fecha:
            fecha_ingreso = proceso_fecha(tag_fecha.parent.get_text())

        es_vigente = bool(soup.find(string=re.compile("Estudiante vigente")))

        student_data = {
            "NUM_CONTROL": num_control,
            "NOMBRE": nombre,
            "CARRERA": carrera,
            "SEMESTRE": semestre,
            "ESTATUS": es_vigente, 
            "FECHA_INGRESO": fecha_ingreso
        }
        
        filas = register_entry(student_data)

        if filas:
            return {
                "message": "Entrada registrada exitosamente",
                "alumno": nombre,
                "control": num_control
            }, 200
        else:
            return {"error": "Error al guardar en base de datos"}, 500
        
    except Exception as e:
        print(f"Error scraping: {e}")
        return {"error": f"Error procesando QR: {str(e)}"}, 500
    