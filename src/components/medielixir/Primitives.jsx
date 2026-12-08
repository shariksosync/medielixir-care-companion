import { useEffect } from "react";

const iconShapes = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  camp: <><path d="M4 20h16M6 20V9l6-5 6 5v11M9 12h6M9 15h6" /></>,
  pill: <><path d="m8 4 12 12a4 4 0 0 1-6 6L2 10a4 4 0 0 1 6-6Z" /><path d="m7 15 6-6" /></>,
  heart: <><path d="M20.8 8.6c0 5.2-8.8 10.4-8.8 10.4S3.2 13.8 3.2 8.6A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.8 2.4Z" /><path d="M4 12h4l2-4 3.2 8 2-4H20" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  chevron: <path d="m8 10 4 4 4-4" />,
  call: <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-5-3-6-6l2-2-3-6Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  alert: <><path d="M10.3 4.3 2 18.5A1.7 1.7 0 0 0 3.5 21h17a1.7 1.7 0 0 0 1.5-2.5L13.7 4.3a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
  doctor: <><path d="M8 3v4a4 4 0 0 0 8 0V3M6 3h4M14 3h4M12 11v2a5 5 0 0 0 10 0v-1" /><circle cx="22" cy="10" r="1" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6a1.5 1.5 0 0 0-3-1 1.5 1.5 0 0 0-3 1ZM8 10h8M8 14h8M8 18h5" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.9Z" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  edit: <><path d="m14 5 5 5M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5M4 20h16" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  cross: <><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15M15 6v15" /></>,
  filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  history: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
  eye: <><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></>,
  play: <path d="m7 5 12 7-12 7V5Z" />,
};

export function Icon({ name, size = 18, className = "" }) {
  return (
    <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconShapes[name] || iconShapes.info}
    </svg>
  );
}

export function ActionButton({
  children,
  variant = "primary",
  size = "regular",
  icon,
  type = "button",
  onClick,
  disabled = false,
  className = "",
  form,
  ...rest
}) {
  return (
    <button
      className={`action-button action-button--${variant} action-button--${size} ${className}`}
      type={type}
      onClick={onClick}
      disabled={disabled}
      form={form}
      {...rest}
    >
      {icon ? <Icon name={icon} size={17} /> : null}
      {children}
    </button>
  );
}

export function IconButton({ label, icon, onClick, className = "", disabled = false }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`icon-button ${className}`}
      type="button"
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={icon} />
    </button>
  );
}

export function Avatar({ name = "Medielixir", size = "regular", tone = "teal" }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "M";
  return <span aria-hidden="true" className={`avatar avatar--${size} avatar--${tone}`}>{initials}</span>;
}

export function StatusBadge({ children, tone = "neutral" }) {
  return <span className={`status-badge status-badge--${tone}`}>{children}</span>;
}

export function PageTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-title-row">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="page-title-action">{action}</div> : null}
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
  min,
  max,
  hint,
  name,
  inputMode,
  disabled = false,
  readOnly = false,
}) {
  return (
    <label className="field">
      <span>{label}{required ? <i aria-hidden="true"> *</i> : null}</span>
      <input
        name={name}
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        inputMode={inputMode}
        disabled={disabled}
        readOnly={readOnly}
      />
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function SelectField({ label, value, onChange, options, required = false, name }) {
  return (
    <label className="field">
      <span>{label}{required ? <i aria-hidden="true"> *</i> : null}</span>
      <select name={name} value={value ?? ""} onChange={(event) => onChange(event.target.value)} required={required}>
        {options.map((option) => (
          <option key={typeof option === "string" ? option : option.value} value={typeof option === "string" ? option : option.value}>
            {typeof option === "string" ? option : option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextAreaField({ label, value, onChange, placeholder = "", rows = 3, required = false }) {
  return (
    <label className="field">
      <span>{label}{required ? <i aria-hidden="true"> *</i> : null}</span>
      <textarea rows={rows} value={value ?? ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} />
    </label>
  );
}

export function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-header">
          <div>
            <p className="eyebrow">Medielixir</p>
            <h2>{title}</h2>
          </div>
          <IconButton label="Close dialog" icon="close" onClick={onClose} />
        </header>
        <div className="modal-content">{children}</div>
        {footer ? <footer className="modal-footer">{footer}</footer> : null}
      </section>
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", variant = "danger", onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="outline" onClick={onClose}>{cancelLabel}</ActionButton>
          <ActionButton variant={variant} onClick={onConfirm}>{confirmLabel}</ActionButton>
        </>
      }
    >
      <p className="modal-description">{message}</p>
    </Modal>
  );
}

export function EmptyState({ icon = "clipboard", title, detail, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><Icon name={icon} size={23} /></span>
      <h3>{title}</h3>
      <p>{detail}</p>
      {action || null}
    </div>
  );
}
