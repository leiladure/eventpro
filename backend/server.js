const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { createPool } = require('./db/connection');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/clientes',    require('./routes/clientes'));
app.use('/api/eventos',     require('./routes/eventos'));
app.use('/api/proveedores', require('./routes/proveedores'));
app.use('/api/presupuesto', require('./routes/presupuesto'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

async function start() {
  await createPool();
  app.listen(PORT, () => {
    console.log('Servidor corriendo en http://localhost:' + PORT);
  });
}

start();