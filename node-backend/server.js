const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initSqlite } = require('./db/sqlite');
const { initAuthTables } = require('./db/auth');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  })
);

const climateRoutes = require('./routes/climate');
const gddRoutes = require('./routes/gdd');
const ndviRoutes = require('./routes/ndvi');
const sqliteRoutes = require('./routes/sqlite');
const authRoutes = require('./routes/auth');

app.use('/climate', climateRoutes);
app.use('/gdd', gddRoutes);
app.use('/ndvi', ndviRoutes);
app.use('/sqlite', sqliteRoutes);
app.use('/auth', authRoutes);

async function start() {
  try {
    await initSqlite();
    await initAuthTables();
    app.listen(PORT, () => {
      console.log(`Node backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to init SQLite DB:', err.message);
    process.exit(1);
  }
}

start();
