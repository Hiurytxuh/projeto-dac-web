// app/page.js
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [formData, setFormData] = useState({ email: '', senha: '' });
    const [statusMessage, setStatusMessage] = useState('');
    const router = useRouter();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('Verificando credenciais...');
        
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                // Erro 401: Credenciais inválidas
                throw new Error(data.error || 'Falha na autenticação.');
            }

            // Login Bem-Sucedido
            setStatusMessage(`Login realizado! Bem-vindo(a), ${data.user.nome}.`);
            
            // --- O "ALGO A MAIS": CRIAR O COOKIE DE AUTENTICAÇÃO ---
            // Cria um cookie chamado 'auth_token' que dura 1 dia (86400 segundos)
            // Isso serve como o "crachá" que o middleware vai verificar
            document.cookie = "auth_token=true; path=/; max-age=86400"; 
            // -------------------------------------------------------

            // Redireciona para a página de usuários
            router.push('/users');

        } catch (error) {
            setStatusMessage(`Falha no Login: ${error.message}`);
        }
    };

    return (
        <div style={containerStyle}>
            <div style={formWrapperStyle}>
                {/* Título em Preto conforme solicitado */}
                <h2 style={{color: '#000', fontWeight: '600'}}>Login do Sistema de Projetos</h2>
                <p style={{marginBottom: '20px', color: '#555'}}>Entre com seu e-mail e senha para continuar.</p>
                
                {/* Formulário de Login */}
                <form onSubmit={handleSubmit} style={formStyle}>
                    <input style={inputStyle} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                    <input style={inputStyle} type="password" name="senha" value={formData.senha} onChange={handleChange} placeholder="Senha" required />
                    <button type="submit" style={submitButtonStyle}>Entrar</button>
                </form>

                <p style={{ color: statusMessage.startsWith('Falha') ? '#dc3545' : '#28a745', fontSize: '14px', marginTop: '10px' }}>{statusMessage}</p>

                <hr style={{ margin: '20px 0' }}/>
                
                {/* Botão para Cadastrar Novo Usuário (Requisito Item 7) */}
                <p style={{marginBottom: '10px', color: '#666'}}>Não possui uma conta?</p>
                <button 
                    onClick={() => router.push('/users?register=true')}
                    style={registerButtonStyle}
                >
                    Cadastrar Novo Usuário
                </button>

            </div>
        </div>
    );
}

// Estilos
const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'Arial, sans-serif',
};

const formWrapperStyle = {
    padding: '40px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
    maxWidth: '450px',
    width: '100%',
    textAlign: 'center',
};

const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '15px',
};

const inputStyle = {
    padding: '12px',
    border: '1px solid #ced4da',
    borderRadius: '6px',
    fontSize: '16px',
    color: '#495057',
};

const submitButtonStyle = {
    padding: '12px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
};

const registerButtonStyle = {
    padding: '12px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    width: '100%',
    transition: 'background-color 0.3s',
};