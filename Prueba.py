# probar_bcrypt.py
import bcrypt
import time

print("--- Probador de Encriptación Bcrypt ---")

# 1. Define una contraseña de prueba (la que escribiría el usuario)
mi_password_plano = "ADMIN"
print(f"Contraseña de prueba: {mi_password_plano}\n")

# 2. Convierte la contraseña a bytes (bcrypt lo requiere)
password_bytes = mi_password_plano.encode('utf-8')

# 3. Genera el "salt" y crea el "hash"
# (El "salt" es aleatorio, por eso el hash siempre es diferente)
start_time = time.time()
salt = bcrypt.gensalt()
hashed_password = bcrypt.hashpw(password_bytes, salt)
end_time = time.time()

print(f"Hash generado (esto es lo que se guarda en la BD):")
print(f"{hashed_password.decode('utf-8')}\n")
print(f"(Generado en {end_time - start_time:.4f} segundos)\n")


# 4. SIMULACIÓN DE LOGIN (Verificación)
print("--- Simulación de Login ---")

# Prueba 1: Contraseña correcta
print("Intentando con 'admin123'...")
password_intento_1 = "ADMIN".encode('utf-8')
es_correcta_1 = bcrypt.checkpw(password_intento_1, hashed_password)
print(f"¿Coincide?: {es_correcta_1}") # <-- Imprimirá True

print("---")

# Prueba 2: Contraseña incorrecta
print("Intentando con 'contraseñamala'...")
password_intento_2 = "contraseñamala".encode('utf-8')
es_correcta_2 = bcrypt.checkpw(password_intento_2, hashed_password)
print(f"¿Coincide?: {es_correcta_2}") # <-- Imprimirá False

print("\nFin de la prueba.")