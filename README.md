# 🚘 Sistema de Gestión de Alquiler de Vehículos
**Negocios Web II — II Parcial**

## Stack Técnico
- **Backend**: Node.js + Express + TypeScript + sql.js (SQLite)
- **Frontend**: React + TypeScript + Vite
- **Base de Datos**: SQLite (prisma/dev.db)

## Estructura del Proyecto
```
/backend    ← API REST (Express + TypeScript)
/frontend   ← UI (React + TypeScript + Vite)
```

## Instalación y Ejecución

### Backend
```bash
cd backend
npm install
npm run dev        # Inicia en http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Inicia en http://localhost:5173
```

## Endpoints API

| Método | Ruta         | Descripción                              |
|--------|--------------|------------------------------------------|
| GET    | /vehicles    | Lista todos los vehículos                |
| POST   | /vehicles    | Registra un nuevo vehículo               |
| GET    | /customers   | Lista todos los clientes                 |
| POST   | /customers   | Registra un nuevo cliente                |
| GET    | /rentals     | Lista todos los alquileres               |
| POST   | /rentals     | Registra un alquiler (con validaciones)  |

## Reglas de Negocio
- Un vehículo **Alquilado** no puede volver a alquilarse.
- Al crear un alquiler, el vehículo cambia automáticamente a **"Alquilado"**.
- El total se calcula automáticamente: `días × precio/día`.

## Base de Datos
El archivo `backend/prisma/dev.db` incluye datos de prueba:
- 3 vehículos (Toyota Corolla, Honda Civic, Ford Mustang)
- 3 clientes
- 3 alquileres registrados
