import { useEffect } from 'react';
import { X } from 'lucide-react';

/** En-tête commun à chaque écran de l'admin. */
export const PageHeader = ({ eyebrow, title, description, actions, children }) => (
  <header className="mb-10 pb-8 border-b border-ink/10">
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="adm-eyebrow mb-3">{eyebrow}</p>}
        <h1 className="adm-title">{title}</h1>
        {description && <p className="mt-3 text-muted leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
    {children}
  </header>
);

/** Bloc blanc : un groupe de réglages ou une liste. */
export const Panel = ({ title, description, actions, children, className = '', bodyClassName = 'p-6' }) => (
  <section className={`adm-panel ${className}`}>
    {(title || actions) && (
      <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-6">
        <div className="min-w-0">
          {title && <h2 className="adm-h2">{title}</h2>}
          {description && <p className="mt-1.5 text-sm text-muted leading-relaxed max-w-2xl">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className={bodyClassName}>{children}</div>
  </section>
);

export const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="adm-panel px-6 py-16 text-center">
    {Icon && <Icon size={28} strokeWidth={1.25} className="mx-auto mb-4 text-ink/30" />}
    <p className="adm-h3">{title}</p>
    {children && <p className="mt-2 text-sm text-muted max-w-md mx-auto">{children}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const Loader = ({ label = 'Chargement…' }) => (
  <div className="flex items-center justify-center gap-3 py-24 text-sm text-muted" role="status">
    <span className="w-4 h-4 border border-ink/20 border-t-ink rounded-full animate-spin" aria-hidden="true" />
    {label}
  </div>
);

/** Fenêtre par-dessus l'écran (formulaires d'ajout et de modification). */
export const Modal = ({ open = true, title, eyebrow, onClose, children, footer, size = 'max-w-2xl' }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${size} bg-ivory max-h-[100dvh] sm:max-h-[90vh] flex flex-col shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-ink/10">
          <div>
            {eyebrow && <p className="adm-eyebrow mb-2">{eyebrow}</p>}
            <h2 className="adm-h2">{title}</h2>
          </div>
          <button type="button" onClick={onClose} className="adm-icon-btn -mr-2" aria-label="Fermer">
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 sm:px-8 py-6">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 px-6 sm:px-8 py-4 border-t border-ink/10 bg-white">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/** Libellé + champ + aide. */
export const Field = ({ label, help, htmlFor, children, className = '' }) => (
  <div className={className}>
    {label && (
      <label htmlFor={htmlFor} className="adm-label">
        {label}
      </label>
    )}
    {children}
    {help && <p className="adm-help">{help}</p>}
  </div>
);
