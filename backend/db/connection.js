const oracledb = require('oracledb');
require('dotenv').config();

let pool;

async function createPool() {
  pool = await oracledb.createPool({
    user:          process.env.DB_USER,
    password:      process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
    poolMin:       2,
    poolMax:       10,
    poolIncrement: 1,
  });
  console.log('✅ Oracle conectado');
  return pool;
}

async function getConnection() {
  return pool.getConnection();
}

async function execute(sql, binds = [], opts = {}) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
      ...opts
    });
    return result;
  } finally {
    await conn.close();
  }
}

module.exports = { createPool, getConnection, execute };