// app/api/users/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

// DEBUG: Vamos checar se a variável de ambiente está sendo lida
console.log("---- DEBUG API ----");
console.log("Variável de ambiente (POSTGRES_URL):", process.env.POSTGRES_URL ? "Carregada" : "NÃO ENCONTRADA");

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

export async function GET() {
  console.log("---- DEBUG API ----");
  console.log("Requisição GET recebida em /api/users");

  let client;

  try {
    client = await pool.connect();
    console.log("Conexão com o banco estabelecida.");

    const result = await client.query('SELECT id, nome, email, papel FROM seguranca.usuarios');
    console.log("Query executada. Número de linhas:", result.rowCount);

    // DEBUG: Vamos ver os dados que vieram do banco
    console.log("Dados da query:", result.rows);

    return NextResponse.json(result.rows);

  } catch (error) {
    // DEBUG: Se der erro, queremos ver o erro completo
    console.error("---- ERRO DETALHADO NA API ----", error);

    return NextResponse.json({ error: 'Erro ao buscar usuários', details: error.message }, { status: 500 });

  } finally {
    if (client) {
      client.release();
      console.log("Conexão com o banco liberada.");
    }
  }
}