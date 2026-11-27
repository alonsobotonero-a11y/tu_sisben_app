const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve(__dirname, '../database/sisben.db');
console.log('========================================================================');
console.log('  VISUALIZADOR DE BASE DE DATOS SQLITE — SISBÉN IV & VENTANILLA SOCIAL');
console.log('========================================================================');
console.log(`Ubicación del archivo: ${dbPath}\n`);

try {
  const db = new DatabaseSync(dbPath);

  // 1. Usuarios Registrados
  console.log('▶ TABLA: users (Usuarios registrados y planes)');
  const users = db.prepare(`
    SELECT id, username, nombre_completo, tipo_documento, numero_documento, plan, created_at
    FROM users
    ORDER BY id ASC
  `).all();

  if (users.length === 0) {
    console.log('  (No hay usuarios registrados aún)\n');
  } else {
    console.table(users);
  }

  // 2. Historial de Consultas
  console.log('▶ TABLA: consultas_historial (Consultas realizadas en tiempo real)');
  const consultas = db.prepare(`
    SELECT id, user_id, tipo_documento, numero_documento, nombre_ciudadano, grupo_sisben, subgrupo_sisben, municipio, departamento, created_at
    FROM consultas_historial
    ORDER BY id DESC
    LIMIT 25
  `).all();

  if (consultas.length === 0) {
    console.log('  (No hay consultas guardadas aún)\n');
  } else {
    console.table(consultas);
    console.log(`* Mostrando las últimas ${consultas.length} consultas registradas.`);
  }

  console.log('========================================================================');
} catch (error) {
  console.error('[ERROR al leer la base de datos]:', error.message);
}
