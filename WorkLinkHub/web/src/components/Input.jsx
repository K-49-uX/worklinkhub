export default function Input({ label, error, id, className = '', as = 'input', ...props }) {
  const fieldId = id || props.name;
  const Field = as;
  return <div className={`field ${className}`}><label htmlFor={fieldId}>{label}</label><Field id={fieldId} className={`input ${error ? 'input-error' : ''}`} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId}-error` : undefined} {...props} />{error ? <span id={`${fieldId}-error`} className="field-error">{error}</span> : null}</div>;
}
