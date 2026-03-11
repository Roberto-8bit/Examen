import type { Vehicle } from '../types';

interface Props {
  vehicles: Vehicle[];
  onRent: (vehicleId: number) => void;
}

export default function VehicleCatalog({ vehicles, onRent }: Props) {
  const available = vehicles.filter(v => v.status === 'Disponible').length;
  const rented    = vehicles.filter(v => v.status === 'Alquilado').length;
  const total     = vehicles.length;

  return (
    <div>
      <div className="page-title">
        <h2>Flota Exclusiva</h2>
        <p>Coleccion de vehiculos de alto rendimiento y lujo</p>
        <div className="title-line" />
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value gold">{total}</div>
          <div className="stat-label">Vehiculos en flota</div>
        </div>
        <div className="stat-card">
          <div className="stat-value green">{available}</div>
          <div className="stat-label">Disponibles</div>
        </div>
        <div className="stat-card">
          <div className="stat-value red">{rented}</div>
          <div className="stat-label">En circulacion</div>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <p className="empty">La flota esta vacia. Registre el primer vehiculo.</p>
      ) : (
        <div className="vehicles-grid">
          {vehicles.map(vehicle => {
            const isRented = vehicle.status === 'Alquilado';
            return (
              <div key={vehicle.id} className={`vehicle-card ${isRented ? 'rented' : 'available'}`}>
                <div className="vehicle-brand">{vehicle.brand}</div>
                <div className="vehicle-name">{vehicle.model}</div>

                <div className="vehicle-meta">
                  <div className="vehicle-meta-item">
                    <span className="vehicle-meta-label">Año</span>
                    <span className="vehicle-meta-value">{vehicle.year}</span>
                  </div>
                  <div className="vehicle-meta-item">
                    <span className="vehicle-meta-label">Estado</span>
                    <span className={`vehicle-status-badge ${isRented ? 'badge-rented' : 'badge-available'}`}>
                      {vehicle.status}
                    </span>
                  </div>
                </div>

                <div className="vehicle-price-row">
                  <div>
                    <div className="vehicle-price-label">Por dia</div>
                    <div className="vehicle-price">
                      L. {vehicle.pricePerDay.toLocaleString('es-HN')}
                    </div>
                  </div>
                  {isRented ? (
                    <button className="btn btn-disabled btn-sm" disabled>En circulacion</button>
                  ) : (
                    <button className="btn btn-success btn-sm" onClick={() => onRent(vehicle.id)}>
                      Reservar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
