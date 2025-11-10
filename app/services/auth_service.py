from app.models.usuario_model import find_user_by_username
from flask_jwt_extended import create_access_token
import bcrypt

def login_service(username, password):

    print("Iniciando servicio de login para usuario:", username)
    user_data = find_user_by_username(username)

    if not user_data : 
        print("Usuario no encontrado")
        return {"error": "usuario o contrasena incorrectos"}, 401
    
    password_bytes = password.encode('utf-8')
    stored_hashed_password = user_data['CONTRASENA'].encode('utf-8')

    if bcrypt.checkpw(password_bytes, stored_hashed_password):
        access_token = create_access_token(identity=user_data['USUARIO'])
        return {"access_token": access_token}, 200
    else:
        return {"error": "usuario o contrasena incorrectos"}, 401
