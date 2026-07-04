import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { boardsApi } from '../api';

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newBoard, setNewBoard] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchBoards();
  }, []);

  async function fetchBoards() {
    try {
      const res = await boardsApi.getAll();
      setBoards(res.data.data || res.data);
    } catch (err) {
      console.error('Failed to fetch boards:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    if (e) e.preventDefault();
    if (!newBoard.name.trim()) return;
    try {
      const res = await boardsApi.create(newBoard);
      const created = res.data.data || res.data;
      setBoards([...boards, created]);
      setNewBoard({ name: '', description: '' });
      setShowCreate(false);
    } catch (err) {
      console.error('Failed to create board:', err);
      alert('Failed to create board. Please check console or ensure backend is running.');
    }
  }

  async function handleDelete(e, id) {
    e.stopPropagation();
    if (!confirm('Delete this board? All lists and cards will be removed.')) return;
    try {
      await boardsApi.delete(id);
      setBoards(boards.filter((b) => b.id !== id));
    } catch (err) {
      console.error('Failed to delete board:', err);
    }
  }

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ padding: 'var(--space-8) var(--space-8) 0' }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Your Boards
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
          Manage your projects with visual Kanban boards
        </p>
      </div>

      <div className="boards-grid">
        {boards.map((board) => (
          <div
            key={board.id}
            className="board-card"
            onClick={() => navigate(`/boards/${board.id}`)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 className="board-card__title">{board.name}</h3>
              <button
                className="btn btn-ghost btn-icon"
                onClick={(e) => handleDelete(e, board.id)}
                title="Delete board"
              >
                🗑
              </button>
            </div>
            {board.description && (
              <p className="board-card__desc">{board.description}</p>
            )}
            <div className="board-card__meta">
              <span>📋 {board.lists_count ?? 0} lists</span>
              <span>🃏 {board.cards_count ?? 0} cards</span>
            </div>
          </div>
        ))}

        {/* New board card */}
        <div className="board-card board-card__new" onClick={() => setShowCreate(true)}>
          <div className="board-card__new-icon">+</div>
          <span>Create New Board</span>
        </div>
      </div>

      {/* Create board modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create Board</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Board Name</label>
                  <input
                    className="input"
                    placeholder="e.g., Sprint Planning"
                    value={newBoard.name}
                    onChange={(e) => setNewBoard({ ...newBoard, name: e.target.value })}
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description (optional)</label>
                  <textarea
                    className="textarea"
                    placeholder="Describe this board's purpose..."
                    value={newBoard.description}
                    onChange={(e) => setNewBoard({ ...newBoard, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" onClick={handleCreate}>Create Board</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
