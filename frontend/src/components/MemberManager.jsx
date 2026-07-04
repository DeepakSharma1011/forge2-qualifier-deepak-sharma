import { useState } from 'react';
import { membersApi } from '../api';

const AVATAR_COLORS = [
  '#7c3aed', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899',
];

export default function MemberManager({ boardId, members, onMembersChange, onClose }) {
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;
    try {
      const res = await membersApi.create(boardId, {
        name: newMemberName,
        email: newMemberEmail,
      });
      const created = res.data.data || res.data;
      onMembersChange([...members, created]);
      setNewMemberName('');
      setNewMemberEmail('');
    } catch (err) {
      console.error('Failed to add member:', err);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this member?')) return;
    try {
      await membersApi.delete(id);
      onMembersChange(members.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Failed to delete member:', err);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 450 }}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Members</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 'var(--space-2)' }}>
            <input
              className="input"
              placeholder="Name..."
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
            />
            <input
              className="input"
              type="email"
              placeholder="Email..."
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Add</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {members.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--text-tertiary)' }}>
                No members added yet.
              </div>
            ) : (
              members.map((member, i) => (
                <div
                  key={member.id}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div
                      className="avatar"
                      style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)' }}>{member.name}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-xs)' }}>{member.email}</div>
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--accent-rose)' }}
                    onClick={() => handleDelete(member.id)}
                  >
                    Remove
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
