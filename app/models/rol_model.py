from app.database import get_db_connection

def getRoles(): 
    conn = get_db_connection()
    cursor = None

    if conn : 
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM rol")
        rol = cursor.fetchall()
        cursor.close()
        conn.close() 
        return rol 
    return [] 

def createRol(nombre, descripcion): 
    conn = get_db_connection()
    cursor = None
    
    if not conn : 
        return {'Error ': 'No se pudo conectar a la base de datos'}, 500 
    
    try: 
        cursor = conn.cursor() 
        sql_insert = "INSERT INTO rol(NOMBRE, DESCRIPCION) VALUES (%s, %s)"
        cursor.execute(sql_insert, (nombre, descripcion))

        conn.commit() 
        return {'Mensaje' : 'Rol creado exitosamente'}
    
    except Exception as e: 
        print(f'Error en el createRol: {e}')

        if conn : conn.rollback() 

        if 'Duplicate entry' in str(e): 
            return {"Error": "El rol ya existe."}
        return {"Error": str(e)}
    finally: 
        cursor.close()
        conn.close() 
        






