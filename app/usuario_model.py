from app.database import get_db_connection
import bcrypt

def find_user_by_username(username):
    conn = get_db_connection()
    
    if conn : 
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM usuario WHERE USUARIO = %s", (username,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()
        return user
    return None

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


