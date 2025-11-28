import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({ connectionString: process.env.POSTGRES_URL, ssl: { rejectUnauthorized: false } });

export async function POST(request) {
  let client;
  try {
    const { email, senha } = await request.json();
    client = await pool.connect();
    const result = await client.query('SELECT id, nome, email, papel FROM seguranca.usuarios WHERE email = $1 AND senha = $2', [email, senha]);
    if (result.rowCount === 0) return NextResponse.json({ error: 'Inválido.' }, { status: 401 });
    return NextResponse.json({ message: 'OK', user: result.rows[0] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}