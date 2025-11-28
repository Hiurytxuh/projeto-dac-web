// app/tarefas/page.js
"use client";

import { useState, useEffect } from 'react';

// Função para formatar a data para exibição
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
};

// ==========================================================
// 1. COMPONENTE PRINCIPAL (PÁGINA)
// ==========================================================
export default function TarefasPage() {
    const [tarefas, setTarefas] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Controle de visibilidade dos formulários
    const [isFormVisible, setIsFormVisible] = useState(false); 
    const [editingTarefa, setEditingTarefa] = useState(null); 

    // Função para carregar tarefas (GET)
    const fetchTarefas = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/tarefas'); 
            if (!res.ok) throw new Error(`Erro API: ${res.status}`);
            const data = await res.json();
            setTarefas(data); 
        } catch (err) {
            setError(err.message); 
        } finally {
            setIsLoading(false); 
        }
    };

    // Função para excluir tarefa (DELETE)
    const handleDelete = async (tarefaId) => {
        if (!confirm(`Excluir Tarefa ID ${tarefaId}?`)) return;
        try {
            const res = await fetch(`/api/tarefas/${tarefaId}`, { method: 'DELETE' });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.details || data.error);
            }
            alert("Excluído com sucesso!");
            fetchTarefas();
        } catch (error) {
            alert(`Falha: ${error.message}`);
        }
    };

    // Função para iniciar edição (GET ID)
    const handleEdit = async (tarefaId) => {
        setIsFormVisible(false);
        setEditingTarefa(null);
        try {
            const res = await fetch(`/api/tarefas/${tarefaId}`);
            if (!res.ok) throw new Error('Erro ao buscar tarefa.');
            const data = await res.json();
            // Ajusta data para o input
            data.data_vencimento = formatDate(data.data_vencimento);
            setEditingTarefa(data);
        } catch (error) {
            alert(`Erro: ${error.message}`);
        }
    };

    // Finaliza edição e recarrega
    const finishEditing = () => {
        setEditingTarefa(null);
        fetchTarefas();
    };

    // Carrega dados ao abrir a página
    useEffect(() => { fetchTarefas(); }, []);

    return (
        <main style={{ padding: '20px', fontFamily: 'Arial' }}>
            <h1>Gestão de Tarefas</h1>
            <h2>Cadastro 3: Tarefas ({tarefas.length} listadas)</h2>
            
            {/* Botões de controle */}
            {editingTarefa ? (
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
                    {isFormVisible ? 'Esconder Formulário' : 'Nova Tarefa (Incluir)'}
                </button>
            )}

            {/* Renderização Condicional dos Formulários */}
            {editingTarefa && (
                <EdicaoForm 
                    tarefa={editingTarefa} 
                    onSuccess={finishEditing} 
                    onCancel={finishEditing} 
                />
            )}

            {isFormVisible && !editingTarefa && (
                <CadastroForm onSuccess={fetchTarefas} />
            )}
            
            <hr style={{ margin: '20px 0' }} />

            {/* Lista de Tarefas */}
            {isLoading ? (
                <p>Carregando...</p>
            ) : (
                <ListaTarefas 
                    tarefas={tarefas} 
                    onDelete={handleDelete} 
                    onEdit={handleEdit} 
                />
            )}
        </main>
    );
}

// ==========================================================
// 2. COMPONENTE DE CADASTRO (POST)
// ==========================================================
function CadastroForm({ onSuccess }) {
    const today = formatDate(new Date());
    const [formData, setFormData] = useState({ 
        nome: '', descricao: '', data_vencimento: today, status: 'PENDENTE', projeto_id: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/tarefas', {
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData), 
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.details || data.error);
            
            alert(`Sucesso! Tarefa criada.`);
            setFormData({ nome: '', descricao: '', data_vencimento: today, status: 'PENDENTE', projeto_id: '' }); 
            onSuccess();
        } catch (error) {
            alert(`Falha no Cadastro: ${error.message}`);
        }
    };

    return (
        <div style={formContainerStyle}>
            <h3>Nova Tarefa</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                <input style={inputStyle} type="text" placeholder="Nome" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required />
                <textarea style={inputStyle} placeholder="Descrição" value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} required />
                
                <label>Data de Vencimento:</label>
                <input style={inputStyle} type="date" value={formData.data_vencimento} onChange={e => setFormData({...formData, data_vencimento: e.target.value})} required />
                
                <label>ID do Projeto (FK):</label>
                <input style={inputStyle} type="number" placeholder="ID do Projeto" value={formData.projeto_id} onChange={e => setFormData({...formData, projeto_id: e.target.value})} required />
                
                <label>Status:</label>
                <select style={inputStyle} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="PENDENTE">PENDENTE</option>
                    <option value="EM_ANDAMENTO">EM ANDAMENTO</option>
                    <option value="CONCLUIDA">CONCLUÍDA</option>
                </select>
                <button type="submit" style={submitBtnStyle}>Salvar</button>
            </form>
        </div>
    );
}

// ==========================================================
// 3. COMPONENTE DE EDIÇÃO (PUT)
// ==========================================================
function EdicaoForm({ tarefa, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({ 
        nome: tarefa.nome, 
        descricao: tarefa.descricao, 
        data_vencimento: tarefa.data_vencimento, 
        status: tarefa.status, 
        projeto_id: tarefa.projeto_id
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/tarefas/${tarefa.id}`, {
                method: 'PUT', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData), 
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.details || data.error);
            alert(`Sucesso! Tarefa atualizada.`);
            onSuccess();
        } catch (error) {
            alert(`Falha na Edição: ${error.message}`);
        }
    };

    return (
        <div style={{...formContainerStyle, borderColor: '#FFC107', backgroundColor: '#FFFBEA'}}>
            <h3>Editar Tarefa {tarefa.id}</h3>
            <form onSubmit={handleSubmit} style={formStyle}>
                <input style={inputStyle} type="text" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required />
                <textarea style={inputStyle} value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} required />
                
                <label>Data de Vencimento:</label>
                <input style={inputStyle} type="date" value={formData.data_vencimento} onChange={e => setFormData({...formData, data_vencimento: e.target.value})} required />
                
                <label>ID do Projeto (FK):</label>
                <input style={inputStyle} type="number" value={formData.projeto_id} onChange={e => setFormData({...formData, projeto_id: e.target.value})} required />
                
                <label>Status:</label>
                <select style={inputStyle} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="PENDENTE">PENDENTE</option>
                    <option value="EM_ANDAMENTO">EM ANDAMENTO</option>
                    <option value="CONCLUIDA">CONCLUÍDA</option>
                </select>
                <button type="submit" style={{...submitBtnStyle, backgroundColor: '#FFC107'}}>Atualizar</button>
            </form>
        </div>
    );
}

// ==========================================================
// 4. COMPONENTE DA LISTA
// ==========================================================
function ListaTarefas({ tarefas, onDelete, onEdit }) { 
    return (
        <table border="1" cellPadding="8" cellSpacing="0" style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead style={{backgroundColor: '#e0e0e0'}}>
                <tr>
                    <th>ID</th>
                    <th>Proj ID</th>
                    <th>Nome</th>
                    <th>Vencimento</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                {tarefas.length > 0 ? (
                    tarefas.map(t => (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.projeto_id}</td>
                            <td>{t.nome}</td>
                            <td>{formatDate(t.data_vencimento)}</td>
                            <td>{t.status}</td>
                            <td>
                                <button 
                                    onClick={() => onEdit(t.id)} 
                                    style={{...actionBtn, backgroundColor: '#2196F3'}}
                                >
                                    Editar
                                </button>
                                <button 
                                    onClick={() => onDelete(t.id)} 
                                    style={{...actionBtn, backgroundColor: '#f44336'}}
                                >
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="6" style={{textAlign: 'center'}}>Nenhuma tarefa encontrada.</td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}

// Estilos
const formContainerStyle = { padding: '20px', border: '1px solid #ccc', borderRadius: '8px', marginTop: '15px', maxWidth: '500px', backgroundColor: '#f9f9f9' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '10px' };
const inputStyle = { padding: '8px', border: '1px solid #ddd', borderRadius: '4px' };
const buttonStyle = { padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: '15px' };
const submitBtnStyle = { ...buttonStyle, backgroundColor: '#28a745', marginBottom: '0' };
const actionBtn = { padding: '5px 10px', color: 'white', border: 'none', borderRadius: '3px', marginLeft: '5px', cursor: 'pointer' };