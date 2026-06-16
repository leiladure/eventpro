const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const oracledb = require('oracledb');

router.get('/', async (req, res) => {
  try {
    const result = await db.execute(
      `SELECT e.ep_id_evento, e.ep_id_cliente, c.ep_nombre AS ep_nombre_cliente,
              e.ep_titulo, TO_CHAR(e.ep_fecha_evento, 'YYYY-MM-DD') AS ep_fecha_evento,
              e.ep_tipo, e.ep_estado, e.ep_lugar, e.ep_cantidad_invitados,
              NVL((SELECT SUM(pd.ep_costo_acordado * pd.ep_cantidad)
                   FROM ep_presupuesto_detalle pd
                   WHERE pd.ep_id_evento = e.ep_id_evento), 0) AS ep_presupuesto_total
       FROM ep_eventos e
       JOIN ep_clientes c ON e.ep_id_cliente = c.ep_id_cliente
       ORDER BY e.ep_fecha_evento DESC`
    );
    const rows = result.rows.map(r => ({
      ep_id_evento:          r.EP_ID_EVENTO,
      ep_id_cliente:         r.EP_ID_CLIENTE,
      ep_nombre_cliente:     r.EP_NOMBRE_CLIENTE,
      ep_titulo:             r.EP_TITULO,
      ep_fecha_evento:       r.EP_FECHA_EVENTO,
      ep_tipo:               r.EP_TIPO,
      ep_estado:             r.EP_ESTADO,
      ep_lugar:              r.EP_LUGAR,
      ep_cantidad_invitados: r.EP_CANTIDAD_INVITADOS,
      ep_presupuesto_total:  r.EP_PRESUPUESTO_TOTAL
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { ep_id_cliente, ep_titulo, ep_fecha_evento, ep_tipo, ep_lugar, ep_cantidad_invitados, ep_estado } = req.body;
  if (!ep_id_cliente || !ep_titulo || !ep_fecha_evento) {
    return res.status(400).json({ error: true, message: 'Cliente, título y fecha son obligatorios' });
  }
  try {
    const result = await db.execute(
      `INSERT INTO ep_eventos (ep_id_cliente, ep_titulo, ep_fecha_evento, ep_tipo, ep_estado, ep_lugar, ep_cantidad_invitados)
       VALUES (:cliente, :titulo, TO_DATE(:fecha, 'YYYY-MM-DD'), :tipo, :estado, :lugar, :invitados)
       RETURNING ep_id_evento INTO :id`,
      {
        cliente: ep_id_cliente, titulo: ep_titulo, fecha: ep_fecha_evento,
        tipo: ep_tipo || null, estado: ep_estado || 'Pendiente',
        lugar: ep_lugar || null, invitados: ep_cantidad_invitados || null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    res.status(201).json({ ep_id_evento: result.outBinds.id[0], ...req.body, ep_presupuesto_total: 0 });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.patch('/:id/estado', async (req, res) => {
  const { estado } = req.body;
  try {
    await db.execute(`UPDATE ep_eventos SET ep_estado = :estado WHERE ep_id_evento = :id`,
      { estado, id: parseInt(req.params.id) });
    res.json({ message: 'actualizado' });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const conn = await db.getConnection();
  try {
    await conn.execute(`DELETE FROM ep_presupuesto_detalle WHERE ep_id_evento = :id`, [id], { autoCommit: false });
    await conn.execute(`DELETE FROM ep_eventos WHERE ep_id_evento = :id`, [id], { autoCommit: false });
    await conn.commit();
    res.json({ message: 'eliminado' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: true, message: err.message });
  } finally {
    await conn.close();
  }
});

module.exports = router;
