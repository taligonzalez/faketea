import pg from 'pg'
import dotenv from 'dotenv'

// Load .env from the repo root, regardless of the directory the server is started from.
dotenv.config({ path: new URL('../.env', import.meta.url) });

const { Pool } = pg;

const pool = new Pool({
    database: process.env.PSQL_DATABASE,
    host: process.env.PSQL_HOST,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT),
    user: process.env.PSQL_USER,
    ssl: {rejectUnauthorized: false},
    idleTimeoutMillis: 0,
    keepAlive: true,
})

pool.on('error', (err) => {
    console.error('Idle database client error:', err);
})

export default pool;