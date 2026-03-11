import type { Vehicle, Customer, Rental } from './types';

const API_URL = 'http://localhost:3001';

export const api = {
  // Vehicles
  getVehicles: async (): Promise<Vehicle[]> => {
    const res = await fetch(`${API_URL}/vehicles`);
    if (!res.ok) throw new Error('Error al obtener vehículos');
    return res.json();
  },

  createVehicle: async (data: Omit<Vehicle, 'id' | 'status'>): Promise<Vehicle> => {
    const res = await fetch(`${API_URL}/vehicles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Error al crear vehículo');
    return json;
  },

  // Customers
  getCustomers: async (): Promise<Customer[]> => {
    const res = await fetch(`${API_URL}/customers`);
    if (!res.ok) throw new Error('Error al obtener clientes');
    return res.json();
  },

  createCustomer: async (data: Omit<Customer, 'id'>): Promise<Customer> => {
    const res = await fetch(`${API_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Error al crear cliente');
    return json;
  },

  // Rentals
  getRentals: async (): Promise<Rental[]> => {
    const res = await fetch(`${API_URL}/rentals`);
    if (!res.ok) throw new Error('Error al obtener alquileres');
    return res.json();
  },

  createRental: async (data: {
    vehicleId: number;
    customerId: number;
    startDate: string;
    endDate: string;
  }): Promise<Rental> => {
    const res = await fetch(`${API_URL}/rentals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Error al crear alquiler');
    return json;
  },
};
