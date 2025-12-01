from app.models.rol_model import getRoles, createRol

def getRol_service():
    rol = getRoles() 

    if not rol: 
        return {'message': 'No hay roles registrados'}, 404
    
    return {"Rol": rol}, 200

def createRol_service(nombre, descripcion): 
    if not nombre: 
        return {"Error": "El nombre es obligatorio"}, 400
    
    if not descripcion: 
        return {"Error":"La descripcion es obligatoria"}
    
    result = createRol(nombre= nombre, descripcion = descripcion)

    if "error" in result: 
        return {'Error': 'Error al crear el rol: ' + result['error']}, 500
    
    return result, 200