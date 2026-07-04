import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndContext, closestCorners, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { boardsApi, listsApi, cardsApi, tagsApi, membersApi } from '../api';
import ListColumn from '../components/ListColumn';
import KanbanCard from '../components/KanbanCard';
import CardModal from '../components/CardModal';
import TagManager from '../components/TagManager';
import MemberManager from '../components/MemberManager';

export default function BoardView() {
  const { boardId } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [tags, setTags] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [showTagManager, setShowTagManager] = useState(false);
  const [showMemberManager, setShowMemberManager] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const fetchBoard = useCallback(async () => {
    try {
      const [boardRes, listsRes, tagsRes, membersRes] = await Promise.all([
        boardsApi.get(boardId),
        listsApi.getAll(boardId),
        tagsApi.getAll(boardId),
        membersApi.getAll(boardId),
      ]);
      const boardData = boardRes.data.data || boardRes.data;
      const listsData = listsRes.data.data || listsRes.data;
      const tagsData = tagsRes.data.data || tagsRes.data;
      const membersData = membersRes.data.data || membersRes.data;

      // Normalize cards: ensure tag_ids and member_ids are mapped to tags/members
      const normalizedLists = (Array.isArray(listsData) ? listsData : []).map((list) => ({
        ...list,
        cards: (list.cards || []).map((card) => ({
          ...card,
          tags: card.tag_ids || card.tags || [],
          members: card.member_ids || card.members || [],
        })),
      }));

      setBoard(boardData);
      setLists(normalizedLists);
      setTags(Array.isArray(tagsData) ? tagsData : []);
      setMembers(Array.isArray(membersData) ? membersData : []);
    } catch (err) {
      console.error('Failed to fetch board:', err);
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  // ── List CRUD ─────────────────────────────────────────
  async function handleAddList(e) {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      const res = await listsApi.create(boardId, {
        name: newListName,
        position: lists.length,
      });
      const created = res.data.data || res.data;
      setLists([...lists, { ...created, cards: created.cards || [] }]);
      setNewListName('');
      setShowAddList(false);
    } catch (err) {
      console.error('Failed to create list:', err);
    }
  }

  async function handleUpdateList(listId, data) {
    try {
      await listsApi.update(listId, data);
      setLists(lists.map((l) => (l.id === listId ? { ...l, ...data } : l)));
    } catch (err) {
      console.error('Failed to update list:', err);
    }
  }

  async function handleDeleteList(listId) {
    if (!confirm('Delete this list and all its cards?')) return;
    try {
      await listsApi.delete(listId);
      setLists(lists.filter((l) => l.id !== listId));
    } catch (err) {
      console.error('Failed to delete list:', err);
    }
  }

  // ── Card CRUD ─────────────────────────────────────────
  async function handleAddCard(listId, title) {
    const list = lists.find((l) => l.id === listId);
    if (!list) return;
    try {
      const res = await cardsApi.create(listId, {
        title,
        position: (list.cards || []).length,
      });
      const raw = res.data.data || res.data;
      const created = {
        ...raw,
        tags: raw.tag_ids || raw.tags || [],
        members: raw.member_ids || raw.members || [],
      };
      setLists(
        lists.map((l) =>
          l.id === listId ? { ...l, cards: [...(l.cards || []), created] } : l
        )
      );
    } catch (err) {
      console.error('Failed to create card:', err);
    }
  }

  async function handleUpdateCard(cardId, data) {
    try {
      const res = await cardsApi.update(cardId, data);
      const raw = res.data.data || res.data;
      const updated = {
        ...raw,
        tags: raw.tag_ids || raw.tags || [],
        members: raw.member_ids || raw.members || [],
      };
      setLists(
        lists.map((l) => ({
          ...l,
          cards: (l.cards || []).map((c) => (c.id === cardId ? { ...c, ...updated } : c)),
        }))
      );
      if (selectedCard && selectedCard.id === cardId) {
        setSelectedCard({ ...selectedCard, ...updated });
      }
    } catch (err) {
      console.error('Failed to update card:', err);
    }
  }

  async function handleDeleteCard(cardId) {
    try {
      await cardsApi.delete(cardId);
      setLists(
        lists.map((l) => ({
          ...l,
          cards: (l.cards || []).filter((c) => c.id !== cardId),
        }))
      );
      setSelectedCard(null);
    } catch (err) {
      console.error('Failed to delete card:', err);
    }
  }

  function handleCardClick(card) {
    setSelectedCard(card);
  }

  // ── Drag & Drop ───────────────────────────────────────
  function handleDragStart(event) {
    const { active } = event;
    const card = findCardById(active.id);
    setActiveCard(card);
  }

  async function handleDragEnd(event) {
    const { active, over } = event;
    setActiveCard(null);

    if (!over || active.id === over.id) return;

    const draggedCard = findCardById(active.id);
    if (!draggedCard) return;

    const sourceListId = findListIdByCardId(active.id);
    let targetListId = null;
    let targetPosition = 0;

    const overCard = findCardById(over.id);
    if (overCard) {
      targetListId = findListIdByCardId(over.id);
      const targetList = lists.find((l) => l.id === targetListId);
      targetPosition = (targetList?.cards || []).findIndex((c) => c.id === over.id);
    } else {
      targetListId = over.id;
      const targetList = lists.find((l) => l.id === over.id);
      targetPosition = (targetList?.cards || []).length;
    }

    if (!targetListId) return;

    // Optimistic update
    const newLists = lists.map((l) => {
      if (l.id === sourceListId) {
        return { ...l, cards: (l.cards || []).filter((c) => c.id !== active.id) };
      }
      return l;
    });

    const updatedLists = newLists.map((l) => {
      if (l.id === targetListId) {
        const cards = [...(l.cards || [])];
        cards.splice(targetPosition, 0, draggedCard);
        return { ...l, cards };
      }
      return l;
    });

    setLists(updatedLists);

    try {
      await cardsApi.move(active.id, {
        list_id: targetListId,
        position: targetPosition,
      });
    } catch (err) {
      console.error('Failed to move card:', err);
      fetchBoard();
    }
  }

  function findCardById(cardId) {
    for (const list of lists) {
      const card = (list.cards || []).find((c) => c.id === cardId);
      if (card) return card;
    }
    return null;
  }

  function findListIdByCardId(cardId) {
    for (const list of lists) {
      if ((list.cards || []).find((c) => c.id === cardId)) return list.id;
    }
    return null;
  }

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">❌</div>
        <h2 className="empty-state__title">Board not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Go Back</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div className="board-header">
        <div className="board-header__left">
          <button className="board-header__back" onClick={() => navigate('/')}>←</button>
          <h1 className="board-header__title">{board.name}</h1>
        </div>
        <div className="board-header__right">
          <button className="btn btn-secondary btn-sm" onClick={() => setShowMemberManager(true)}>
            👥 Members ({members.length})
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowTagManager(true)}>
            🏷️ Tags
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-container">
          {lists.map((list) => (
            <SortableContext
              key={list.id}
              items={(list.cards || []).map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <ListColumn
                list={list}
                tags={tags}
                members={members}
                onUpdateList={handleUpdateList}
                onDeleteList={handleDeleteList}
                onAddCard={handleAddCard}
                onCardClick={handleCardClick}
              />
            </SortableContext>
          ))}

          {showAddList ? (
            <div className="list-column" style={{ padding: 'var(--space-4)' }}>
              <form onSubmit={handleAddList}>
                <input
                  className="input"
                  placeholder="List name..."
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  autoFocus
                />
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                  <button type="submit" className="btn btn-primary btn-sm">Add</button>
                  <button type="button" className="btn btn-ghost btn-sm"
                    onClick={() => { setShowAddList(false); setNewListName(''); }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="list-column__new" onClick={() => setShowAddList(true)}>+ Add List</div>
          )}
        </div>

        <DragOverlay>
          {activeCard ? <KanbanCard card={activeCard} tags={tags} members={members} isDragOverlay /> : null}
        </DragOverlay>
      </DndContext>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          lists={lists}
          tags={tags}
          members={members}
          boardId={boardId}
          onUpdate={handleUpdateCard}
          onDelete={handleDeleteCard}
          onClose={() => setSelectedCard(null)}
          onRefresh={fetchBoard}
        />
      )}

      {showTagManager && (
        <TagManager boardId={boardId} tags={tags} onTagsChange={setTags} onClose={() => setShowTagManager(false)} />
      )}

      {showMemberManager && (
        <MemberManager boardId={boardId} members={members} onMembersChange={setMembers} onClose={() => setShowMemberManager(false)} />
      )}
    </div>
  );
}
