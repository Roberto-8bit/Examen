import { useState } from 'react';
import { api } from '../api';

interface Props { onCustomerCreated: () => void; }

export default function CustomerForm({ onCustomerCreated }: Props) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', license: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api.createCustomer(form);
      setMessage({ type: 'success', text: 'Cliente registrado en el sistema.' });
      setForm({ name: '', phone: '', email: '', license: '' });
      onCustomerCreated();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-title">
        <h2>Nuevo Cliente</h2>
        <p>Registro de conductor para acceso a la flota</p>
        <div className="title-line" />
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre Completo</label>
              <input type="text" placeholder="Nombre del conductor" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Telefono</label>
              <input type="text" placeholder="9999-9999" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Correo Electronico</label>
              <input type="email" placeholder="correo@dominio.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>No. de Licencia</label>
              <input type="text" placeholder="LIC-00000" value={form.license}
                onChange={e => setForm({ ...form, license: e.target.value })} required />
            </div>
          </div>
          {message && <div className={`alert alert-${message.type}`} style={{ marginBottom: 20 }}>{message.text}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Procesando...' : 'Registrar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
