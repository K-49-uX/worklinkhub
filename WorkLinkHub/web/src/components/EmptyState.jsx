export default function EmptyState({ title, description, action, showMark = true }) {
  return (
    <div className="empty-state">
      {showMark && <span className="empty-mark" aria-hidden="true">✳</span>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
