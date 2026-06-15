const express = require('express');
const cors = require('cors');
const path = require('path');
const oracledb = require('oracledb'); 
require('dotenv').config();

const { iniciarConexion } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));


app.get('/api/eventos', async (req, res) => {
    let conexion;
    try {
        conexion = await oracledb.getConnection({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectString: process.env.DB_CONNECTION_STRING
        });

        
        const resultado = await conexion.execute(
            `SELECT e.id_evento, c.nombre_completo AS cliente, e.nombre_evento, e.estado 
             FROM eventos e 
             JOIN clientes c ON e.id_cliente = c.id_cliente`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        
        res.json(resultado.rows);

    } catch (error) {
        console.error("Error al obtener eventos:", error);
        res.status(500).json({ error: 'Error interno de la base de datos' });
    } finally {
        if (conexion) {
            try { await conexion.close(); } catch (err) { console.error(err); }
        }
    }
});

const arrancarServidor = async () => {
    try {
        await iniciarConexion();
        app.listen(PORT, () => {
            console.log(`✨ Servidor web de EventPro corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Error crítico:', error);
    }
};

arrancarServidor();