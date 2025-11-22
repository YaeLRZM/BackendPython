from app.models.student_model import find_by_student, getStudents, register_entry

def find_student_service(num_control): 

    if not num_control: 
        return {"error": "El numero de control es obligatorio"}, 400
    
    student = find_by_student(num_control)
    if not student:
        return {"message": "No se encontró el estudiante"}, 404
    
    return student, 200

def getStudents_service(): 
    students = getStudents()
    if students is None:
        return {"message": "No se pudieron obtener los estudiantes"}, 500
    return students, 200

def register_entry_service(student_data): 
    if not student_data:
        return {"error": "Los datos del estudiante son obligatorios"}, 400
    
    result = register_entry(student_data)
    if result is None:
        return {"message": "No se pudo registrar la entrada"}, 500
    
    return {"message": "Entrada registrada exitosamente"}, 200