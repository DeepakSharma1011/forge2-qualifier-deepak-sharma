import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const TAG_COLORS = ['violet', 'blue', 'cyan', 'emerald', 'amber', 'rose', 'pink'];
const AVATAR_COLORS = [
  '#7c3aed', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899',
];

function getDueStatus(dueDate) {
  if (!dueDate) return null;
  const now = new Date();
  const due = new Date(dueDate);
  const diff = due - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return 'overdue';
  if (days <= 2) return 'upcoming';
  return 'done';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function KanbanCard({ card, tags = [], members = [], onClick, isDragOverlay }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, disabled: isDragOverlay });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const cardTags = (card.tags || [])
    .map((tagId) => tags.find((t) => t.id === tagId))
    .filter(Boolean);

  const cardMembers = (card.members || [])
    .map((memberId) => members.find((m) => m.id === memberId))
    .filter(Boolean);

  const dueStatus = getDueStatus(card.due_date);

  return (
    <div
      ref={!isDragOverlay ? setNodeRef : undefined}
      style={!isDragOverlay ? style : {}}
      className={`kanban-card${isDragging ? ' is-dragging' : ''}`}
      onClick={onClick}
      {...(!isDragOverlay ? { ...attributes, ...listeners } : {})}
    >
      {/* Tags */}
      {cardTags.length > 0 && (
        <div className="kanban-card__tags">
          {cardTags.map((tag, i) => (
            <span key={tag.id} className={`tag tag-${TAG_COLORS[i % TAG_COLORS.length]}`}>
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <div className="kanban-card__title">{card.title}</div>

      {/* Description preview */}
      {card.description && (
        <div className="kanban-card__description">{card.description}</div>
      )}

      {/* Footer */}
      <div className="kanban-card__footer">
        <div className="kanban-card__meta">
          {dueStatus && (
            <span className={`kanban-card__due kanban-card__due--${dueStatus}`}>
              📅 {formatDate(card.due_date)}
            </span>
          )}
          {(card.comments_count || 0) > 0 && (
            <span className="kanban-card__meta-item">
              💬 {card.comments_count}
            </span>
          )}
        </div>

        {/* Assignees */}
        {cardMembers.length > 0 && (
          <div className="avatar-group">
            {cardMembers.slice(0, 3).map((member, i) => (
              <div
                key={member.id}
                className="avatar avatar-sm"
                style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
                title={member.name}
              >
                {member.name?.charAt(0)?.toUpperCase()}
              </div>
            ))}
            {cardMembers.length > 3 && (
              <div className="avatar avatar-sm" style={{ background: 'var(--bg-glass)', color: 'var(--text-secondary)' }}>
                +{cardMembers.length - 3}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
