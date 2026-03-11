import { useState } from 'react';
import { api } from '../api';

interface Props { onVehicleCreated: () => void; }

const EXOTIC_BRANDS = [
  'Lamborghini','Ferrari','Bugatti','Pagani','Koenigsegg',
  'McLaren','Aston Martin','Bentley','Rolls-Royce','Maserati',
  'Porsche','Mercedes-Benz AMG','BMW M','Lotus','Alfa Romeo',
  'De Tomaso','Rimac','SSC North America','Hennessey'
];

export default function VehicleForm({ onVehicleCreated }: Props) {
  const [form, setForm] = useState({ model: '', brand: '', year: '', pricePerDay: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api.createVehicle({ model: form.model, brand: form.brand, year: Number(form.year), pricePerDay: Number(form.pricePerDay) });
      setMessage({ type: 'success', text: 'Vehiculo incorporado a la flota.' });
      setForm({ model: '', brand: '', year: '', pricePerDay: '' });
      onVehicleCreated();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-title">
        <h2>Nuevo Vehiculo</h2>
        <p>Incorporar un nuevo ejemplar a la coleccion</p>
        <div className="title-line" />
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Marca</label>
              <select value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} required>
                <option value="">Seleccionar marca</option>
                {EXOTIC_BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Modelo</label>
              <input type="text" placeholder="Ej: Huracan EVO" value={form.model}
                onChange={e => setForm({ ...form, model: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Año</label>
              <input type="number" placeholder="2024" value={form.year}
                onChange={e => setForm({ ...form, year: e.target.value })} min="2000" max="2025" required />
            </div>
            <div className="form-group">
              <label>Precio por dia (L.)</label>
              <input type="number" placeholder="25000" value={form.pricePerDay}
                onChange={e => setForm({ ...form, pricePerDay: e.target.value })} min="1" step="0.01" required />
            </div>
          </div>
          {message && <div className={`alert alert-${message.type}`} style={{ marginBottom: 20 }}>{message.text}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Procesando...' : 'Incorporar a la Flota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
