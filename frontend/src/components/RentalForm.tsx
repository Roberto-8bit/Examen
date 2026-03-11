import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Vehicle, Customer } from '../types';

interface Props {
  onRentalCreated: () => void;
  preselectedVehicleId?: number | null;
}

export default function RentalForm({ onRentalCreated, preselectedVehicleId }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ vehicleId: '', customerId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState<{ days: number; total: number } | null>(null);

  useEffect(() => {
    api.getVehicles().then(v => setVehicles(v.filter(x => x.status === 'Disponible')));
    api.getCustomers().then(setCustomers);
  }, []);

  useEffect(() => {
    if (preselectedVehicleId) setForm(f => ({ ...f, vehicleId: String(preselectedVehicleId) }));
  }, [preselectedVehicleId]);

  useEffect(() => {
    if (form.vehicleId && form.startDate && form.endDate) {
      const vehicle = vehicles.find(v => v.id === Number(form.vehicleId));
      const days = Math.ceil((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000);
      setPreview(vehicle && days > 0 ? { days, total: days * vehicle.pricePerDay } : null);
    } else { setPreview(null); }
  }, [form.vehicleId, form.startDate, form.endDate, vehicles]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const rental = await api.createRental({
        vehicleId: Number(form.vehicleId),
        customerId: Number(form.customerId),
        startDate: form.startDate,
        endDate: form.endDate,
      });
      setMessage({ type: 'success', text: `Reserva confirmada. Total: L. ${rental.totalPaid?.toLocaleString('es-HN', { minimumFractionDigits: 2 })}` });
      setForm({ vehicleId: '', customerId: '', startDate: '', endDate: '' });
      setPreview(null);
      onRentalCreated();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-title">
        <h2>Nueva Reserva</h2>
        <p>Asignacion de vehiculo exclusivo a conductor registrado</p>
        <div className="title-line" />
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Vehiculo</label>
              <select value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })} required>
                <option value="">Seleccionar vehiculo disponible</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model} ({v.year}) — L. {v.pricePerDay.toLocaleString('es-HN')}/dia
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Cliente</label>
              <select value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })} required>
                <option value="">Seleccionar conductor</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} — {c.license}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Fecha de Inicio</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Fecha de Devolucion</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
            </div>
          </div>

          {preview && (
            <div className="preview-box" style={{ marginBottom: 20 }}>
              {preview.days} dia{preview.days !== 1 ? 's' : ''} &nbsp;·&nbsp; Total a facturar:&nbsp;
              <strong>L. {preview.total.toLocaleString('es-HN', { minimumFractionDigits: 2 })}</strong>
            </div>
          )}

          {message && <div className={`alert alert-${message.type}`} style={{ marginBottom: 20 }}>{message.text}</div>}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
