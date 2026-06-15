const oracledb = require('oracledb');
require('dotenv').config(); 

async function iniciarConexion() {
    try {
        const conexion = await oracledb.getConnection({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectString: process.env.DB_CONNECTION_STRING
        });
        console.log('✅ ¡Conexión a Oracle XE (XEPDB1) exitosa!');
        return conexion;
    } catch (error) {
        console.error('❌ Error al conectar con Oracle:', error);
        throw error;
    }
}

module.exports = { iniciarConexion };