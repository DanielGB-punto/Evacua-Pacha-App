const express = require('express');
const cors = require('cors');
const path = require('path');

const productsRouter = require('./routes/products');
const clientsRouter = require('./routes/clients');
const salesRouter = require('./routes/sales');
const costsRouter = require('./routes/costs');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/sales', salesRouter);
app.use('/api/costs', costsRouter);
app.use('/api/dashboard', dashboardRouter);

app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', '..', 'frontend', 'dist', 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
