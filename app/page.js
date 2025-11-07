// app/page.js
"use client"; // <--- ISSO É O MAIS IMPORTANTE!

import { useState, useEffect } from 'react';

export default function Home() {
  // Cria "estados" para armazenar os dados e o status de carregamento
  const [usuarios, setUsuarios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect() roda DEPOIS que a página carrega no navegador
  useEffect(() => {
    // Define a função que busca os dados
    async function getUsuarios() {
      try {
        // Agora podemos usar a URL relativa!
        // O navegador vai chamar /api/users do próprio site.
        const res = await fetch('/api/users'); 
        
        if (!res.ok) {
          throw new Error('Falha ao buscar dados da API');
        }
        
        const data = await res.json();
        setUsuarios(data); // Coloca os usuários no "estado"
      
      } catch (err) {
        setError(err.message); // Salva a mensagem de erro
      
      } finally {
        setIsLoading(false); // Para de carregar
      }
    }

    // Chama a função
    getUsuarios();
  }, []); // O [] vazio faz com que isso rode apenas uma vez

  // ------ Renderização condicional ------
  
  // 1. Se estiver carregando...
  if (isLoading) {
    return (
      <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>Sistema de Gestão de Projetos</h1>
        <h2>Cadastro 1: Usuários (Listar)</h2>
        <p>Carregando usuários...</p>
      </main>
    );
  }

  // 2. Se der erro...
  if (error) {
    return (
      <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>Sistema de Gestão de Projetos</h1>
        <h2>Cadastro 1: Usuários (Listar)</h2>
        <p style={{ color: 'red' }}>Erro ao carregar dados: {error}</p>
      </main>
    );
  }

  // 3. Se tudo deu certo...
  return (
    <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Sistema de Gestão de Projetos</h1>
      <h2>Cadastro 1: Usuários (Listar)</h2>
      
      <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#f0f0f0' }}>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Email</th>
            <th>Papel</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.length > 0 ? (
            usuarios.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.nome}</td>
                <td>{user.email}</td>
                <td>{user.papel}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center' }}>
                Nenhum usuário encontrado no banco de dados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}