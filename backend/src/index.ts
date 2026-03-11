import express, { Request, Response } from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';
import initSqlJs, { Database } from 'sql.js';

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, '../prisma/dev.db');

let db: Database;

async function initDB() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
    db.run(`
      CREATE TABLE IF NOT EXISTS Vehicle (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        model TEXT NOT NULL,
        brand TEXT NOT NULL,
        year INTEGER NOT NULL,
        pricePerDay REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'Disponible'
      );
      CREATE TABLE IF NOT EXISTS Customer (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        license TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS Rental (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicleId INTEGER NOT NULL,
        customerId INTEGER NOT NULL,
        startDate TEXT NOT NULL,
        endDate TEXT NOT NULL,
        totalPaid REAL NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY (vehicleId) REFERENCES Vehicle(id),
        FOREIGN KEY (customerId) REFERENCES Customer(id)
      );
    `);
  }
  console.log('Database initialized');
}

function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function runQuery(sql: string, params: any[] = []) {
  db.run(sql, params);
  saveDB();
}

function queryAll(sql: string, params: any[] = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: any[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql: string, params: any[] = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

// GET /vehicles - Return all vehicles (with optional filter)
app.get('/vehicles', (_req: Request, res: Response) => {
  try {
    const vehicles = queryAll('SELECT * FROM Vehicle ORDER BY id ASC');
    res.json(vehicles);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /vehicles - Register a new vehicle
app.post('/vehicles', (req: Request, res: Response) => {
  const { model, brand, year, pricePerDay } = req.body;
  if (!model || !brand || !year || !pricePerDay) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }
  try {
    runQuery(
      'INSERT INTO Vehicle (model, brand, year, pricePerDay, status) VALUES (?, ?, ?, ?, ?)',
      [model, brand, Number(year), Number(pricePerDay), 'Disponible']
    );
    const vehicle = queryOne('SELECT * FROM Vehicle WHERE id = last_insert_rowid()');
    res.status(201).json(vehicle);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /customers - Return all customers
app.get('/customers', (_req: Request, res: Response) => {
  try {
    const customers = queryAll('SELECT * FROM Customer ORDER BY id ASC');
    res.json(customers);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /customers - Register a new customer
app.post('/customers', (req: Request, res: Response) => {
  const { name, phone, email, license } = req.body;
  if (!name || !phone || !email || !license) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }
  try {
    runQuery(
      'INSERT INTO Customer (name, phone, email, license) VALUES (?, ?, ?, ?)',
      [name, phone, email, license]
    );
    const customer = queryOne('SELECT * FROM Customer WHERE id = last_insert_rowid()');
    res.status(201).json(customer);
  } catch (err: any) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'El email o licencia ya existe' });
    }
    res.status(500).json({ error: err.message });
  }
});

// POST /rentals - Register a rental
app.post('/rentals', (req: Request, res: Response) => {
  const { vehicleId, customerId, startDate, endDate } = req.body;
  if (!vehicleId || !customerId || !startDate || !endDate) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }

  try {
    // Check vehicle exists and is available
    const vehicle = queryOne('SELECT * FROM Vehicle WHERE id = ?', [vehicleId]);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehículo no encontrado' });
    }
    if (vehicle.status === 'Alquilado') {
      return res.status(400).json({ error: 'El vehículo ya está alquilado' });
    }

    // Check customer exists
    const customer = queryOne('SELECT * FROM Customer WHERE id = ?', [customerId]);
    if (!customer) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Calculate total
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 0) {
      return res.status(400).json({ error: 'La fecha de fin debe ser posterior a la de inicio' });
    }
    const totalPaid = days * vehicle.pricePerDay;

    // Create rental
    runQuery(
      'INSERT INTO Rental (vehicleId, customerId, startDate, endDate, totalPaid, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      [vehicleId, customerId, startDate, endDate, totalPaid, new Date().toISOString()]
    );

    // Update vehicle status
    runQuery('UPDATE Vehicle SET status = ? WHERE id = ?', ['Alquilado', vehicleId]);

    const rental = queryOne('SELECT * FROM Rental WHERE id = last_insert_rowid()');
    res.status(201).json({ ...rental, totalPaid, days });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /rentals - Return all rentals with vehicle and customer info
app.get('/rentals', (_req: Request, res: Response) => {
  try {
    const rentals = queryAll(`
      SELECT r.*, 
        v.model, v.brand, v.year,
        c.name as customerName, c.email as customerEmail
      FROM Rental r
      JOIN Vehicle v ON r.vehicleId = v.id
      JOIN Customer c ON r.customerId = c.id
      ORDER BY r.id ASC
    `);
    res.json(rentals);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3001;
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
});
