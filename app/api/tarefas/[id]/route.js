// app/api/tarefas/[id]/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Helper para ler ID da URL (evita bug do Next.js)
function getTarefaIdFromRequest(request) {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    return pathParts[pathParts.length - 1]; 
}

// GET por ID
export async function GET(request) {
  const tarefaId = getTarefaIdFromRequest(request);
  let client;
  try {
    client = await pool.connect();
    const result = await client.query('SELECT * FROM planejamento.tarefas WHERE id = $1', [tarefaId]);
    if (result.rowCount === 0) return NextResponse.json({ error: `Tarefa não encontrada.` }, { status: 404 });
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar tarefa', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

// PUT (Editar)
export async function PUT(request) {
  const tarefaId = getTarefaIdFromRequest(request);
  let client;
  try {
    const { nome, descricao, data_vencimento, status, projeto_id } = await request.json(); 
    const statusParaDB = status.toUpperCase();

    client = await pool.connect();
    const query = `
      UPDATE planejamento.tarefas 
      SET nome = $1, descricao = $2, data_vencimento = $3, status = $4, projeto_id = $5
      WHERE id = $6
      RETURNING id, nome
    `;
    const values = [nome, descricao, data_vencimento, statusParaDB, projeto_id, tarefaId];
    const result = await client.query(query, values);
    
    if (result.rowCount === 0) return NextResponse.json({ error: `Tarefa não encontrada.` }, { status: 404 });
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

// DELETE (Excluir)
export async function DELETE(request) {
  const tarefaId = getTarefaIdFromRequest(request);
  let client;
  try {
    client = await pool.connect();
    const result = await client.query('DELETE FROM planejamento.tarefas WHERE id = $1 RETURNING id', [tarefaId]);
    if (result.rowCount === 0) return NextResponse.json({ error: `Tarefa não encontrada.` }, { status: 404 });
    return NextResponse.json({ message: `Sucesso.` });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao excluir', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}