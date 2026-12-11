# API de Cartelera de Eventos Académicos

API RESTful para publicar eventos académicos y registrar asistentes.
Hecha con Node.js, Express y MySQL, con autenticación JWT y roles (ORGANIZADOR / ASISTENTE).

## Instalación
1. Ejecutar `npm install`
2. Crear la base de datos ejecutando el script `database/eventos_academicos.sql`
3. Copiar `.env.example` a `.env` y completar los valores
4. Ejecutar `npm run dev` (desarrollo) o `npm start` (producción)

## Endpoints principales
| Método | Ruta | Rol |
|---|---|---|
| POST | /api/auth/register | Público |
| POST | /api/auth/login | Público |
| GET | /api/eventos | Autenticado |
| POST | /api/eventos | ORGANIZADOR |
| POST | /api/inscripciones | ASISTENTE |
| PATCH | /api/inscripciones/:id/cancelar | ASISTENTE |

## Enlaces
- API (HTTPS): (https://api-eventos-academicos-55fj.onrender.com)
- Frontend (HTTPS): (pendiente)