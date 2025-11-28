// app/projetos/page.js
"use client";

import { useState, useEffect } from 'react';

// Função auxiliar para formatar data (necessária devido ao formato DATE do Postgres)
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Formato YYYY-MM-DD para input type="date"
    return date.toISOString().split('T')[0];
};

// ==========================================================
// 1. COMPONENTE PRINCIPAL (LISTA, INCLUIR, EDITAR)
// ==========================================================
export default function ProjetosPage() {
    const [projetos, setProjetos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFormVisible, setIsFormVisible] = useState(false); 
    const [editingProject, setEditingProject] = useState(null); 

    // Função que busca os projetos da API (GET - Listar)
    const fetchProjetos = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const res = await fetch('/api/projetos'); 
            
            if (!res.ok) {
                throw new Error(`Falha ao buscar dados da API. Status: ${res.status}`);
            }
            
            const data = await res.json();
            setProjetos(data); 
        
        } catch (err) {
            setError(err.message); 
        
        } finally {
            setIsLoading(false); 
        }
    };

    // Handler de Exclusão (DELETE)
    const handleDelete = async (projectId) => {
        if (!confirm(`Tem certeza que deseja excluir o Projeto ID ${projectId}?`)) {
            return;
        }

        try {
            const res = await fetch(`/api/projetos/${projectId}`, {
                method: 'DELETE', 
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.details || data.error || 'Erro desconhecido ao excluir.');
            }

            alert(`Projeto ID ${projectId} excluído com sucesso!`);
            fetchProjetos();

        } catch (error) {
            alert(`Falha na Exclusão: ${error.message}`);
        }
    };

    // Handler para iniciar a Edição (GET por ID)
    const handleEdit = async (projectId) => {
        setIsFormVisible(false);
        setEditingProject(null);
        
        try {
            const res = await fetch(`/api/projetos/${projectId}`);
            
            if (!res.ok) {
                throw new Error('Falha ao buscar dados do projeto para edição.');
            }
            
            const projectData = await res.json();
            
            // Formata as datas antes de definir o estado de edição
            projectData.data_inicio = formatDate(projectData.data_inicio);
            projectData.data_fim_prevista = formatDate(projectData.data_fim_prevista);
            
            setEditingProject(projectData);
            
        } catch (error) {
            alert(`Erro ao carregar dados para edição: ${error.message}`);
        }
    };

    // Handler para finalizar a Edição (volta para a lista)
    const finishEditing = () => {
        setEditingProject(null);
        fetchProjetos();
    };

    // Carrega os dados quando a página inicializa
    useEffect(() => {
        fetchProjetos();
    }, []);

    return (
        <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h1>Sistema de Gestão de Projetos</h1>
            <h2>Cadastro 2: Projetos ({projetos.length} listados)</h2>
            
            {/* Se estiver editando, mostra a edição. Se não, mostra o botão Novo Projeto. */}
            {editingProject ? (
                <button 
                    onClick={finishEditing}
                    style={{...buttonStyle, backgroundColor: '#FFC107'}} 
                >
                    Cancelar Edição
                </button>
            ) : (
                <button 
                    onClick={() => setIsFormVisible(!isFormVisible)}
                    style={buttonStyle}
                >
                    {isFormVisible ? 'Esconder Formulário' : 'Novo Projeto (Incluir)'}
                </button>
            )}

            {/* Formulário de Edição (PUT) */}
            {editingProject && (
                <EdicaoFormulario 
                    project={editingProject} 
                    onSuccess={finishEditing} 
                    onCancel={finishEditing} 
                />
            )}

            {/* Formulário de Cadastro (POST) */}
            {isFormVisible && !editingProject && (
                <CadastroFormulario onSuccess={fetchProjetos} />
            )}
            
            <hr style={{ margin: '20px 0' }} />

            {/* Mensagens de Status */}
            {isLoading && <p>Carregando projetos...</p>}
            {error && <p style={{ color: 'red' }}>Erro ao carregar dados: {error}</p>}

            {/* Tabela de Projetos */}
            {!isLoading && !error && (
                <ListaProjetos 
                    projetos={projetos} 
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                />
            )}
        </main>
    );
}


// ==========================================================
// 2. COMPONENTE DO FORMULÁRIO DE INCLUSÃO (POST)
// ==========================================================
function CadastroFormulario({ onSuccess }) {
    const today = formatDate(new Date());
    const [formData, setFormData] = useState({ 
        nome: '', descricao: '', data_inicio: today, data_fim_prevista: ''
    });
    const [statusMessage, setStatusMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('Enviando...');
        
        try {
            const res = await fetch('/api/projetos', {
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData), 
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.details || data.error || 'Erro desconhecido ao cadastrar.');
            }

            setStatusMessage(`Sucesso! Projeto '${data.nome}' cadastrado com ID ${data.id}.`);
            // Limpa o formulário
            setFormData({ nome: '', descricao: '', data_inicio: today, data_fim_prevista: '' }); 
            onSuccess();
            
        } catch (error) {
            setStatusMessage(`Falha no Cadastro: ${error.message}`);
        }
    };

    return (
        <div style={formContainerStyle}>
            <h3>Formulário de Cadastro de Projeto</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                
                <input style={inputStyle} type="text" name="nome" value={formData.nome} onChange={handleChange} placeholder="Nome do Projeto" required />
                <textarea style={inputStyle} name="descricao" value={formData.descricao} onChange={handleChange} placeholder="Descrição" required rows="3"></textarea>
                
                <label style={labelStyle}>Data de Início:</label>
                <input style={inputStyle} type="date" name="data_inicio" value={formData.data_inicio} onChange={handleChange} required />
                
                <label style={labelStyle}>Previsão de Término:</label>
                <input style={inputStyle} type="date" name="data_fim_prevista" value={formData.data_fim_prevista} onChange={handleChange} required />

                <button type="submit" style={submitButtonStyle}>Criar Projeto</button>
            </form>
            <p style={{ color: statusMessage.startsWith('Falha') ? 'red' : 'green' }}>{statusMessage}</p>
        </div>
    );
}

// ==========================================================
// 3. NOVO COMPONENTE: FORMULÁRIO DE EDIÇÃO (PUT)
// ==========================================================
function EdicaoFormulario({ project, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({ 
        nome: project.nome, 
        descricao: project.descricao, 
        data_inicio: project.data_inicio, 
        data_fim_prevista: project.data_fim_prevista
    });
    const [statusMessage, setStatusMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage('Atualizando...');
        
        try {
            const res = await fetch(`/api/projetos/${project.id}`, {
                method: 'PUT', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData), 
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.details || data.error || 'Erro desconhecido ao atualizar.');
            }

            setStatusMessage(`Sucesso! Projeto '${data.nome}' atualizado.`);
            onSuccess();
            
        } catch (error) {
            setStatusMessage(`Falha na Atualização: ${error.message}`);
        }
    };

    return (
        <div style={{...formContainerStyle, backgroundColor: '#FFFBEA', borderColor: '#FFC107'}}>
            <h3>Editar Projeto ID: {project.id}</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                
                <input style={inputStyle} type="text" name="nome" value={formData.nome} onChange={handleChange} placeholder="Nome do Projeto" required />
                <textarea style={inputStyle} name="descricao" value={formData.descricao} onChange={handleChange} placeholder="Descrição" required rows="3"></textarea>
                
                <label style={labelStyle}>Data de Início:</label>
                <input style={inputStyle} type="date" name="data_inicio" value={formData.data_inicio} onChange={handleChange} required />
                
                <label style={labelStyle}>Previsão de Término:</label>
                <input style={inputStyle} type="date" name="data_fim_prevista" value={formData.data_fim_prevista} onChange={handleChange} required />

                <button type="submit" style={{...submitButtonStyle, backgroundColor: '#FFC107'}}>Salvar Edição</button>
            </form>
            <p style={{ color: statusMessage.startsWith('Falha') ? 'red' : 'green' }}>{statusMessage}</p>
        </div>
    );
}

// ==========================================================
// 4. COMPONENTE DA LISTA (Listar e Botões de Ação)
// ==========================================================
function ListaProjetos({ projetos, onDelete, onEdit }) { 
    return (
        <table border="1" cellPadding="8" cellSpacing="0" style={tableStyle}>
            <thead style={tableHeadStyle}>
                <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>Descrição</th>
                    <th>Início</th>
                    <th>Previsão Fim</th>
                    <th>Ações</th> 
                </tr>
            </thead>
            <tbody>
                {projetos.length > 0 ? (
                    projetos.map((project) => (
                        <tr key={project.id}>
                            <td>{project.id}</td>
                            <td>{project.nome}</td>
                            <td>{project.descricao}</td>
                            <td>{formatDate(project.data_inicio)}</td>
                            <td>{formatDate(project.data_fim_prevista)}</td>
                            <td>
                                <button 
                                    onClick={() => onEdit(project.id)}
                                    style={{...actionButtonStyle, backgroundColor: '#2196F3'}}
                                >
                                    Editar
                                </button>
                                <button 
                                    onClick={() => onDelete(project.id)} 
                                    style={{...actionButtonStyle, backgroundColor: '#f44336'}}
                                >
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="6" style={{ textAlign: 'center' }}>
                            Nenhum projeto encontrado.
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}

// Estilos
const labelStyle = {
    textAlign: 'left',
    fontSize: '14px',
    color: '#333',
    fontWeight: 'bold',
    marginTop: '5px',
};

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
    maxWidth: '600px',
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