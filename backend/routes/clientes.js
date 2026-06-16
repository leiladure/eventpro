const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const oracledb = require('oracledb');

router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT ep_id_cliente, ep_nombre, ep_correo, ep_ruc_ci, ep_telefono, ep_direccion FROM ep_clientes ORDER BY ep_id_cliente DESC`
    );
    const rows = result.rows.map(r => ({
      ep_id_cliente: r.EP_ID_CLIENTE,
      ep_nombre:     r.EP_NOMBRE,
      ep_correo:     r.EP_CORREO,
      ep_ruc_ci:     r.EP_RUC_CI,
      ep_telefono:   r.EP_TELEFONO,
      ep_direccion:  r.EP_DIRECCION
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { ep_nombre, ep_correo, ep_ruc_ci, ep_telefono, ep_direccion } = req.body;
  if (!ep_nombre || !ep_correo || !ep_ruc_ci) {
    return res.status(400).json({ error: true, message: 'Nombre, correo y RUC son obligatorios' });
  }
  try {
    const result = await db.execute(
      `INSERT INTO ep_clientes (ep_nombre, ep_correo, ep_ruc_ci, ep_telefono, ep_direccion)
       VALUES (:nombre, :correo, :ruc, :tel, :dir)
       RETURNING ep_id_cliente INTO :id`,
      {
        nombre: ep_nombre, correo: ep_correo, ruc: ep_ruc_ci,
        tel: ep_telefono || null, dir: ep_direccion || null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    res.status(201).json({ ep_id_cliente: result.outBinds.id[0], ep_nombre, ep_correo, ep_ruc_ci, ep_telefono, ep_direccion });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.execute(`DELETE FROM ep_clientes WHERE ep_id_cliente = :id`, [parseInt(req.params.id)]);
    res.json({ message: 'eliminado' });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

module.exports = router;
