# Guía rápida de despliegue en Render

## 1. Preparar el repositorio
- Subir el proyecto a GitHub.
- Asegurarse de que exista el archivo render.yaml.

## 2. Crear el servicio en Render
- Entrar a Render.
- Crear un nuevo Web Service.
- Conectar el repositorio de GitHub.
- Usar estas opciones:
  - Build Command: npm install
  - Start Command: npm start

## 3. Variables de entorno
Agregar estas variables en Render:

- NODE_ENV=production
- JWT_SECRET=una_cadena_segura
- JWT_EXPIRES_IN=8h
- DB_CLIENT=postgres
- DATABASE_URL=postgres://usuario:password@host:5432/base_de_datos

## 4. Base de datos PostgreSQL
- Crear una base PostgreSQL externa o usar un servicio gestionado.
- Copiar la URL de conexión en DATABASE_URL.

## 5. Desplegar
- Hacer clic en Create Web Service.
- Esperar a que termine el build.
- Abrir la URL pública.

## 6. Verificar
- Probar /api/health
- Probar login
- Probar el flujo QR
