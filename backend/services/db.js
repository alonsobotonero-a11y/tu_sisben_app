/**
 * Gestor de Base de Datos SQLite para Sisbén App & Ventanilla Social DNP
 * Utiliza el motor nativo SQLite de Node.js (node:sqlite)
 * Archivo de Base de Datos: backend/database/sisben.db
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const defaultDbPath = path.join(__dirname, '..', 'database', 'sisben.db');
const dbPath = process.env.DB_PATH ? path.resolve(process.env.DB_PATH) : defaultDbPath;
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new DatabaseSync(dbPath);

// Configurar pragmas para integridad y rendimiento
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

/**
 * Inicialización de Tablas y Migraciones
 */
function initDatabase() {
  console.log(`[Database] Inicializando base de datos SQLite en: ${dbPath}`);

  // 1. Tabla de Usuarios
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nombre_completo TEXT NOT NULL,
      tipo_documento TEXT DEFAULT 'CC',
      numero_documento TEXT,
      role TEXT DEFAULT 'CIUDADANO',
      plan TEXT DEFAULT 'GRATIS',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Migración para columna plan si la tabla ya existía
  try {
    db.exec("ALTER TABLE users ADD COLUMN plan TEXT DEFAULT 'GRATIS';");
  } catch (e) {
    // Columna ya existe
  }

  // 2. Tabla de Historial de Consultas
  db.exec(`
    CREATE TABLE IF NOT EXISTS consultas_historial (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      tipo_documento TEXT NOT NULL,
      numero_documento TEXT NOT NULL,
      nombre_ciudadano TEXT,
      grupo_sisben TEXT,
      subgrupo_sisben TEXT,
      municipio TEXT,
      departamento TEXT,
      fuente TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);

  // 3. Crear usuario administrador inicial si no existe
  const adminCheck = db.prepare('SELECT id FROM users WHERE username = ?').get('admin@sisben.gov.co');
  if (!adminCheck) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('admin123', salt);
    db.prepare(`
      INSERT INTO users (username, password_hash, nombre_completo, role, plan)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin@sisben.gov.co', hash, 'Administrador del Sistema', 'ADMIN', 'GOLD');
    console.log('[Database] Usuario administrador inicial creado: admin@sisben.gov.co / admin123 (Plan GOLD)');
  }

  // 4. Crear usuario de prueba inicial si no existe
  const testCheck = db.prepare('SELECT id FROM users WHERE username = ?').get('ciudadano@ejemplo.com');
  if (!testCheck) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('password123', salt);
    db.prepare(`
      INSERT INTO users (username, password_hash, nombre_completo, tipo_documento, numero_documento, role, plan)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('ciudadano@ejemplo.com', hash, 'María Camila Rodríguez', 'CC', '1000123456', 'CIUDADANO', 'GRATIS');
    console.log('[Database] Usuario de prueba inicial creado: ciudadano@ejemplo.com / password123 (Plan GRATIS)');
  }
}

// Inicializar de inmediato al importar
initDatabase();

/**
 * Operaciones sobre Usuarios
 */
function createUser({ username, password, nombreCompleto, tipoDocumento = 'CC', numeroDocumento = '', role = 'CIUDADANO', plan = 'GRATIS' }) {
  const cleanUsername = username.toLowerCase().trim();
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUsername);
  if (existing) {
    throw new Error('El correo o nombre de usuario ya está registrado.');
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const stmt = db.prepare(`
    INSERT INTO users (username, password_hash, nombre_completo, tipo_documento, numero_documento, role, plan)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(cleanUsername, passwordHash, nombreCompleto.trim(), tipoDocumento, numeroDocumento.trim(), role, plan.toUpperCase());

  return {
    id: Number(result.lastInsertRowid),
    username: cleanUsername,
    nombreCompleto: nombreCompleto.trim(),
    tipoDocumento,
    numeroDocumento: numeroDocumento.trim(),
    role,
    plan: plan.toUpperCase()
  };
}

function findUserByUsername(username) {
  if (!username) return null;
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username.toLowerCase().trim());
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    passwordHash: row.password_hash,
    nombreCompleto: row.nombre_completo,
    tipoDocumento: row.tipo_documento,
    numeroDocumento: row.numero_documento,
    role: row.role,
    plan: (row.plan || 'GRATIS').toUpperCase(),
    createdAt: row.created_at
  };
}

function verifyUserPassword(username, password) {
  const user = findUserByUsername(username);
  if (!user) return null;

  const valid = bcrypt.compareSync(password, user.passwordHash);
  if (!valid) return null;

  return {
    id: user.id,
    username: user.username,
    nombreCompleto: user.nombreCompleto,
    tipoDocumento: user.tipoDocumento,
    numeroDocumento: user.numeroDocumento,
    role: user.role,
    plan: user.plan
  };
}

function findUserById(id) {
  const row = db.prepare('SELECT id, username, nombre_completo, tipo_documento, numero_documento, role, plan, created_at FROM users WHERE id = ?').get(id);
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    nombreCompleto: row.nombre_completo,
    tipoDocumento: row.tipo_documento,
    numeroDocumento: row.numero_documento,
    role: row.role,
    plan: (row.plan || 'GRATIS').toUpperCase(),
    createdAt: row.created_at
  };
}

/**
 * Gestión de Planes y Cuotas (Plan Gratis vs Plan Gold)
 * - Plan Gratis: 5 consultas cada 3 meses (90 días)
 * - Plan Gold: Consultas ilimitadas + acompañamiento para aplicar
 */
function getUserPlanInfo(userId) {
  if (!userId) {
    return {
      plan: 'INVITADO',
      esGold: false,
      maxConsultasTrimestre: 5,
      consultasUsadasTrimestre: 0,
      consultasRestantes: 5,
      ilimitado: false
    };
  }

  const user = findUserById(userId);
  if (!user) {
    throw new Error('Usuario no encontrado.');
  }

  const plan = (user.plan || 'GRATIS').toUpperCase();
  const esGold = plan === 'GOLD';

  // Contar consultas realizadas en los últimos 90 días (3 meses)
  const countRow = db.prepare(`
    SELECT COUNT(*) as total FROM consultas_historial
    WHERE user_id = ? AND created_at >= datetime('now', '-90 days')
  `).get(userId);

  const consultasUsadas = Number(countRow?.total || 0);

  if (esGold) {
    return {
      userId,
      plan: 'GOLD',
      nombrePlan: 'Plan Gold (Ilimitado & Acompañamiento VIP)',
      esGold: true,
      ilimitado: true,
      maxConsultasTrimestre: 'Ilimitadas',
      consultasUsadasTrimestre: consultasUsadas,
      consultasRestantes: 'Ilimitadas',
      beneficiosGold: [
        'Consultas ilimitadas de Sisbén IV y RUI',
        'Acompañamiento e instrucciones paso a paso para postularse a subsidios',
        'Formatos y modelos de cartas para trámites oficiales',
        'Prioridad en alertas de convocatorias abiertas'
      ]
    };
  }

  // Plan Gratis: 5 consultas cada 3 meses
  const maxGratis = 5;
  const restantes = Math.max(0, maxGratis - consultasUsadas);

  return {
    userId,
    plan: 'GRATIS',
    nombrePlan: 'Plan Gratis (5 consultas cada 3 meses)',
    esGold: false,
    ilimitado: false,
    maxConsultasTrimestre: maxGratis,
    consultasUsadasTrimestre: consultasUsadas,
    consultasRestantes: restantes,
    limiteAlcanzado: restantes <= 0
  };
}

function updateUserPlan(userId, nuevoPlan) {
  const p = nuevoPlan.toUpperCase();
  if (p !== 'GRATIS' && p !== 'GOLD') {
    throw new Error("El plan debe ser 'GRATIS' o 'GOLD'.");
  }

  db.prepare(`
    UPDATE users
    SET plan = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(p, userId);

  return getUserPlanInfo(userId);
}

/**
 * Operaciones sobre Historial de Consultas
 */
function saveConsultaHistorial({ userId = null, tipoDocumento, numeroDocumento, nombreCiudadano, grupoSisben, subgrupoSisben, municipio, departamento, fuente }) {
  const stmt = db.prepare(`
    INSERT INTO consultas_historial (user_id, tipo_documento, numero_documento, nombre_ciudadano, grupo_sisben, subgrupo_sisben, municipio, departamento, fuente)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    userId,
    tipoDocumento,
    numeroDocumento,
    nombreCiudadano || 'No registrado',
    grupoSisben || '',
    subgrupoSisben || '',
    municipio || '',
    departamento || '',
    fuente || 'Ventanilla Social DNP'
  );
}

function getHistorialByUser(userId, limit = 20) {
  if (!userId) return [];
  const rows = db.prepare(`
    SELECT * FROM consultas_historial
    WHERE user_id = ?
    ORDER BY id DESC
    LIMIT ?
  `).all(userId, limit);

  return rows.map(r => ({
    id: r.id,
    tipoDocumento: r.tipo_documento,
    numeroDocumento: r.numero_documento,
    nombreCiudadano: r.nombre_ciudadano,
    grupoSisben: r.grupo_sisben,
    subgrupoSisben: r.subgrupo_sisben,
    municipio: r.municipio,
    departamento: r.departamento,
    fuente: r.fuente,
    createdAt: r.created_at
  }));
}

module.exports = {
  db,
  dbPath,
  createUser,
  findUserByUsername,
  verifyUserPassword,
  findUserById,
  getUserPlanInfo,
  updateUserPlan,
  saveConsultaHistorial,
  getHistorialByUser
};
