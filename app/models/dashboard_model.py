from app.database import get_db_connection

def get_entradas_carrera(): 
    conn = get_db_connection() 
    cursor = None

    if not conn: 
        return {'Error': 'No se pudo conectar a la base de datos'}, 500
    
    try: 
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT u.ID_ENTRADA, u.NUM_CONTROL, u.HORA_ENTRADA, a.CARRERA FROM entrada_bibilioteca u INNER JOIN alumno a ON u.NUM_CONTROL = a.NUM_CONTROL; ")
        entradas = cursor.fetchall()

        for entrada in entradas:
            if entrada['HORA_ENTRADA']: 
                entrada['HORA_ENTRADA'] = entrada['HORA_ENTRADA'].strftime('%Y-%m-%d %H:%M:%S')
        return entradas
    except Exception as e: 
        print(f'Error en get_entradas_carrera: {e}')
        return {'Error': str(e)}, 500
    finally:
        if cursor: 
            cursor.close()
        if conn: 
            conn.close()