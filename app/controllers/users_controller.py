from flask import request
from flask_restx import Namespace, Resource, fields
from app.services.users_service import create_user_service, delete_user_service
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx.reqparse import RequestParser
from app.models.usuario_model import get_all_users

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
    
@users_ns.route('/getUsers') 
class getUsers(Resource):
    @users_ns.doc('get_all_users')
    @users_ns.doc(security='apikey')
    @jwt_required() # Para la autentificacion mandando el token 
    def get(self):
        current_user = get_jwt_identity() # Obtener el usuario actual del token
        if not current_user: # Verificar si el usuario está autenticado
            return {'Error': 'Usuario no autenticado'}, 401
        
        users = get_all_users()
        return {'users': users}, 200
        
delete_user_parser = RequestParser()
delete_user_parser.add_argument('user_id', type=int, required=True, help='ID del usuario a eliminar', location='args')

@users_ns.route('/DeleteUser')
class deleteUser(Resource):
    @users_ns.doc('delete_user')
    @users_ns.doc(security='apiKey')
    @users_ns.expect(delete_user_parser)
    @users_ns.response(200, 'Usuario eliminado correctamente')
    @users_ns.response(400, 'Error al eliminar el usuario')
    @users_ns.response(401, 'Usuario no autenticado')
    @jwt_required() 
    
    def delete(self):
        current_user = get_jwt_identity() 
        if not current_user: 
            return {'Error': 'Usuario no autenticado'}, 401
        
        args = delete_user_parser.parse_args()
        user_id = args['user_id']
        return delete_user_service(user_id)
    
    

