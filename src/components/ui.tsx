import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { cx, useReveal, tz } from "../lib/utils";
import { I, type IconName } from "./icons";

/* ---------------- Reveal (scroll animation) ---------------- */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useReveal();
  return (
    <div ref={ref} className={cx("reveal", className)} style={{ ["--rd" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- Buttons ---------------- */
type BtnVariant = "primary" | "berry" | "dark" | "outline" | "ghost" | "wa" | "cream";
export function Btn({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "px-4 py-2 text-[13px]",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-[15px]",
  };
  const variants: Record<BtnVariant, string> = {
    primary: "bg-pine text-cream hover:bg-pine-deep shadow-[0_10px_24px_-12px_rgba(47,74,60,0.6)]",
    berry: "bg-berry text-cream hover:bg-berry-deep shadow-[0_10px_24px_-12px_rgba(178,80,105,0.6)]",
    dark: "bg-ink text-cream hover:bg-ink/85",
    outline: "border border-ink/20 text-ink hover:border-pine hover:text-pine bg-transparent",
    ghost: "text-ink hover:bg-sand/70",
    wa: "bg-wa text-cream hover:brightness-110 shadow-[0_10px_24px_-12px_rgba(31,122,92,0.6)]",
    cream: "bg-cream text-pine hover:bg-sand",
  };
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        sizes[size],
        variants[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------- Badges & pills ---------------- */
export function Badge({ tone = "sand", children, className }: { tone?: "sand" | "pine" | "berry" | "honey" | "cream" | "line"; children: ReactNode; className?: string }) {
  const tones = {
    sand: "bg-sand text-ink/75",
    pine: "bg-pine-soft text-pine-deep",
    berry: "bg-berry-soft text-berry-deep",
    honey: "bg-honey/15 text-[#8a6114]",
    cream: "bg-cream/90 text-ink",
    line: "border border-line text-ink-soft",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em]", tones[tone], className)}>
      {children}
    </span>
  );
}

const ORDER_TONES: Record<string, string> = {
  pending: "bg-honey/15 text-[#8a6114]",
  confirmed: "bg-pine-soft text-pine-deep",
  processing: "bg-pine-soft text-pine-deep",
  ready: "bg-berry-soft text-berry-deep",
  shipped: "bg-berry-soft text-berry-deep",
  delivered: "bg-pine text-cream",
  cancelled: "bg-sand text-ink-soft",
  refunded: "bg-sand text-ink-soft",
};
export function StatusPill({ status }: { status: string }) {
  return (
    <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide", ORDER_TONES[status] ?? "bg-sand text-ink-soft")}>
      {status === "ready" ? "Ready for delivery" : status}
    </span>
  );
}

/* ---------------- Price ---------------- */
export function Price({ price, compareAt, size = "md", light }: { price: number; compareAt?: number; size?: "sm" | "md" | "lg"; light?: boolean }) {
  const cls = { sm: "text-[15px]", md: "text-lg", lg: "text-3xl" };
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={cx("font-display font-semibold", cls[size], light ? "text-cream" : "text-ink")}>{tz(price)}</span>
      {compareAt && compareAt > price && (
        <span className={cx("line-through", size === "lg" ? "text-base" : "text-xs", light ? "text-cream/60" : "text-ink-soft/70")}>{tz(compareAt)}</span>
      )}
    </span>
  );
}

export function DiscountBadge({ price, compareAt }: { price: number; compareAt?: number }) {
  if (!compareAt || compareAt <= price) return null;
  const pct = Math.round(((compareAt - price) / compareAt) * 100);
  return <Badge tone="berry">−{pct}%</Badge>;
}

/* ---------------- Stars ---------------- */
export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <I key={n} name={n <= Math.round(rating) ? "starFill" : "star"} size={size} className={n <= Math.round(rating) ? "text-honey" : "text-line"} />
      ))}
    </span>
  );
}

/* ---------------- Quantity stepper ---------------- */
export function QtyStepper({ value, onChange, max = 99, size = "md" }: { value: number; onChange: (n: number) => void; max?: number; size?: "sm" | "md" }) {
  const btn = cx(
    "flex items-center justify-center text-ink transition hover:bg-sand disabled:opacity-30",
    size === "sm" ? "h-8 w-8" : "h-10 w-10"
  );
  return (
    <div className={cx("inline-flex items-center overflow-hidden rounded-full border border-line bg-cream", size === "sm" ? "h-8" : "h-10")}>
      <button type="button" aria-label="Decrease quantity" className={btn} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1}>
        <I name="minus" size={14} />
      </button>
      <span className={cx("text-center font-bold tabular-nums", size === "sm" ? "w-7 text-sm" : "w-9")}>{value}</span>
      <button type="button" aria-label="Increase quantity" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
        <I name="plus" size={14} />
      </button>
    </div>
  );
}

/* ---------------- Form fields ---------------- */
function FieldShell({ label, error, hint, children }: { label?: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-left">
      {label && <span className="mb-1.5 block text-[13px] font-bold text-ink">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-berry-deep">{error}</span>}
    </label>
  );
}
const fieldCls = (error?: string) =>
  cx(
    "w-full rounded-xl border bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink-soft/60 transition focus:outline-none focus:ring-2",
    error ? "border-berry focus:ring-berry/30" : "border-line focus:border-pine focus:ring-pine/20"
  );

export function Input({ label, error, hint, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; hint?: string }) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      <input className={cx(fieldCls(error), className)} {...rest} />
    </FieldShell>
  );
}
export function Select({ label, error, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <FieldShell label={label} error={error}>
      <select className={cx(fieldCls(error), "appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20stroke%3D%22%236b6270%22%20stroke-width%3D%221.7%22%3E%3Cpath%20d%3D%22M4%206l4%204%204-4%22/%3E%3C/svg%3E')] bg-[right_14px_center] bg-no-repeat pr-10", className)} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}
export function Textarea({ label, error, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <FieldShell label={label} error={error}>
      <textarea className={cx(fieldCls(error), "min-h-[110px]", className)} {...rest} />
    </FieldShell>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? "Toggle"}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300", checked ? "bg-pine" : "bg-line")}
    >
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all duration-300", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

/* ---------------- Modal & Drawer ---------------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <button aria-label="Close dialog" className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx("relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-cream p-6 shadow-lift animate-rise sm:rounded-3xl sm:p-8", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-2 text-ink-soft transition hover:bg-sand hover:text-ink">
            <I name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <div className={cx("fixed inset-0 z-[85] transition", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
      <button aria-label="Close menu" className={cx("absolute inset-0 bg-ink/50 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} onClick={onClose} />
      <aside
        className={cx(
          "absolute right-0 top-0 flex h-full w-[88%] max-w-md flex-col bg-cream shadow-lift transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div className="font-display text-xl font-semibold">{title}</div>
          <button onClick={onClose} aria-label="Close drawer" className="rounded-full p-2 text-ink-soft transition hover:bg-sand hover:text-ink">
            <I name="close" size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </aside>
    </div>
  );
}

/* ---------------- Tabs ---------------- */
export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-full border border-line bg-sand/50 p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            "rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-300",
            value === t.id ? "bg-pine text-cream shadow" : "text-ink-soft hover:text-ink"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Breadcrumb ---------------- */
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-soft">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <I name="chevron-r" size={12} className="text-line" />}
          {it.to ? (
            <a href={`#${it.to}`} className="transition hover:text-pine">
              {it.label}
            </a>
          ) : (
            <span className="font-semibold text-ink">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ---------------- Empty state ---------------- */
export function EmptyState({ icon = "box", title, body, action }: { icon?: IconName; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <div className="stitch mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-sand/60 text-pine">
        <I name={icon} size={38} sw={1.4} />
      </div>
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ---------------- Section heading ---------------- */
export function SectionHeading({ eyebrow, title, action, light }: { eyebrow?: string; title: string; action?: ReactNode; light?: boolean }) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        {eyebrow && (
          <p className={cx("mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em]", light ? "text-cream/70" : "text-berry")}>
            <span className={cx("h-px w-8", light ? "bg-cream/50" : "bg-berry")} /> {eyebrow}
          </p>
        )}
        <h2 className={cx("font-display text-3xl font-semibold leading-[1.08] sm:text-[2.6rem]", light ? "text-cream" : "text-ink")}>{title}</h2>
      </div>
      {action}
    </Reveal>
  );
}

/* ---------------- Accordion ---------------- */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-cream">
      {items.map((it, i) => (
        <details key={i} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
            {it.q}
            <span className="shrink-0 rounded-full border border-line p-1.5 text-pine transition-transform duration-300 group-open:rotate-45">
              <I name="plus" size={14} />
            </span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------------- Pagination ---------------- */
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <button aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className="rounded-full border border-line bg-cream p-2.5 text-ink transition hover:border-pine hover:text-pine disabled:opacity-35">
        <I name="arrow-left" size={16} />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={cx(
            "h-10 w-10 rounded-full text-sm font-bold transition",
            p === page ? "bg-pine text-cream" : "border border-line bg-cream text-ink hover:border-pine hover:text-pine"
          )}
        >
          {p}
        </button>
      ))}
      <button aria-label="Next page" disabled={page === pages} onClick={() => onChange(page + 1)} className="rounded-full border border-line bg-cream p-2.5 text-ink transition hover:border-pine hover:text-pine disabled:opacity-35">
        <I name="arrow" size={16} />
      </button>
    </div>
  );
}

/* ---------------- Toasts ---------------- */
export interface ToastItem {
  id: string;
  kind: "success" | "error" | "info";
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}
export function ToastHost({ toasts, dismiss }: { toasts: ToastItem[]; dismiss: (id: string) => void }) {
  return createPortal(
    <div className="pointer-events-none fixed bottom-[84px] left-1/2 z-[95] flex w-[94%] max-w-sm -translate-x-1/2 flex-col gap-2 sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-ink p-4 text-cream shadow-lift animate-rise">
          <span className={cx("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full", t.kind === "success" ? "bg-pine" : t.kind === "error" ? "bg-berry" : "bg-cream/15")}>
            <I name={t.kind === "success" ? "check" : t.kind === "error" ? "alert" : "info"} size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{t.title}</p>
            {t.body && <p className="mt-0.5 text-xs text-cream/70">{t.body}</p>}
            {t.actionLabel && (
              <button
                onClick={() => {
                  t.onAction?.();
                  dismiss(t.id);
                }}
                className="mt-2 text-xs font-bold uppercase tracking-wider text-honey underline-offset-2 hover:underline"
              >
                {t.actionLabel}
              </button>
            )}
          </div>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="text-cream/60 transition hover:text-cream">
            <I name="close" size={15} />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}

/* ---------------- Money row helper ---------------- */
export function MoneyRow({ label, value, bold }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className={cx("flex items-center justify-between text-sm", bold ? "text-base font-bold" : "text-ink-soft")}>
      <span>{label}</span>
      <span className={cx("tabular-nums", bold && "font-display text-lg text-ink")}>{tz(value)}</span>
    </div>
  );
}
