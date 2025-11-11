from flask import Flask 
from flask_restx import Api
from flask_jwt_extended import JWTManager
from config import Config

authorizations = {
    'apikey': {
        'type': 'apiKey',
        'in': 'header',
        'name': 'Authorization'
    }
}

api = Api(version='1.0', title='Biblioteca API',description='Api para el uso de la biblioteca Victor Hugo',authorizations=authorizations)
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    api.init_app(app)
    jwt.init_app(app)
    
    from .controllers.auth_controller import auth_ns
    from .controllers.users_controller import users_ns

    api.add_namespace(auth_ns, path='/auth')
    api.add_namespace(users_ns, path='/api')

    return app
