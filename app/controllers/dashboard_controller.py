from flask import request
from flask_restx import Namespace, Resource, fields
from app.services.dashboard_services import getEntradasCarrera_service
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.dashboard_model import get_entradas_carrera

dashboard_ns = Namespace('Dashboard', description= 'Gestión del dashboard')

@dashboard_ns.route('/getEntradasCarrera')
class GetEntradasCarrera(Resource):
    @dashboard_ns.doc('getEntradasCarrera')
    @dashboard_ns.doc(security= 'apiKey')
    @jwt_required()
    def get(self):
        current_user = get_jwt_identity()
        if not current_user:
            return {'Error': 'Usuario no autentificado'}, 401
        
        entrada = getEntradasCarrera_service()
        return entrada, 200 