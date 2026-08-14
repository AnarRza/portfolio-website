const { Client } = require('pg');
const fs = require('fs');
const dotenv = require('dotenv');

const envLocal = dotenv.parse(fs.readFileSync('.env.local'));
const client = new Client({ connectionString: envLocal.DATABASE_URL });
client.connect().then(() => {
  return client.query("SELECT tablename FROM pg_tables WHERE schemaname='public'");
}).then(res => {
  console.log('Tables:', res.rows.map(r => r.tablename).join(', '));
  client.end();
}).catch(err => {
  console.error('Error:', err.message);
  client.end();
});
