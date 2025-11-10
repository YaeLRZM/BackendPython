import _mysql_connector
from mysql.connector import Error 
from flask import current_app

def get_db_connection():
    try:
        conn = _mysql_connector.connect(
            host=current_app.config['MYSQL_HOST'],
            user=current_app.config['MYSQL_USER'],
            password=current_app.config['MYSQL_PASSWORD'],
            database=current_app.config['MYSQL_DB']
        )
        return conn
    except Error as e:
        print(f"Error en la conexion Mysql: {e}")
        return None