const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cardRoutes = require('./routes/cards');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/cards', cardRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Rift TCG Price Finder API' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
