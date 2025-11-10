from app.models.usuario_model import find_user_by_username, update_user_login_data
from flask_jwt_extended import create_access_token
from flask import current_app
import bcrypt
from datetime import datetime, timedelta

def login_service(username, password):

    user_data = find_user_by_username(username)

    if not user_data: 
        return {"error": "Usuario o contraseña incorrectos"}, 401
    
    password_bytes = password.encode('utf-8')
    stored_hashed_password = user_data['CONTRASENA'].encode('utf-8')

    if bcrypt.checkpw(password_bytes, stored_hashed_password):
        claims = {
            "roles": user_data['roles']
        }
        
        access_token = create_access_token(
            identity=user_data['USUARIO'],
            additional_claims=claims
        )
        update_user_login_data(user_data['ID_USUARIO'], access_token) 

        expires_delta = current_app.config.get("JWT_ACCESS_TOKEN_EXPIRES", timedelta(minutes=15))
        expires_at = datetime.utcnow() + expires_delta

        response_data = {
            "usuario": user_data['USUARIO'],
            "token": access_token,
            "roles": user_data['roles'],
            "fecha_expiracion": expires_at.isoformat() + "Z"
        }
        
        return response_data, 200
    
    else:
        return {"error": "Usuario o contraseña incorrectos"}, 401