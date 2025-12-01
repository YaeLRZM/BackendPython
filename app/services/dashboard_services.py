from app.models.dashboard_model import get_entradas_carrera

def getEntradasCarrera_service():
    entradas = get_entradas_carrera() 

    if not entradas: 
        return {'message': 'No hay entradas registradas'}, 404
    
    return {"Entradas": entradas}, 200