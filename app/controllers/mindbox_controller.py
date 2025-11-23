from flask_restx import Namespace, Resource, reqparse
from app.services.mindbox_service import procesar_qr_mindbox
from flask_jwt_extended import jwt_required, get_jwt_identity

mindbox_ns = Namespace('mindbox', description='Operaciones relacionadas con Mindbox')

parser = reqparse.RequestParser()
parser.add_argument('url', type=str, required=True, help='URL completa escaneada del QR', location='args')

@mindbox_ns.route('/scan')
class MindboxScan(Resource):
    @mindbox_ns.doc('scan_qr_mindbox')
    @mindbox_ns.doc(security='apikey')
    @mindbox_ns.expect(parser)
    @mindbox_ns.response(200, 'Entrada registrada exitosamente')
    @mindbox_ns.response(400, 'URL inválida o error de lectura')
    @mindbox_ns.response(401, 'Usuario no autenticado')
    @mindbox_ns.response(500, 'Error interno del servidor')
    @jwt_required()
    def post(self):
        current_user = get_jwt_identity()
        if not current_user:
            return {"error": "Usuario no autenticado"}, 401
        
        args = parser.parse_args()
        url = args['url']

        if not url:
            return {"error": "La URL del código QR es obligatoria"}, 400
        
        respuesta, codigo_status = procesar_qr_mindbox(url)
        
        return respuesta, codigo_status