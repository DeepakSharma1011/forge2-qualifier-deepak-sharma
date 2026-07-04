import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import KanbanCard from './KanbanCard';

export default function ListColumn({ list, tags, members, onUpdateList, onDeleteList, onAddCard, onCardClick }) {
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(list.name);
  const [showMenu, setShowMenu] = useState(false);

  const { setNodeRef, isOver } = useDroppable({ id: list.id });

  function handleAddCard(e) {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    onAddCard(list.id, newCardTitle);
    setNewCardTitle('');
    setShowAddCard(false);
  }

  function handleRename(e) {
    e.preventDefault();
    if (editName.trim() && editName !== list.name) {
      onUpdateList(list.id, { name: editName });
    }
    setIsEditing(false);
  }

  const cards = list.cards || [];

  return (
    <div ref={setNodeRef} className={`list-column${isOver ? ' is-over' : ''}`}>
      <div className="list-column__header">
        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          {isEditing ? (
            <form onSubmit={handleRename} style={{ flex: 1 }}>
              <input
                className="input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleRename}
                autoFocus
                style={{ padding: '2px 6px', fontSize: 'var(--font-size-sm)' }}
              />
            </form>
          ) : (
            <span
              className="list-column__title"
              onDoubleClick={() => setIsEditing(true)}
              style={{ cursor: 'pointer' }}
            >
              {list.name}
              <span className="list-column__count">{cards.length}</span>
            </span>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowMenu(!showMenu)}>
            ⋯
          </button>
          {showMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-2)',
                zIndex: 50,
                minWidth: 140,
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <button
                className="btn btn-ghost btn-sm"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => { setIsEditing(true); setShowMenu(false); }}
              >
                ✏️ Rename
              </button>
              <button
                className="btn btn-ghost btn-sm"
                style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--accent-rose)' }}
                onClick={() => { onDeleteList(list.id); setShowMenu(false); }}
              >
                🗑 Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="list-column__cards">
        {cards.map((card) => (
          <KanbanCard
            key={card.id}
            card={card}
            tags={tags}
            members={members}
            onClick={() => onCardClick(card)}
          />
        ))}

        {showAddCard && (
          <form onSubmit={handleAddCard}>
            <input
              className="input"
              placeholder="Card title..."
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              autoFocus
              onBlur={() => { if (!newCardTitle.trim()) setShowAddCard(false); }}
            />
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <button type="submit" className="btn btn-primary btn-sm">Add</button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => { setShowAddCard(false); setNewCardTitle(''); }}
              >
                ✕
              </button>
            </div>
          </form>
        )}
      </div>

      {!showAddCard && (
        <button className="list-column__add-btn" onClick={() => setShowAddCard(true)}>
          + Add Card
        </button>
      )}
    </div>
  );
}
