export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-wrapper">
      <div className="spinner" />
      {message && <span className="spinner-text">{message}</span>}
    </div>
  );
}
