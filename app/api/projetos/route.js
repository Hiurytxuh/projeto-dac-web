// app/api/projetos/route.js - CÓDIGO FINAL (Minúsculas sem aspas)
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// ==========================================================
// FUNÇÃO GET (Listar Projetos)
// ==========================================================
export async function GET() {
  let client;
  try {
    client = await pool.connect();
    // SQL CORRETO: Minúsculas e sem aspas (corresponde à nova tabela)
    const query = 'SELECT id, nome, descricao, data_inicio, data_fim_prevista FROM planejamento.projetos ORDER BY id ASC';
    const result = await client.query(query);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("ERRO ao buscar projetos:", error);
    return NextResponse.json({ error: 'Erro ao buscar projetos', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

// ==========================================================
// FUNÇÃO POST (Incluir Novo Projeto)
// ==========================================================
export async function POST(request) {
  let client;
  try {
    const { nome, descricao, data_inicio, data_fim_prevista } = await request.json();

    if (!nome || !descricao || !data_inicio || !data_fim_prevista) {
        return new Response(JSON.stringify({ error: 'Todos os campos são obrigatórios.' }), { status: 400 });
    }

    client = await pool.connect();
    
    // SQL CORRETO: Minúsculas e sem aspas (corresponde à nova tabela)
    const query = `
      INSERT INTO planejamento.projetos (nome, descricao, data_inicio, data_fim_prevista) 
      VALUES ($1, $2, $3, $4) 
      RETURNING id, nome, descricao
    `;
    
    const values = [nome, descricao, data_inicio, data_fim_prevista];
    const result = await client.query(query, values);
    
    return new Response(JSON.stringify(result.rows[0]), { status: 201 });

  } catch (error) {
    console.error('ERRO ao inserir projeto:', error);
    return new Response(JSON.stringify({ error: 'Erro ao inserir projeto', details: error.message }), { status: 500 });
  } finally {
    if (client) client.release();
  }
}