interface ErrorMessageProps {
  message: string;
  onDismiss: () => void;
  title?: string;
}

export function ErrorMessage({ message, onDismiss, title = 'Something went wrong' }: ErrorMessageProps) {
  return (
    <div className="error-message" role="alert">
      <span className="error-message-icon" aria-hidden="true">!</span>
      <div className="error-message-content">
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      <button type="button" className="error-message-dismiss" onClick={onDismiss} aria-label="Dismiss error">
        ×
      </button>
    </div>
  );
}
