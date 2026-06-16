const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const oracledb = require('oracledb');

router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT ep_id_proveedor, ep_nombre_empresa, ep_tipo_servicio, ep_telefono, ep_correo, ep_costo_base
       FROM ep_proveedores ORDER BY ep_tipo_servicio`
    );
    const rows = result.rows.map(r => ({
      ep_id_proveedor:   r.EP_ID_PROVEEDOR,
      ep_nombre_empresa: r.EP_NOMBRE_EMPRESA,
      ep_tipo_servicio:  r.EP_TIPO_SERVICIO,
      ep_telefono:       r.EP_TELEFONO,
      ep_correo:         r.EP_CORREO,
      ep_costo_base:     r.EP_COSTO_BASE
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { ep_nombre_empresa, ep_tipo_servicio, ep_telefono, ep_correo, ep_costo_base } = req.body;
  if (!ep_nombre_empresa || !ep_tipo_servicio) {
    return res.status(400).json({ error: true, message: 'Nombre y tipo son obligatorios' });
  }
  try {
    const result = await db.execute(
      `INSERT INTO ep_proveedores (ep_nombre_empresa, ep_tipo_servicio, ep_telefono, ep_correo, ep_costo_base)
       VALUES (:nombre, :tipo, :tel, :correo, :costo)
       RETURNING ep_id_proveedor INTO :id`,
      {
        nombre: ep_nombre_empresa, tipo: ep_tipo_servicio,
        tel: ep_telefono || null, correo: ep_correo || null,
        costo: ep_costo_base || null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    res.status(201).json({ ep_id_proveedor: result.outBinds.id[0], ...req.body });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.execute(`DELETE FROM ep_proveedores WHERE ep_id_proveedor = :id`, [parseInt(req.params.id)]);
    res.json({ message: 'eliminado' });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

module.exports = router;
