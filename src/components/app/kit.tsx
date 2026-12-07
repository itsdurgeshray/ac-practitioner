'use client';

/* App building blocks on Tailwind and shadcn. Each one mirrors an admin piece class for class:
   page header, KPI, status badge, person cell, empty state, alert, timeline, stepper, description list,
   form field and confirm dialog. */

import Link from 'next/link';
import { Fragment, useId, useState, useSyncExternalStore } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/sonner';
import { Avatar } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import type { Result } from '@/lib/store';

export const Ico = ({ name, className }: { name: IconName; className?: string }) => (
  <Icon name={name} className={cn('size-[1em] flex-none fill-current', className)} />
);

/* ---------- Status ---------- */

export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';
const TONES: Record<string, Tone> = {
  'New intake': 'warning',
  'Discovery call': 'info',
  Tests: 'info',
  'Awaiting results': 'neutral',
  'Findings and plan': 'warning',
  'Medical review': 'info',
  'Review call': 'success',
  Coaching: 'success',
  'Not proceeding': 'neutral',
  Draft: 'neutral',
  'Awaiting the doctor': 'warning',
  Quoted: 'info',
  Paid: 'success',
  Waiting: 'neutral',
  Arrived: 'success',
  'With the doctor': 'info',
  Returned: 'danger',
  Approved: 'success',
  Accepted: 'success',
  Amend: 'warning',
  Rejected: 'danger',
  Locked: 'neutral',
  'To book': 'warning',
  Booked: 'info',
  Done: 'success',
  Missed: 'danger',
  Open: 'warning',
  Answered: 'success',
  Normal: 'success',
  High: 'danger',
  Low: 'warning',
  Urgent: 'danger',
  Soon: 'warning',
  Routine: 'neutral',
  Proceed: 'success',
};
export const toneOf = (s: string): Tone => TONES[s] ?? 'neutral';
export function Status({ value, tone }: { value: string; tone?: Tone }) {
  return (
    <Badge tone={tone ?? toneOf(value)} dot>
      {value}
    </Badge>
  );
}

/* ---------- People ---------- */

export function Person({
  name,
  sub,
  href,
  clinician,
  plain,
}: {
  name: string;
  sub?: string;
  href?: string;
  clinician?: boolean;
  plain?: boolean;
}) {
  const body = plain ? (
    <span className="block min-w-0">
      <b className="block truncate leading-5 font-normal">{name}</b>
      {sub && <small className="text-12 text-ink-3 block truncate leading-[18px]">{sub}</small>}
    </span>
  ) : (
    <span className="flex items-center gap-2.5">
      <Avatar name={name} tone={clinician ? 'purple' : 'green'} />
      <span className="min-w-0">
        <b className="block truncate leading-5 font-medium">{name}</b>
        {sub && <small className="text-12 text-ink-3 block truncate leading-[18px]">{sub}</small>}
      </span>
    </span>
  );
  return href ? (
    <Link
      href={href}
      className="group/p [&_b]:group-hover/p:decoration-line-strong [&_b]:group-hover/p:underline [&_b]:group-hover/p:underline-offset-[3px]"
      onClick={(e) => e.stopPropagation()}
    >
      {body}
    </Link>
  ) : (
    body
  );
}

export function TextLink({
  href,
  children,
  ink,
  className,
}: {
  href: string;
  children: React.ReactNode;
  ink?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'inline-flex items-center gap-1.5 font-medium underline decoration-1 underline-offset-4 hover:decoration-current [&_svg]:size-4',
        ink ? 'text-ink decoration-line-strong' : 'text-g-700 decoration-[rgba(14,122,82,0.35)]',
        className,
      )}
    >
      {children}
    </Link>
  );
}

/* The line icons are drawn very light; a stroke in the same colour brings them to the weight of the rest of the UI */
export const THICK =
  '[&_path]:stroke-current [&_path]:[stroke-width:8] [&_circle]:stroke-current [&_circle]:[stroke-width:8]';

export function IcoTile({
  name,
  size = 'md',
  tone = 'green',
  className,
}: {
  name: IconName;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'green' | 'purple' | 'warning' | 'danger';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'grid flex-none place-items-center',
        size === 'sm'
          ? 'rounded-8 text-16 size-8'
          : size === 'lg'
            ? 'rounded-12 size-12 text-[24px]'
            : 'rounded-10 size-10 text-[20px]',
        tone === 'purple'
          ? 'bg-b-25 text-b-700'
          : tone === 'warning'
            ? 'bg-warning-bg text-warning'
            : tone === 'danger'
              ? 'bg-danger-bg text-danger'
              : 'bg-g-50 text-g-700',
        className,
      )}
    >
      <Ico name={name} className={THICK} />
    </span>
  );
}

export function Count({ n, tone }: { n: number; tone?: 'danger' | 'quiet' }) {
  return (
    <span
      className={cn(
        'text-12 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-medium',
        tone === 'danger'
          ? 'bg-danger-bg text-danger'
          : tone === 'quiet'
            ? 'bg-n-50 text-ink-2'
            : 'bg-g-700 text-white',
      )}
    >
      {n}
    </span>
  );
}

export const Kbd = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-6 border-line bg-n-50 text-12 text-ink-3 inline-grid h-6 min-w-6 place-items-center border px-1.5">
    {children}
  </span>
);

/* ---------- Page header with a slot for table tools ---------- */

let slotEl: HTMLElement | null = null;
const subs = new Set<() => void>();
function setSlot(el: HTMLElement | null) {
  if (slotEl === el) return;
  slotEl = el;
  subs.forEach((f) => f());
}
export const useToolsSlot = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    () => slotEl,
    () => null,
  );

export function PageHeader({
  title,
  intro,
  back,
  badge,
  meta,
  actions,
}: {
  title: React.ReactNode;
  intro?: React.ReactNode;
  back?: { href: string; label: string };
  badge?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="text-14 text-ink-2 hover:text-ink mb-2 inline-flex items-center gap-1 transition-colors"
        >
          <Ico name="i-caret-left" />
          {back.label}
        </Link>
      )}
      <div className="grid grid-cols-1 items-end gap-x-6 gap-y-4 min-[1100px]:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-32 text-ink m-0 font-medium tracking-[-0.02em] max-sm:text-[24px] max-sm:leading-8">
              {title}
            </h1>
            {badge}
          </div>
          {intro && <p className="text-14 text-ink-2 mt-1">{intro}</p>}
          {meta && (
            <div className="text-14 text-ink-2 [&>*+*]:before:text-ink-3 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 [&>*+*]:before:mr-2 [&>*+*]:before:content-['·']">
              {meta}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 min-[1100px]:flex-nowrap min-[1100px]:justify-end">
          <div ref={setSlot} className="contents" />
          {actions}
        </div>
      </div>
    </header>
  );
}

/* ---------- Cards and data ---------- */

export function Kpi({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="text-12 text-ink-2">{label}</span>
      <span className="num text-32 font-medium tracking-[-0.02em]">{value}</span>
      {hint && <span className="text-12 text-ink-3">{hint}</span>}
    </>
  );
  const cls = 'flex flex-col gap-2 rounded-16 border border-line-2 bg-surface p-5 shadow-e1';
  return href ? (
    <Link
      href={href}
      className={cn(
        cls,
        'hover:border-line hover:shadow-e2 transition-[border-color,box-shadow] duration-200',
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Dl({ rows }: { rows: [React.ReactNode, React.ReactNode][] }) {
  return (
    <dl className="text-14 m-0 grid grid-cols-[minmax(120px,40%)_minmax(0,1fr)]">
      {rows.map(([k, v], i) => (
        <Fragment key={i}>
          <dt
            className={cn(
              'border-line-2 text-ink-3 m-0 border-b py-3',
              i === rows.length - 1 && 'border-0',
            )}
          >
            {k}
          </dt>
          <dd
            className={cn(
              'border-line-2 m-0 border-b py-3 font-medium [overflow-wrap:anywhere]',
              i === rows.length - 1 && 'border-0',
            )}
          >
            {v ?? '—'}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function Empty({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <IcoTile name={icon} size="lg" className="mb-2" />
      <p className="text-16 font-medium">{title}</p>
      {body && <p className="text-14 text-ink-2 max-w-[40ch]">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

const ALERT_ICON: Record<string, IconName> = {
  success: 'i-check-circle',
  info: 'i-info',
  warning: 'i-warning',
  danger: 'i-warning-circle',
};
const ALERT_TEXT: Record<string, string> = {
  success: 'text-success',
  info: 'text-info',
  warning: 'text-warning',
  danger: 'text-danger',
};
export function Alert({
  tone,
  title,
  children,
  icon,
  action,
  className,
}: {
  tone: Exclude<Tone, 'neutral'>;
  title: React.ReactNode;
  children?: React.ReactNode;
  icon?: IconName;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'rounded-12 text-14 flex gap-3 border p-4',
        tone === 'success' && 'border-success-line bg-success-bg',
        tone === 'info' && 'border-info-line bg-info-bg',
        tone === 'warning' && 'border-warning-line bg-warning-bg',
        tone === 'danger' && 'border-danger-line bg-danger-bg',
        className,
      )}
    >
      <Ico
        name={icon ?? ALERT_ICON[tone]}
        className={cn('mt-0.5 text-[20px]', THICK, ALERT_TEXT[tone])}
      />
      <div className="min-w-0 flex-1">
        <b className="block font-medium">{title}</b>
        {children && <p className="text-ink-2 mt-0.5">{children}</p>}
        {action && <div className="mt-2 flex gap-4">{action}</div>}
      </div>
    </div>
  );
}

export function Quote({ children, cite }: { children: React.ReactNode; cite?: React.ReactNode }) {
  return (
    <div className="rounded-12 border-line-2 bg-n-25 border p-4">
      <p className="text-14">{children}</p>
      {cite && <p className="text-12 text-ink-3 mt-2">{cite}</p>}
    </div>
  );
}

export function Timeline({
  items,
}: {
  items: { title: React.ReactNode; at?: string; done?: boolean; muted?: boolean }[];
}) {
  return (
    <ol className="m-0 list-none p-0">
      {items.map((it, i) => (
        <li key={i} className="relative pb-6 pl-8 last:pb-0">
          {i < items.length - 1 && (
            <span className="bg-n-100 absolute top-5 -bottom-0.5 left-1.5 w-0.5" />
          )}
          <i
            className={cn(
              'absolute top-1 left-0 size-3.5 rounded-full border-2',
              it.muted
                ? 'border-n-200 bg-surface'
                : it.done === false
                  ? 'border-g-700 bg-surface'
                  : 'border-g-700 bg-g-700',
            )}
          />
          <p className={cn('text-14 leading-5 font-medium', it.muted && 'text-ink-3')}>
            {it.title}
          </p>
          {it.at && <p className="text-12 text-ink-3 leading-[18px]">{it.at}</p>}
        </li>
      ))}
    </ol>
  );
}

/** .ds-steps-num: numbered steps joined by lines, done steps filled green */
export function Steps({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="m-0 flex list-none items-start gap-2 p-0">
      {steps.map((label, i) => (
        <Fragment key={label}>
          {i > 0 && (
            <i
              aria-hidden="true"
              className={cn('mt-3.5 h-0.5 min-w-4 flex-1', i <= current ? 'bg-g-700' : 'bg-n-100')}
            />
          )}
          <li
            aria-current={i === current ? 'step' : undefined}
            className={cn(
              'text-14 flex items-center gap-2 font-medium',
              i <= current ? 'text-ink' : 'text-ink-3',
              i !== current && 'max-sm:[&>span:last-child]:hidden',
            )}
          >
            <span
              className={cn(
                'text-12 grid size-7 flex-none place-items-center rounded-full',
                i < current
                  ? 'border-g-700 bg-g-700 border text-white'
                  : i === current
                    ? 'border-g-700 text-g-700 border-2'
                    : 'border-line-strong border',
              )}
            >
              {i < current ? <Ico name="i-check" /> : i + 1}
            </span>
            <span className="whitespace-nowrap">{label}</span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

/* ---------- Forms ---------- */

export function FormError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-12 text-danger flex items-center gap-1.5">
      <Ico name="i-warning-circle" className="text-14" />
      {error}
    </p>
  );
}

export function Field({
  label,
  hint,
  error,
  optional,
  children,
  htmlFor,
  compact,
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
  htmlFor?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col', compact ? 'gap-1' : 'gap-1.5')}>
      <label
        htmlFor={htmlFor}
        className={compact ? 'text-12 text-ink-2' : 'text-14 text-ink font-medium'}
      >
        {label}
        {optional && <span className="text-ink-3 font-normal"> (optional)</span>}
      </label>
      {children}
      {error ? <FormError error={error} /> : hint && <p className="text-12 text-ink-3">{hint}</p>}
    </div>
  );
}

/** Shows a store result as a toast and returns whether it worked */
export function done(res: Result, okTitle?: string) {
  if (res.ok) {
    if (res.message || okTitle) toast.success(okTitle ?? res.message!);
  } else toast.error(res.error);
  return res.ok;
}

/** Confirm with an optional required reason: every destructive or recorded decision goes through it */
export function Confirm({
  open,
  onOpenChange,
  title,
  intro,
  confirmLabel,
  tone = 'danger',
  icon = 'i-warning-circle',
  reasonLabel,
  reasonOptional,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  intro: React.ReactNode;
  confirmLabel: string;
  tone?: 'danger' | 'warning' | 'info';
  icon?: IconName;
  reasonLabel?: string;
  reasonOptional?: boolean;
  onConfirm: (reason: string) => Result;
  children?: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <ConfirmBody
          title={title}
          intro={intro}
          confirmLabel={confirmLabel}
          tone={tone}
          icon={icon}
          reasonLabel={reasonLabel}
          reasonOptional={reasonOptional}
          onConfirm={onConfirm}
          close={() => onOpenChange(false)}
        >
          {children}
        </ConfirmBody>
      )}
    </Dialog>
  );
}
function ConfirmBody({
  title,
  intro,
  confirmLabel,
  tone,
  icon,
  reasonLabel,
  reasonOptional,
  onConfirm,
  close,
  children,
}: {
  title: string;
  intro: React.ReactNode;
  confirmLabel: string;
  tone: 'danger' | 'warning' | 'info';
  icon: IconName;
  reasonLabel?: string;
  reasonOptional?: boolean;
  onConfirm: (r: string) => Result;
  close: () => void;
  children?: React.ReactNode;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  const id = useId();
  return (
    <DialogContent>
      <form
        noValidate
        className="flex max-h-[inherit] flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          if (reasonLabel && !reasonOptional && !reason.trim())
            return setError(`Add a ${reasonLabel.toLowerCase()}.`);
          const res = onConfirm(reason);
          if (res.ok) {
            done(res);
            close();
          } else setError(res.error);
        }}
      >
        <DialogHeader
          icon={<Ico name={icon} />}
          tone={tone === 'info' ? undefined : tone}
          title={title}
          description={intro}
        />
        {(children || reasonLabel || error) && (
          <DialogBody>
            {children}
            {reasonLabel && (
              <Field label={reasonLabel} optional={reasonOptional} htmlFor={id}>
                <Textarea
                  id={id}
                  className="min-h-[88px]"
                  value={reason}
                  aria-invalid={!!error || undefined}
                  onChange={(e) => (setReason(e.target.value), setError(undefined))}
                />
              </Field>
            )}
            <FormError error={error} />
          </DialogBody>
        )}
        <DialogFooter>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant={tone === 'danger' ? 'danger' : 'primary'}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

/** Upcoming or past, in plain words: "in 3h", "tomorrow", "2d ago" */
export function relative(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(ms);
  const m = Math.round(abs / 60000);
  const h = Math.round(abs / 3_600_000);
  const d = Math.round(abs / 86_400_000);
  const txt = m < 60 ? `${m}m` : h < 24 ? `${h}h` : `${d}d`;
  if (abs < 60_000) return 'now';
  return ms > 0 ? `in ${txt}` : `${txt} ago`;
}
