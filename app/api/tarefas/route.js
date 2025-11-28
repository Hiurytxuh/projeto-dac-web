// app/api/tarefas/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// ==========================================================
// FUNÇÃO GET (Listar Tarefas)
// ==========================================================
export async function GET() {
  let client;
  try {
    client = await pool.connect();
    // Query para listar todas as tarefas
    const query = 'SELECT id, nome, descricao, data_vencimento, status, projeto_id FROM planejamento.tarefas ORDER BY id ASC';
    const result = await client.query(query);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("ERRO ao buscar tarefas:", error);
    return NextResponse.json({ error: 'Erro ao buscar tarefas', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

// ==========================================================
// FUNÇÃO POST (Incluir Nova Tarefa)
// ==========================================================
export async function POST(request) {
  let client;
  try {
    const { nome, descricao, data_vencimento, status, projeto_id } = await request.json();

    // Validação
    if (!nome || !data_vencimento || !projeto_id || !status) {
        return NextResponse.json({ error: 'Todos os campos são obrigatórios.' }, { status: 400 });
    }
    
    // Converte status para MAIÚSCULAS (ex: "pendente" -> "PENDENTE")
    const statusParaDB = status.toUpperCase(); 

    client = await pool.connect();
    
    // Query de INSERT
    // Removemos o cast explícito para evitar erros de sintaxe, o Postgres converte string para ENUM automaticamente
    const query = `
      INSERT INTO planejamento.tarefas (nome, descricao, data_vencimento, status, projeto_id) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING id, nome, projeto_id
    `;
    
    const values = [nome, descricao, data_vencimento, statusParaDB, projeto_id];
    const result = await client.query(query, values);
    
    return NextResponse.json(result.rows[0], { status: 201 });

  } catch (error) {
    console.error('ERRO ao inserir tarefa:', error);
    // Retorna o erro exato para o front-end (ex: violação de FK)
    return NextResponse.json({ error: 'Erro ao cadastrar.', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}