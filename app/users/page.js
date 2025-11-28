// app/page.js
"use client";

import { useState, useEffect } from 'react';

// ==========================================================
// 1. COMPONENTE PRINCIPAL (LISTA, INCLUIR, EDITAR)
// ==========================================================
export default function Home() {
    const [usuarios, setUsuarios] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Estado para controlar a visibilidade do formulário de inclusão
    const [isFormVisible, setIsFormVisible] = useState(false); 
    
    // NOVO ESTADO: Armazena os dados do usuário que está sendo editado (ou null)
    const [editingUser, setEditingUser] = useState(null); 

    // Função que busca os usuários da API (Listar)
    const fetchUsuarios = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const res = await fetch('/api/users'); 
            
            if (!res.ok) {
                throw new Error(`Falha ao buscar dados da API. Status: ${res.status}`);
            }
            
            const data = await res.json();
            setUsuarios(data); 
        
        } catch (err) {
            setError(err.message); 
        
        } finally {
            setIsLoading(false); 
        }
    };

    // FUNÇÃO: Handler de Exclusão (DELETE)
    const handleDelete = async (userId) => {
        if (!confirm(`Tem certeza que deseja excluir o Usuário ID ${userId}?`)) {
            return;
        }

        try {
            const res = await fetch(`/api/users/${userId}`, {
                method: 'DELETE', 
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.details || data.error || 'Erro desconhecido ao excluir.');
            }

            alert(`Usuário ID ${userId} excluído com sucesso!`);
            fetchUsuarios();

        } catch (error) {
            alert(`Falha na Exclusão: ${error.message}`);
        }
    };

    // NOVA FUNÇÃO: Handler para iniciar a Edição
    const handleEdit = async (userId) => {
        setIsFormVisible(false); // Esconde o formulário de inclusão
        setEditingUser(null);    // Limpa o estado anterior
        
        try {
            // 1. Busca os dados do usuário pelo ID
            const res = await fetch(`/api/users/${userId}`);
            
            if (!res.ok) {
                throw new Error('Falha ao buscar dados do usuário para edição.');
            }
            
            const userData = await res.json();
            
            // 2. Define o usuário no estado para abrir o formulário de edição
            setEditingUser(userData);
            
        } catch (error) {
            alert(`Erro ao carregar dados para edição: ${error.message}`);
        }
    };

    // NOVO Handler para finalizar a Edição (volta para a lista)
    const finishEditing = () => {
        setEditingUser(null);
        fetchUsuarios();
    };

    // Carrega os dados quando a página inicializa
    useEffect(() => {
        fetchUsuarios();
    }, []);

    return (
        <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h1>Sistema de Gestão de Projetos</h1>
            <h2>Cadastro 1: Usuários ({usuarios.length} listados)</h2>
            
            {/* Se estiver editando, mostra a edição. Se não, mostra o botão Novo Usuário. */}
            {editingUser ? (
                <button 
                    onClick={finishEditing}
                    style={{...buttonStyle, backgroundColor: '#FFC107'}} // Cor amarela para fechar
                >
                    Cancelar Edição
                </button>
            ) : (
                <button 
                    onClick={() => setIsFormVisible(!isFormVisible)}
                    style={buttonStyle}
                >
                    {isFormVisible ? 'Esconder Formulário' : 'Novo Usuário (Incluir)'}
                </button>
            )}

            {/* Formulário de Edição (aparece se editingUser não for null) */}
            {editingUser && (
                <EdicaoFormulario 
                    user={editingUser} 
                    onSuccess={finishEditing} 
                    onCancel={finishEditing} 
                />
            )}

            {/* Formulário de Cadastro (aparece se isFormVisible for true E não estiver editando) */}
            {isFormVisible && !editingUser && (
                <CadastroFormulario onSuccess={fetchUsuarios} />
            )}
            
            <hr style={{ margin: '20px 0' }} />

            {/* Mensagens de Status */}
            {isLoading && <p>Carregando usuários...</p>}
            {error && <p style={{ color: 'red' }}>Erro ao carregar dados: {error}</p>}

            {/* Tabela de Usuários - Passa as funções de editar e excluir */}
            {!isLoading && !error && (
                <ListaUsuarios 
                    usuarios={usuarios} 
                    onDelete={handleDelete}
                    onEdit={handleEdit} // Passa o novo handler de edição
                />
            )}
        </main>
    );
}


// ==========================================================
// 2. COMPONENTE DO FORMULÁRIO DE INCLUSÃO (POST)
// ==========================================================
function CadastroFormulario({ onSuccess }) {
    // Valor padrão em MAIÚSCULAS
    const [formData, setFormData] = useState({ 
        nome: '', email: '', senha: '', papel: 'ADMINISTRADOR' 
    });
    const [statusMessage, setStatusMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('Enviando...');
        
        try {
            const res = await fetch('/api/users', {
                method: 'POST', 
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData), 
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.details || data.error || 'Erro desconhecido ao cadastrar.');
            }

            setStatusMessage(`Sucesso! Usuário '${data.nome}' cadastrado com ID ${data.id}.`);
            setFormData({ nome: '', email: '', senha: '', papel: 'ADMINISTRADOR' }); 
            onSuccess();
            
        } catch (error) {
            setStatusMessage(`Falha no Cadastro: ${error.message}`);
        }
    };

    return (
        <div style={formContainerStyle}>
            <h3>Formulário de Cadastro</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                
                <input style={inputStyle} type="text" name="nome" value={formData.nome} onChange={handleChange} placeholder="Nome" required />
                <input style={inputStyle} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                <input style={inputStyle} type="password" name="senha" value={formData.senha} onChange={handleChange} placeholder="Senha" required />
                
                <select style={inputStyle} name="papel" value={formData.papel} onChange={handleChange} required>
                    <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                    <option value="MEMBRO">MEMBRO</option>
                    <option value="GESTOR">GESTOR</option>
                </select>

                <button type="submit" style={submitButtonStyle}>Cadastrar Usuário</button>
            </form>
            <p style={{ color: statusMessage.startsWith('Falha') ? 'red' : 'green' }}>{statusMessage}</p>
        </div>
    );
}

// ==========================================================
// 3. NOVO COMPONENTE: FORMULÁRIO DE EDIÇÃO (PUT) - Requisito: Editar
// ==========================================================
function EdicaoFormulario({ user, onSuccess, onCancel }) {
    // Inicializa o formulário com os dados do usuário
    const [formData, setFormData] = useState({ 
        nome: user.nome, 
        email: user.email, 
        papel: user.papel 
    });
    const [statusMessage, setStatusMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('Atualizando...');
        
        try {
            // Chama a API PUT
            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PUT', // Chama a função PUT
                headers: {
                    'Content-Type': 'application/json',
                },
                // Senha é excluída do payload, pois a rota PUT não a usa
                body: JSON.stringify(formData), 
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.details || data.error || 'Erro desconhecido ao atualizar.');
            }

            setStatusMessage(`Sucesso! Usuário '${data.nome}' atualizado.`);
            onSuccess(); // Finaliza a edição e recarrega a lista
            
        } catch (error) {
            setStatusMessage(`Falha na Atualização: ${error.message}`);
        }
    };

    return (
        <div style={{...formContainerStyle, backgroundColor: '#FFFBEA', borderColor: '#FFC107'}}>
            <h3>Editar Usuário ID: {user.id}</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                
                <input style={inputStyle} type="text" name="nome" value={formData.nome} onChange={handleChange} placeholder="Nome" required />
                <input style={inputStyle} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                
                {/* NOTA: Não incluímos o campo de senha no PUT simples */}
                
                <select style={inputStyle} name="papel" value={formData.papel} onChange={handleChange} required>
                    <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                    <option value="MEMBRO">MEMBRO</option>
                    <option value="GESTOR">GESTOR</option>
                </select>

                <button type="submit" style={{...submitButtonStyle, backgroundColor: '#FFC107'}}>Salvar Edição</button>
            </form>
            <p style={{ color: statusMessage.startsWith('Falha') ? 'red' : 'green' }}>{statusMessage}</p>
            <button onClick={onCancel} style={{...buttonStyle, backgroundColor: '#9E9E9E', marginTop: '10px'}}>Cancelar</button>
        </div>
    );
}

// ==========================================================
// 4. COMPONENTE DA LISTA (Listar, Excluir, Editar Botão)
// ==========================================================
// Recebe onDelete e onEdit
function ListaUsuarios({ usuarios, onDelete, onEdit }) { 
    return (
        <table border="1" cellPadding="8" cellSpacing="0" style={tableStyle}>
            <thead style={tableHeadStyle}>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>Papel</th>
                    <th>Ações</th> 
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
                            <td>
                                {/* Chama o novo handler de edição */}
                                <button 
                                    onClick={() => onEdit(user.id)}
                                    style={{...actionButtonStyle, backgroundColor: '#2196F3'}}
                                >
                                    Editar
                                </button>
                                <button 
                                    onClick={() => onDelete(user.id)} 
                                    style={{...actionButtonStyle, backgroundColor: '#f44336'}}
                                >
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="5" style={{ textAlign: 'center' }}>
                            Nenhum usuário encontrado no banco de dados.
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}

// Estilos Simples
const buttonStyle = {
    padding: '10px 15px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    marginBottom: '15px',
};

const formContainerStyle = {
    padding: '20px',
    border: '1px solid #ccc',
    borderRadius: '8px',
    marginTop: '15px',
    backgroundColor: '#f9f9f9',
    maxWidth: '400px',
};

const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
};

const inputStyle = {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
};

const submitButtonStyle = {
    padding: '10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '5px',
};

const tableStyle = {
    width: '100%', 
    borderCollapse: 'collapse',
};

const tableHeadStyle = {
    backgroundColor: '#e0e0e0',
};

const actionButtonStyle = {
    padding: '5px 8px',
    color: 'white',
    border: 'none',
    borderRadius: '3px',
    marginRight: '5px',
    cursor: 'pointer',
    fontSize: '12px',
};