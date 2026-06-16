const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const oracledb = require('oracledb');

router.get('/:eventoId', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT pd.ep_id_detalle, pd.ep_id_evento, pd.ep_id_proveedor,
              p.ep_nombre_empresa, p.ep_tipo_servicio,
              pd.ep_costo_acordado, pd.ep_cantidad
       FROM ep_presupuesto_detalle pd
       JOIN ep_proveedores p ON pd.ep_id_proveedor = p.ep_id_proveedor
       WHERE pd.ep_id_evento = :id`,
      [parseInt(req.params.eventoId)]
    );
    const rows = result.rows.map(r => ({
      ep_id_detalle:    r.EP_ID_DETALLE,
      ep_id_evento:     r.EP_ID_EVENTO,
      ep_id_proveedor:  r.EP_ID_PROVEEDOR,
      ep_nombre_empresa: r.EP_NOMBRE_EMPRESA,
      ep_tipo_servicio: r.EP_TIPO_SERVICIO,
      ep_costo_acordado: r.EP_COSTO_ACORDADO,
      ep_cantidad:      r.EP_CANTIDAD
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { ep_id_evento, ep_id_proveedor, ep_costo_acordado, ep_cantidad } = req.body;
  try {
    const result = await db.execute(
      `INSERT INTO ep_presupuesto_detalle (ep_id_evento, ep_id_proveedor, ep_costo_acordado, ep_cantidad)
       VALUES (:evento, :proveedor, :costo, :cantidad)
       RETURNING ep_id_detalle INTO :id`,
      {
        evento: ep_id_evento, proveedor: ep_id_proveedor,
        costo: ep_costo_acordado, cantidad: ep_cantidad || 1,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    res.status(201).json({ ep_id_detalle: result.outBinds.id[0], ...req.body });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.execute(`DELETE FROM ep_presupuesto_detalle WHERE ep_id_detalle = :id`, [parseInt(req.params.id)]);
    res.json({ message: 'eliminado' });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

module.exports = router;
