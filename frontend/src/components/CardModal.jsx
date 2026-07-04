import { useState, useEffect } from 'react';

export default function CardModal({ card, lists, tags, members, onUpdate, onDelete, onClose, onRefresh }) {
  const [title, setTitle] = useState(card.title || '');
  const [description, setDescription] = useState(card.description || '');
  const [dueDate, setDueDate] = useState(card.due_date ? card.due_date.substring(0, 10) : '');
  const [listId, setListId] = useState(card.list_id || lists[0]?.id);
  const [cardTags, setCardTags] = useState(card.tags || []);
  const [cardMembers, setCardMembers] = useState(card.members || []);

  const currentList = lists.find((l) => l.id === listId);

  async function handleSave(e) {
    e.preventDefault();
    await onUpdate(card.id, {
      title,
      description,
      due_date: dueDate || null,
      list_id: listId,
      tags: cardTags,
      members: cardMembers,
    });
    onClose();
    // Refresh to get any backend updates
    onRefresh();
  }

  function handleDelete(e) {
    e.preventDefault();
    if (confirm('Delete this card?')) {
      onDelete(card.id);
      onClose();
    }
  }

  function toggleTag(tagId) {
    if (cardTags.includes(tagId)) {
      setCardTags(cardTags.filter((id) => id !== tagId));
    } else {
      setCardTags([...cardTags, tagId]);
    }
  }

  function toggleMember(memberId) {
    if (cardMembers.includes(memberId)) {
      setCardMembers(cardMembers.filter((id) => id !== memberId));
    } else {
      setCardMembers([...cardMembers, memberId]);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Card</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        
        <form onSubmit={handleSave}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="form-group">
                <label className="form-label">Status (List)</label>
                <select
                  className="select"
                  value={listId}
                  onChange={(e) => setListId(e.target.value)}
                >
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="textarea"
                placeholder="Add more details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ minHeight: '120px' }}
              />
            </div>

            {/* Tags section */}
            <div className="form-group">
              <label className="form-label">Tags</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {tags.length === 0 ? (
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                    No tags available on this board.
                  </span>
                ) : (
                  tags.map((tag, i) => {
                    const isSelected = cardTags.includes(tag.id);
                    const color = ['violet', 'blue', 'cyan', 'emerald', 'amber', 'rose', 'pink'][i % 7];
                    return (
                      <span
                        key={tag.id}
                        className={`tag tag-${color} ${isSelected ? '' : 'tag-removable'}`}
                        style={{
                          opacity: isSelected ? 1 : 0.5,
                          border: isSelected ? '1px solid currentColor' : '1px solid transparent',
                          cursor: 'pointer'
                        }}
                        onClick={() => toggleTag(tag.id)}
                      >
                        {tag.name} {isSelected && '✓'}
                      </span>
                    );
                  })
                )}
              </div>
            </div>

            {/* Members section */}
            <div className="form-group">
              <label className="form-label">Assignees</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {members.length === 0 ? (
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
                    No members added to this board.
                  </span>
                ) : (
                  members.map((member) => {
                    const isSelected = cardMembers.includes(member.id);
                    return (
                      <div
                        key={member.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          padding: 'var(--space-1) var(--space-2)',
                          borderRadius: 'var(--radius-sm)',
                          background: isSelected ? 'rgba(124, 58, 237, 0.15)' : 'var(--bg-glass)',
                          border: isSelected ? '1px solid var(--border-accent)' : '1px solid var(--border-subtle)',
                          cursor: 'pointer',
                          fontSize: 'var(--font-size-sm)'
                        }}
                        onClick={() => toggleMember(member.id)}
                      >
                        <div
                          className="avatar avatar-sm"
                          style={{ background: isSelected ? 'var(--accent-violet)' : 'var(--bg-tertiary)' }}
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        {member.name}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              Delete Card
            </button>
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
