import './Field.css';

export default function Field({ label, required, error, children, fullWidth }) {
  return (
    <div className={`field ${fullWidth ? 'field--full' : ''}`}>
      {label && (
        <label>
          {label}
          {required && <span className="field-req">*</span>}
        </label>
      )}
      {children}
      {error && <div className="field-err">{error}</div>}
    </div>
  );
}
