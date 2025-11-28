// app/api/projetos/[id]/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Função auxiliar para extrair o ID da URL de forma robusta
function getProjectIdFromRequest(request) {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    return pathParts[pathParts.length - 1]; // O ID é o último segmento
}

// ==========================================================
// FUNÇÃO GET (Buscar Projeto por ID) - CORREÇÃO DE COLUNA
// ==========================================================
export async function GET(request) {
  const projectId = getProjectIdFromRequest(request);
  let client;

  try {
    client = await pool.connect();
    // FIX: Usando minúsculas e sem aspas para nome das colunas
    const result = await client.query(
      'SELECT id, nome, descricao, data_inicio, data_fim_prevista FROM planejamento.projetos WHERE id = $1',
      [projectId]
    );
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Projeto com ID ${projectId} não encontrado.` }, { status: 404 });
    }

    // Retorna os dados do usuário
    return NextResponse.json(result.rows[0]);

  } catch (error) {
    console.error('ERRO ao buscar projeto por ID:', error);
    return NextResponse.json({ error: 'Erro ao buscar projeto por ID', details: error.message }, { status: 500 });

  } finally {
    if (client) client.release();
  }
}

// ==========================================================
// FUNÇÃO PUT (Atualizar Projeto) - Requisito: Editar
// ==========================================================
export async function PUT(request) {
  const projectId = getProjectIdFromRequest(request);
  let client;

  try {
    const { nome, descricao, data_inicio, data_fim_prevista } = await request.json(); 

    if (!nome || !descricao || !data_inicio || !data_fim_prevista) {
        return NextResponse.json({ error: 'Todos os campos são obrigatórios para a atualização.' }, { status: 400 });
    }

    client = await pool.connect();

    // FIX: Usando minúsculas e sem aspas para nome das colunas
    const query = `
      UPDATE planejamento.projetos 
      SET nome = $1, descricao = $2, data_inicio = $3, data_fim_prevista = $4
      WHERE id = $5
      RETURNING id, nome, descricao
    `;
    
    const values = [nome, descricao, data_inicio, data_fim_prevista, projectId];
    const result = await client.query(query, values);
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Projeto com ID ${projectId} não encontrado.` }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);

  } catch (error) {
    console.error('ERRO ao atualizar projeto:', error);
    return NextResponse.json({ error: 'Erro ao atualizar projeto', details: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

// ==========================================================
// FUNÇÃO DELETE (Excluir Projeto) - Requisito: Excluir
// ==========================================================
export async function DELETE(request) {
  const projectId = getProjectIdFromRequest(request);
  let client;

  try {
    client = await pool.connect();
    
    // FIX: Usando minúsculas e sem aspas para nome das colunas
    const query = 'DELETE FROM planejamento.projetos WHERE id = $1 RETURNING id';
    const result = await client.query(query, [projectId]);
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Projeto com ID ${projectId} não encontrado.` }, { status: 404 });
    }

    return NextResponse.json({ message: `Projeto com ID ${projectId} excluído com sucesso.` });

  } catch (error) {
    console.error('ERRO ao excluir projeto:', error);
    return NextResponse.json({ error: 'Erro ao excluir projeto', details: error.message }, { status: 500 });

  } finally {
    if (client) client.release();
  }
}