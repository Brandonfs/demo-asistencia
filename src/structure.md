# Propuesta de arquitectura

## Objetivo
Soportar 10.000+ usuarios y 30.000+ registros diarios con una base preparada para crecer.

## Recomendación de arquitectura
- Backend: Node.js + Express o NestJS
- Base de datos: PostgreSQL en producción
- Cache: Redis para sesiones y consultas frecuentes
- Cola de trabajos: BullMQ para procesos asíncronos
- Despliegue: Docker + cloud / Render / Railway / AWS / Azure

## Módulos propuestos
- auth
- users
- attendance
- branches
- reports

## Base de datos propuesta
- users
- branches
- attendance_records
- audit_logs
- refresh_tokens

## Siguiente paso recomendado
1. Mantener el backend actual como base de desarrollo.
2. Preparar una migración de SQLite -> PostgreSQL.
3. Añadir Redis para caché y colas.
4. Separar rutas por módulos para escalar.
