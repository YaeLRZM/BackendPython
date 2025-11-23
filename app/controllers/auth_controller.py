from flask import request, Flask
from flask_restx import Namespace, Resource, fields
from app.services.auth_service import login_service
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

auth_ns = Namespace('auth', description='Autenticacion de usuarios')

login_model = auth_ns.model('Login', {
    'username': fields.String(required=True, description='Nombre de usuario'),
    'password': fields.String(required=True, description='Contraseña')
})

@auth_ns.route('/login')
class Login(Resource):
    @auth_ns.doc('login_user')
    @auth_ns.expect(login_model, validate=True)
    def post(self):
        data = request.json
        username = data.get('username')
        password = data.get('password')
        
        return login_service(username, password)
     
