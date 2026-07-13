export default function EmptyState({
  icon: Icon,
  title = 'No Data',
  message = 'Nothing to display.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state animate-fadeIn">
      {Icon && (
        <div className="empty-state-icon">
          <Icon />
        </div>
      )}
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-message">{message}</p>
      {actionLabel && onAction && (
        <button className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
