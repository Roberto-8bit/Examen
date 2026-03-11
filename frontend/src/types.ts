export interface Vehicle {
  id: number;
  model: string;
  brand: string;
  year: number;
  pricePerDay: number;
  status: 'Disponible' | 'Alquilado';
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  license: string;
}

export interface Rental {
  id: number;
  vehicleId: number;
  customerId: number;
  startDate: string;
  endDate: string;
  totalPaid: number;
  createdAt: string;
  model?: string;
  brand?: string;
  year?: number;
  customerName?: string;
  customerEmail?: string;
}
