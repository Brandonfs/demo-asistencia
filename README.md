# Asistencia App

## Despliegue en Render

### Variables de entorno requeridas

- NODE_ENV=production
- JWT_SECRET=un_valor_seguro
- JWT_EXPIRES_IN=8h
- DB_CLIENT=postgres
- DATABASE_URL=postgres://usuario:password@host:5432/base_de_datos

### Configuración recomendada en Render

1. Crear un Web Service de tipo Node.js.
2. Usar estos comandos:
   - Build Command: npm install
   - Start Command: npm start
3. Agregar las variables de entorno anteriores.
4. Conectar una base PostgreSQL externa o usar una instancia PostgreSQL en Render.

### Nota importante

La app está preparada para usar PostgreSQL en producción. Si no se define DATABASE_URL, seguirá usando SQLite en modo local.
