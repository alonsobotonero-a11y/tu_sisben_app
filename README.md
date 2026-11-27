# 🇨🇴 Sisbén IV & Ventanilla Social — Colombia Tiene Un Plan

Aplicación completa con **Base de Datos SQLite**, autenticación con contraseñas cifradas (**bcrypt**), consulta en tiempo real sincronizada con la **Ventanilla Social del DNP** y cálculo automatizado de subsidios y beneficios sociales por grupo.

---

## 🗄️ Base de Datos Integrada (SQLite)
La aplicación cuenta con una base de datos local y persistente impulsada por el motor nativo **`node:sqlite`**:
- **Ubicación:** `backend/database/sisben.db`
- **Tablas:**
  - `users`: Almacena usuarios registrados con nombre completo, documento, correo/usuario, contraseña cifrada con `bcryptjs`, rol y fecha de registro.
  - `consultas_historial`: Guarda automáticamente cada consulta realizada por el usuario autenticado (documento, nombre del ciudadano, grupo asignado, municipio y fecha).

### Usuarios precargados de prueba:
| Usuario / Correo | Contraseña | Rol |
| :--- | :--- | :--- |
| `admin@sisben.gov.co` | `admin123` | Administrador DNP |
| `ciudadano@ejemplo.com` | `password123` | Ciudadano |

---

## 🔐 Módulo de Autenticación y Registro

- **Registro de Usuarios (`POST /api/auth/register`):**
  - Permite a cualquier persona crear su cuenta con su nombre, documento, correo y contraseña.
  - Las contraseñas se almacenan mediante *hashing* seguro con **bcrypt** (salt de 10 rondas).
  - Genera automáticamente un token **JWT** de sesión.
- **Inicio de Sesión (`POST /api/auth/login`):**
  - Validación de credenciales contra la base de datos SQLite.
- **Historial de Consultas (`GET /api/sisben/historial`):**
  - Permite al usuario ver las búsquedas que ha realizado y los grupos consultados.

---

## 🌐 Conexión en Tiempo Real con Ventanilla Social DNP
La aplicación se conecta directamente a los servidores del Departamento Nacional de Planeación:
- `POST https://ventanillasocial.dnp.gov.co/Home/ConsultarGrupoSisben`
- `POST https://ventanillasocial.dnp.gov.co/Home/ObtenerDatosRUI`
- Resuelve en vivo el **nombre completo real**, **grupo oficial** (`C14`, `D15`, `A1`, etc.) y municipio.

---

## 🚀 Cómo Ejecutar

1. **Doble clic en el lanzador (Windows):**
   - [`iniciar-servidores.bat`](./iniciar-servidores.bat)
   - Backend disponible en `http://localhost:5001`
   - Frontend disponible en `http://localhost:3000`
2. **O abre directamente:**
   - [`index.html`](./index.html) en tu navegador (requiere backend activo en el puerto `5001`).
3. **Despliegue en la Nube (VPS en Colombia o Render + Puente Colombia):**
   - **VPS / Servidor en Colombia (24/7 directo):**
     - Build Command: `npm run build`
     - Start Command: `npm start`
     - O con Docker usando [`Dockerfile`](./Dockerfile) (Node `22`).
   - **Render.com (EE.UU.) + Puente en Colombia:**
     - Como el portal `ventanillasocial.dnp.gov.co` descarta conexiones desde centros de datos extranjeros, puedes ejecutar el puente ligero en cualquier servidor/VPS en Colombia con `npm run start:bridge` (puerto `5050` por defecto, protegido con `DNP_BRIDGE_TOKEN`) y configurar `DNP_BRIDGE_URL` + `DNP_BRIDGE_TOKEN` en Render (ver [`render.yaml`](./render.yaml) y [`backend/.env.example`](./backend/.env.example)).
