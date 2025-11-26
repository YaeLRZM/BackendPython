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
        cursor.execute("SELECT u.ID_USUARIO, u.USUARIO, u.CORREO, r.NOMBRE FROM usuario u INNER JOIN usuario_rol ur ON u.ID_USUARIO = ur.ID_USUARIO INNER JOIN rol r ON ur.ID_ROL = r.ID_ROL")
        users = cursor.fetchall()
        cursor.close()
        conn.close()
        return users
    return []

#HECHO 
def create_user(username, email, password, id_rol):
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password_bytes, salt)

    conn = get_db_connection()
    cursor = None 

    if not conn : 
        print("Error no se pudo conectar a la base de datos")
        return {"error": "Error de conexión a la base de datos"}
    
    try: 
        cursor = conn.cursor()
        sql_insert = "INSERT INTO usuario (USUARIO, CORREO, CONTRASENA) VALUES (%s, %s, %s)"
        cursor.execute(sql_insert, (username, email, hashed_password.decode('utf-8')))

        user_id = cursor.lastrowid

        sql_assign_role = "INSERT INTO usuario_rol (ID_USUARIO, ID_ROL) VALUES (%s, %s)"
        cursor.execute(sql_assign_role, (user_id, id_rol))

        conn.commit()

        print(f"Usuario creado con ID: {user_id}")
        return {"mensaje": "Usuario creado exitosamente", "user_id": user_id, "username": username, "email": email, "id_rol": id_rol}   
    except Exception as e:
        print(f"Error en create_user: {e}")
        if conn: conn.rollback()
        
        if 'Duplicate entry' in str(e):
             return {"error": "El usuario o correo ya existe."}
        return {"error": str(e)}
    finally:
            cursor.close()
            conn.close()

def delete_user(user_id): 
    conn = get_db_connection() 
    cursor  = None 

    if not conn :
        print("Error no se pudo conectar a la base de datos")
        return {"error": "Error de conexión a la base de datos"}
    
    try: 
        cursor = conn.cursor()
        sql_delete_user_rol = "DELETE FROM usuario_rol WHERE ID_USUARIO = %s"
        cursor.execute(sql_delete_user_rol, (user_id,))
        sql_delete = "DELETE FROM usuario WHERE ID_USUARIO = %s"
        cursor.execute(sql_delete, (user_id,))
        conn.commit()
        if cursor.rowcount == 0:
            return {"error": "Usuario no encontrado o ya eliminado."}
        return {"mensaje": "Usuario eliminado exitosamente"}
    except Exception as e:
        print(f"Error en delete_user: {e}")
        if conn: conn.rollback()
        return {"error": str(e)}
    finally:
        cursor.close()
        conn.close()


