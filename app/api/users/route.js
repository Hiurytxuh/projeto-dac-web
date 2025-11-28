// app/api/users/route.js
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// ==========================================================
// FUNÇÃO GET (Listar Usuários) - Requisito: Listar
// ==========================================================
export async function GET() {
  let client;

  try {
    client = await pool.connect();
    const result = await client.query('SELECT id, nome, email, papel FROM seguranca.usuarios ORDER BY id ASC');
    
    return NextResponse.json(result.rows);

  } catch (error) {
    console.error("ERRO ao buscar usuários:", error);
    return NextResponse.json({ error: 'Erro ao buscar usuários', details: error.message }, { status: 500 });

  } finally {
    if (client) {
      client.release();
    }
  }
}

// ==========================================================
// FUNÇÃO POST (Incluir Novo Usuário) - Requisito: Incluir
// Valores de 'papel' devem ser em MAIÚSCULAS
// ==========================================================
export async function POST(request) {
  let client;

  try {
    const { nome, email, senha, papel } = await request.json();

    if (!nome || !email || !senha || !papel) {
        return new Response(JSON.stringify({ error: 'Todos os campos são obrigatórios' }), { 
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    client = await pool.connect();
    
    const query = `
      INSERT INTO seguranca.usuarios (nome, email, senha, papel) 
      VALUES ($1, $2, $3, $4) 
      RETURNING id, nome, email, papel
    `;
    
    const values = [nome, email, senha, papel];
    const result = await client.query(query, values);
    
    return new Response(JSON.stringify(result.rows[0]), { 
        status: 201, 
        headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('ERRO ao inserir usuário:', error);
    return new Response(JSON.stringify({ error: 'Erro ao inserir usuário', details: error.message }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
    });

  } finally {
    if (client) {
      client.release();
    }
  }
}