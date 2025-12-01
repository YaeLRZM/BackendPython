from flask import Flask 
from flask_restx import Api
from flask_jwt_extended import JWTManager
from config import Config
from flask_cors import CORS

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

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    api.init_app(app)
    jwt.init_app(app)
    
    from .controllers.auth_controller import auth_ns
    from .controllers.users_controller import users_ns
    from .controllers.student_controller import student_ns
    from .controllers.mindbox_controller import mindbox_ns
    from .controllers.rol_controller import rol_ns
    from .controllers.dashboard_controller import dashboard_ns

    api.add_namespace(auth_ns, path='/api')
    api.add_namespace(users_ns, path='/api')
    api.add_namespace(student_ns, path='/api')
    api.add_namespace(mindbox_ns, path='/api')
    api.add_namespace(rol_ns, path='/api')
    api.add_namespace(dashboard_ns, path='/api')

    return app
