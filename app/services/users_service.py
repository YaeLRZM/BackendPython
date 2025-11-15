from app.models.usuario_model import create_user, delete_user, find_user_by_username

def create_user_service(username, email, password, id_rol): 

    if not id_rol:
        return {"error": "El ID del rol es obligatorio"}, 400

    if find_user_by_username(username):
        return {"error": "El nombre de usuario ya existe"}, 400
    
    result = create_user(username, email=email, password=password, id_rol=id_rol)

    if "error" in result:
        return {"error": "Error al crear el usuario: " + result["error"]}, 500
    
    return result, 201

def getUsersService():

    from app.models.usuario_model import get_all_users
    users = get_all_users()
    
    if not users:
        return {"message": "No hay usuarios registrados"}, 404
    
    return {"users": users}, 200

def delete_user_service(user_id):
    result = delete_user(user_id)
    
    if "error" in result:
        return {"error": "Error al eliminar el usuario: " + result["error"]}, 500
    
    return result, 200


