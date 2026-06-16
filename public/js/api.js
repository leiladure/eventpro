const API_BASE = 'http://localhost:3000/api';

const apiClientes = {
  async getAll() {
    const res = await fetch(`${API_BASE}/clientes`);
    if (!res.ok) throw new Error('Error al obtener clientes');
    return res.json();
  },
  async create(data) {
    const res = await fetch(`${API_BASE}/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Error al crear cliente');
    }
    return res.json();
  },
  async delete(id) {
    const res = await fetch(`${API_BASE}/clientes/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar cliente');
    return res.json();
  }
};

const apiEventos = {
  async getAll() {
    const res = await fetch(`${API_BASE}/eventos`);
    if (!res.ok) throw new Error('Error al obtener eventos');
    return res.json();
  },
  async create(data) {
    const res = await fetch(`${API_BASE}/eventos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Error al crear evento');
    }
    return res.json();
  },
  async updateStatus(id, estado) {
    const res = await fetch(`${API_BASE}/eventos/${id}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado })
    });
    if (!res.ok) throw new Error('Error al actualizar estado');
    return res.json();
  },
  async delete(id) {
    const res = await fetch(`${API_BASE}/eventos/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar evento');
    return res.json();
  }
};

const apiProveedores = {
  async getAll() {
    const res = await fetch(`${API_BASE}/proveedores`);
    if (!res.ok) throw new Error('Error al obtener proveedores');
    return res.json();
  },
  async create(data) {
    const res = await fetch(`${API_BASE}/proveedores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Error al crear proveedor');
    }
    return res.json();
  },
  async delete(id) {
    const res = await fetch(`${API_BASE}/proveedores/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar proveedor');
    return res.json();
  }
};

const apiPresupuesto = {
  async getByEvento(eventoId) {
    const res = await fetch(`${API_BASE}/presupuesto/${eventoId}`);
    if (!res.ok) throw new Error('Error al obtener presupuesto');
    return res.json();
  },
  async addDetalle(data) {
    const res = await fetch(`${API_BASE}/presupuesto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al guardar detalle');
    return res.json();
  },
  async deleteDetalle(id) {
    const res = await fetch(`${API_BASE}/presupuesto/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar detalle');
    return res.json();
  }
};