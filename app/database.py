import mysql.connector
from mysql.connector import Error 
from flask import current_app

def get_db_connection():
    try:
        conn = mysql.connector.connect(
            host=current_app.config['MYSQL_HOST'],
            user=current_app.config['MYSQL_USER'],
            password=current_app.config['MYSQL_PASSWORD'],
            port= current_app.config['MYSQL_PORT'],
            database=current_app.config['MYSQL_DB']
        )
        return conn
    except Error as e:
        print(f"Error en la conexion Mysql: {e}")
        return None