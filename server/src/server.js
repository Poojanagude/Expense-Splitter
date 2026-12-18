require('dotenv').config();
const app = require('./app');
const connect = require('./config/db');
const port = process.env.PORT || 5000;
connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/expense-splitter')
  .then(() => app.listen(port, () => console.log(`API on :${port}`)))
  .catch((e) => { console.error('Mongo connection failed:', e.message); process.exit(1); });
