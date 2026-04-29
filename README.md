# Gestión de Negocios

Aplicación completa para gestión de pequeños negocios: ventas, costos, ganancias, inventario y análisis con gráficos.

## Funcionalidades

- **Dashboard**: Resumen de ingresos, gastos, ganancias y alertas importantes
- **Productos**: CRUD completo con control de stock y alertas de stock bajo
- **Ventas**: Registro de ventas con descuento automático de stock
- **Costos**: Registro de costos operativos y de productos
- **Clientes**: Gestión de clientes asociables a ventas
- **Análisis**: Gráficos de barras, circulares y tendencias de ganancias

## Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Base de datos | SQLite (better-sqlite3) |
| Gráficos | Recharts |
| Iconos | Lucide React |

## Instalación

### Requisitos previos
- Node.js 18+

### Pasos

1. Clonar el repositorio:
```bash
git clone https://github.com/DanielGB-punto/gestion-negocio.git
cd gestion-negocio
```

2. Instalar dependencias del backend:
```bash
cd backend
npm install
```

3. Instalar dependencias del frontend:
```bash
cd ../frontend
npm install
```

4. Iniciar el backend (puerto 3001):
```bash
cd ../backend
npm run dev
```

5. En otra terminal, iniciar el frontend (puerto 5173):
```bash
cd frontend
npm run dev
```

6. Abrir en el navegador: http://localhost:5173

## Estructura del proyecto

```
gestion-negocio/
├── backend/
│   ├── src/
│   │   ├── index.js          # Servidor Express
│   │   ├── database.js       # Configuración SQLite
│   │   └── routes/
│   │       ├── products.js   # CRUD de productos
│   │       ├── clients.js    # CRUD de clientes
│   │       ├── sales.js      # Registro de ventas
│   │       ├── costs.js      # Registro de costos
│   │       └── dashboard.js  # Resumen y análisis
│   ├── data/                 # Base de datos SQLite
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Rutas principales
│   │   ├── components/
│   │   │   └── Layout.jsx    # Sidebar + navegación
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx # Panel principal
│   │   │   ├── Products.jsx  # Gestión de productos
│   │   │   ├── Sales.jsx     # Registro de ventas
│   │   │   ├── Costs.jsx     # Registro de costos
│   │   │   ├── Clients.jsx   # Gestión de clientes
│   │   │   └── Analytics.jsx # Gráficos y análisis
│   │   └── services/
│   │       └── api.js        # Cliente API
│   └── package.json
└── README.md
```

## API Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET/POST | `/api/products` | Listar / Crear productos |
| PUT/DELETE | `/api/products/:id` | Editar / Eliminar producto |
| GET/POST | `/api/clients` | Listar / Crear clientes |
| PUT/DELETE | `/api/clients/:id` | Editar / Eliminar cliente |
| GET/POST | `/api/sales` | Listar / Crear ventas |
| DELETE | `/api/sales/:id` | Eliminar venta (restaura stock) |
| GET/POST | `/api/costs` | Listar / Crear costos |
| PUT/DELETE | `/api/costs/:id` | Editar / Eliminar costo |
| GET | `/api/dashboard/summary` | Resumen financiero |
| GET | `/api/dashboard/sales-by-period` | Ventas agrupadas |
| GET | `/api/dashboard/costs-distribution` | Distribución de costos |
| GET | `/api/dashboard/profit-trend` | Tendencia de ganancias |
| GET | `/api/dashboard/top-products` | Productos más vendidos |
| GET | `/api/dashboard/alerts` | Alertas del sistema |

## Mejoras futuras

- Exportar reportes a PDF/Excel
- Autenticación de usuarios
- Modo oscuro
- Notificaciones push
- Respaldos automáticos
- Filtros avanzados por fecha
- Múltiples sucursales
