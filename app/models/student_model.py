from app.database import get_db_connection
from datetime import datetime, date

def find_by_student(num_control):
     conn = get_db_connection()
     cursor = None

     if not conn : 
        print ("Error no se pudo conectar a la base de datos")
        return None 
     
     try: 
         cursor = conn.cursor(dictionary=True)
         cursor.execute ("SELECT * FROM alumno WHERE NUM_CONTROL= %s",(num_control,))
         user = cursor.fetchone()

         if not user: 
             return None
         
         for key, value in user.items():
             if isinstance(value, (datetime, date)): 
                 user[key] = value.isoformat()  
         return user
     
     except Exception as e: 
         print(f"Error en el create_student: {e}")
         return None 
     finally: 
         if cursor: 
             cursor.close()
         if conn: 
             conn.close() 

def getStudents(): 
    conn = get_db_connection()
    cursor = None
    if not conn : 
        print ("Error no se pudo conectar a la base de datos")
        return None
    try: 
        cursor = conn.cursor(dictionary=True)
        cursor.execute ("SELECT * FROM alumno") 
        users = cursor.fetchall()
        for user in users: 
            for key, value in user.items():
                if isinstance(value, (datetime, date)): 
                    user[key] = value.isoformat()
        return users
    except Exception as e:
        print(f"Error en el getStudents: {e}")
        return None
    finally:    
        if cursor: 
            cursor.close()
        if conn: 
            conn.close()

def addStudents(students): 
    conn = get_db_connection()
    cursor = None
    if not conn : 
        print ("Error no se pudo conectar a la base de datos")
        return None
    try: 
        cursor = conn.cursor(dictionary=True)
        sql = "INSERT INTO alumno (NUM_CONTROL, NOMBRE, CARRERA, SEMESTRE, ESTATUS, FECHA_INGRESO) VALUES (%s, %s, %s, %s, %s, %s)" 
        cursor.execute(sql, students)
        conn.commit()
        return cursor.rowcount
    except Exception as e:
        print(f"Error en el addStudents: {e}")
        return None
    finally:    
        if cursor: 
            cursor.close()
        if conn: 
            conn.close()

def register_entry(student_data): 
    conn = get_db_connection()
    cursor = None
    if not conn : 
        print ("Error no se pudo conectar a la base de datos")
        return None
    
    try: 
        cursor = conn.cursor(dictionary=True)

        num_control = student_data.get('NUM_CONTROL')

        check_sql = find_by_student(num_control)
        if not check_sql: 
            student = (
                student_data.get('NUM_CONTROL'),
                student_data.get('NOMBRE'),
                student_data.get('CARRERA'),
                student_data.get('SEMESTRE'),
                student_data.get('ESTATUS'),
                student_data.get('FECHA_INGRESO')
            )
            addStudents(student)

        else: 
            print("El estudiante ya existe en la base de datos")
        
        sql= "INSERT INTO entrada_bibilioteca (NUM_CONTROL, HORA_ENTRADA) VALUES (%s, %s)"
        hora = student_data.get('HORA_ENTRADA')
        if not hora:
            hora = datetime.now()
        cursor.execute(sql, (num_control, hora))
        conn.commit()
        return cursor.rowcount
    except Exception as e:
        print(f"Error en el register_entry: {e}")
        conn.rollback()
        return None
    finally:    
        if cursor: 
            cursor.close()
        if conn: 
            conn.close()






         

