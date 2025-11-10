from datetime import datetime
from app.database import get_db_connection
import bcrypt

def find_user_by_username(username):
    conn = get_db_connection()
    
    if not conn : 
        print("Erro no se pudo conectar a la base de datos")
        return None
    
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM usuario WHERE USUARIO = %s", (username,))
        user = cursor.fetchone()

        if not user: 
            return None

        sql_roles = """SELECT T_ROL.NOMBRE FROM rol AS T_ROL
                      JOIN usuario_rol AS T_USUARIO_ROL ON T_ROL.ID_ROL = T_USUARIO_ROL.ID_ROL
                      WHERE T_USUARIO_ROL.ID_USUARIO = %s"""

        cursor.execute(sql_roles, (user['ID_USUARIO'],))
        roles_data = cursor.fetchone()
        
       
        if roles_data:
            user['rol'] = roles_data['NOMBRE']
        else:
            user['rol'] = None
        
        return user

    except Exception as e:
        print(f"Error en find_user_by_username: {e}")
        return None
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
        
def update_user_login_data (user_id, token_fcm):
        conn = get_db_connection()
        cursor = None
        
        if not conn : 
            print("Error no se pudo conectar a la base de datos")
            return False
        
        try:
            cursor = conn.cursor()
            now = datetime.now()
            sql_update = "UPDATE usuario SET TOKEN_FCM = %s, ULTIMA_CONEXION = %s WHERE ID_USUARIO = %s"
            cursor.execute(sql_update, (token_fcm, now, user_id))
            conn.commit()
            return True
        except Exception as e:
            print(f"Error en update_user_login_data: {e}")
            return False
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

def get_all_users(): 
    conn = get_db_connection()

    if conn : 
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT ID_USUARIO, USUARIO, CORREO FROM usuario")
        users = cursor.fetchall()
        cursor.close()
        conn.close()
        return users
    return []

def create_user(username, email, password):
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password_bytes, salt)

    conn = get_db_connection()
    if conn : 
        cursor = conn.cursor()
        try: 
            cursor.execute("INSERT INTO usuario (USUARIO, CORREO, CONTRASENA) VALUES (%s, %s, %s)", (username, email, hashed_password))
            
            conn.commit()
            return {"id": cursor.lastrowid, "usuario": username}
        except Exception as e:
            conn.rollback()
            return {"error": str(e)}
        finally:
            cursor.close()
            conn.close()
    return {"error": "No se pudo conectar a la base de datos"}


