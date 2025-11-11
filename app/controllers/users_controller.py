from flask import request 
from flask_restx import Namespace, Resource, fields
from app.services.users_service import create_user_service

users_ns = Namespace('users', description='Gestión de usuarios')

user_model = users_ns.model('User', {
    'username': fields.String(required=True, description='Nombre de usuario'),
    'email': fields.String(required=True, description='Correo electrónico'),
    'password': fields.String(required=True, description='Contraseña'),
    'id_rol' : fields.Integer(required=True, description='ID del rol del usuario')
})

@users_ns.route('/register')
class Register(Resource):
    @users_ns.doc('register_user')
    @users_ns.expect(user_model, validate=True)
    def post(self):
        data = request.json
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        id_rol = data.get('id_rol')
        
        return create_user_service(username, email, password, id_rol)
    
