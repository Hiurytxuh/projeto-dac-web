// app/api/users/[id]/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Função auxiliar para extrair o ID da URL, contornando o erro de compilação do Next.js
function getUserIdFromRequest(request) {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    // O ID é o último segmento da URL (/api/users/ID)
    return pathParts[pathParts.length - 1];
}

// ==========================================================
// FUNÇÃO GET (Buscar Usuário por ID)
// ==========================================================
export async function GET(request) {
  const userId = getUserIdFromRequest(request); // Leitura segura do ID
  let client;

  try {
    client = await pool.connect();
    const result = await client.query(
      'SELECT id, nome, email, papel FROM seguranca.usuarios WHERE id = $1',
      [userId]
    );
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Usuário com ID ${userId} não encontrado.` }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);

  } catch (error) {
    console.error('ERRO ao buscar usuário por ID:', error);
    return NextResponse.json({ error: 'Erro ao buscar usuário por ID', details: error.message }, { status: 500 });

  } finally {
    if (client) {
      client.release();
    }
  }
}

// ==========================================================
// FUNÇÃO PUT (Atualizar Usuário) - Requisito: Editar
// ==========================================================
export async function PUT(request) {
  const userId = getUserIdFromRequest(request); // Leitura segura do ID
  let client;

  try {
    const { nome, email, papel } = await request.json(); 

    if (!nome || !email || !papel) {
        return NextResponse.json({ error: 'Nome, Email e Papel são obrigatórios para a atualização.' }, { status: 400 });
    }

    client = await pool.connect();

    // Query de UPDATE
    const query = `
      UPDATE seguranca.usuarios 
      SET nome = $1, email = $2, papel = $3
      WHERE id = $4
      RETURNING id, nome, email, papel
    `;
    
    const values = [nome, email, papel, userId];
    const result = await client.query(query, values);
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Usuário com ID ${userId} não encontrado.` }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);

  } catch (error) {
    console.error('ERRO ao atualizar usuário:', error);
    return NextResponse.json({ error: 'Erro ao atualizar usuário', details: error.message }, { status: 500 });

  } finally {
    if (client) {
      client.release();
    }
  }
}


// ==========================================================
// FUNÇÃO DELETE (Excluir Usuário) - Requisito: Excluir
// ==========================================================
export async function DELETE(request) {
  const userId = getUserIdFromRequest(request); // Leitura segura do ID
  let client;

  try {
    client = await pool.connect();
    
    const query = 'DELETE FROM seguranca.usuarios WHERE id = $1 RETURNING id';
    const result = await client.query(query, [userId]);
    
    if (result.rowCount === 0) {
      return NextResponse.json({ error: `Usuário com ID ${userId} não encontrado.` }, { status: 404 });
    }

    return NextResponse.json({ message: `Usuário com ID ${userId} excluído com sucesso.` });

  } catch (error) {
    console.error('ERRO ao excluir usuário:', error);
    return NextResponse.json({ error: 'Erro ao excluir usuário', details: error.message }, { status: 500 });

  } finally {
    if (client) {
      client.release();
    }
  }
}