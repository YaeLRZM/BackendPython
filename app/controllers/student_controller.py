from flask import request, Flask
from flask_restx import Namespace, Resource, fields, reqparse 
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.student_service import find_student_service, getStudents_service, register_entry_service

from flask_cors import CORS
app = Flask(__name__)
CORS(app)

student_ns = Namespace('student', description='Gestion de estudiantes')

parser = reqparse.RequestParser()
parser.add_argument('num_control', type=str, required=True, help='Numero de control del estudiante')

@student_ns.route('/findByStudent')
class FindByStudentResource(Resource):

    @student_ns.doc('find_by_student')
    @student_ns.doc(security='apikey')
    @student_ns.expect(parser)
    @jwt_required()
    def get(self): 
        current_user = get_jwt_identity()
        args = parser.parse_args()
        num_control = args.get('num_control')

        if not current_user:
            return {"error": "Usuario no autenticado"}, 401
        
        return find_student_service(num_control)
    
@student_ns.route('/getStudents')
class GetStudents(Resource): 

    @student_ns.doc('get_students')
    @student_ns.doc(security='apikey')
    @jwt_required()
    def get(self): 
        current_user = get_jwt_identity()

        if not current_user:
            return {"error": "Usuario no autenticado"}, 401
        
        return getStudents_service()
    
@student_ns.route('/registerEntry')
class RegisterEntryResource(Resource):

    @student_ns.doc('register_entry')
    @student_ns.doc(security='apikey')
    @student_ns.expect(student_ns.model('StudentData', {
        'NUM_CONTROL': fields.String(required=True, description='Numero de control del estudiante'),
        'NOMBRE': fields.String(required=True, description='Nombre del estudiante'),
        'CARRERA': fields.String(required=True, description='Carrera del estudiante'),
        'SEMESTRE': fields.Integer(required=True, description='Semestre del estudiante'),
        'ESTATUS': fields.Boolean(required=True, description='Estatus del estudiante '),
        'FECHA_INGRESO': fields.String(required=True, description='Fecha de ingreso del estudiante (YYYY-MM-DD)'),
        'HORA_ENTRADA': fields.String(required=False, description='Fecha hora entrada (YYYY-MM-DD HH:MM:SS).')
    }))
    @jwt_required()
    def post(self): 
        current_user = get_jwt_identity()
        student_data = request.get_json()

        if not current_user:
            return {"error": "Usuario no autenticado"}, 401
        
        return register_entry_service(student_data)
    
