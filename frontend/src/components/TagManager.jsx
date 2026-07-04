import { useState } from 'react';
import { tagsApi } from '../api';

const COLORS = ['violet', 'blue', 'cyan', 'emerald', 'amber', 'rose', 'pink'];

export default function TagManager({ boardId, tags, onTagsChange, onClose }) {
  const [newTagName, setNewTagName] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTagName.trim()) return;
    try {
      const res = await tagsApi.create(boardId, { name: newTagName });
      const created = res.data.data || res.data;
      onTagsChange([...tags, created]);
      setNewTagName('');
    } catch (err) {
      console.error('Failed to add tag:', err);
    }
  }

  async function handleDelete(id) {
    try {
      await tagsApi.delete(id);
      onTagsChange(tags.filter((t) => t.id !== id));
    } catch (err) {
      console.error('Failed to delete tag:', err);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Tags</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <input
              className="input"
              placeholder="New tag name..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn btn-primary">Add</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {tags.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--text-tertiary)' }}>
                No tags created yet.
              </div>
            ) : (
              tags.map((tag, i) => (
                <div
                  key={tag.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-2) var(--space-3)',
                    background: 'var(--bg-glass)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <span className={`tag tag-${COLORS[i % COLORS.length]}`}>
                    {tag.name}
                  </span>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--accent-rose)' }}
                    onClick={() => handleDelete(tag.id)}
                  >
                    🗑
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
