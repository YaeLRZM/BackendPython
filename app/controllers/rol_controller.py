from flask import request
from flask_restx import Namespace, Resource, fields
from app.services.rol_service import createRol
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx.reqparse import RequestParser
from app.models.rol_model import getRoles

rol_ns = Namespace('Rol', description= 'Gestión de roles')

rol_model = rol_ns.model('Rol', {
    'nombre' :fields.String(required= True, description= 'Nombre del rol'), 
    'descripcion' : fields.String(requiered= True, description='Descripcion del rol')
})

@rol_ns.route('/getRol')
class getRol(Resource):
    @rol_ns.doc('getRol')
    @rol_ns.doc(security= 'apiKey')
    @jwt_required() 

    def get(self): 
        current_rol = get_jwt_identity() 
        if not current_rol: 
            return {'Error ': 'Usuario no autentificado'}, 401
        
        rol = getRoles() 
        return {'rol' : rol}, 200
    
@rol_ns.route('/registerRol')
class RegisterRol(Resource): 
     @rol_ns.doc('register_rol')
     @rol_ns.expect(rol_model, validate = True)
     @rol_ns.doc(security= 'apiKey')
     @jwt_required() 
     def post(self): 
         current_rol = get_jwt_identity()
         if not current_rol: 
             return {'Error' : 'Usuario no autentificado'}, 401 
         
          
        
