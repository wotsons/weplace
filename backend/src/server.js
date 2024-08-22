const express = require('express');
const cors = require('cors');

const placeRoutes = require('./routes/placeRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Habilitar CORS
app.use(cors());

// Routes
app.use('/places', placeRoutes);

// Server start
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
