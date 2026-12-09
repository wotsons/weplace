require('dotenv').config();
const express = require('express');
const cors = require('cors');

const placeRoutes = require('./routes/placeRoutes');

const app = express();
const PORT = process.env.PORT || 3333;

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/places', placeRoutes);

// Server start
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
