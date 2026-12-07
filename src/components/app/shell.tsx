'use client';

import {
  Bell,
  CalendarDays,
  CircleHelp,
  FlaskConical,
  LayoutDashboard,
  Menu as MenuIcon,
  MessageSquareWarning,
  PanelLeft,
  Search,
  Settings2,
  Stethoscope,
  UsersRound,
  Video,
  House,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Toaster } from '@/components/ui/sonner';
import { Tooltip } from '@/components/ui/tooltip';
import { Confirm, Empty, Ico, IcoTile, Kbd, relative } from '@/components/app/kit';
import { cn } from '@/lib/utils';
import { act, me as meOf, stageOf, tasksFor, useMounted, useStore } from '@/lib/store';
import type { Practitioner, State } from '@/lib/types';

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: Practitioner['role'][];
  count?: (s: State, me: Practitioner) => number;
  tone?: 'danger';
};
const NAV: { group: string; items: Item[] }[] = [
  {
    group: 'Overview',
    items: [
      {
        href: '/today',
        label: 'Today',
        icon: LayoutDashboard,
        count: (s, me) => tasksFor(s, me).length,
      },
    ],
  },
  {
    group: 'Clients',
    items: [
      { href: '/clients', label: 'Clients', icon: UsersRound },
      {
        href: '/reviews',
        label: 'Medical reviews',
        icon: Stethoscope,
        roles: ['Coach', 'Doctor'],
        count: (s) =>
          s.clients.filter(
            (c) => c.plan.status === 'With the doctor' || c.tests.status === 'Awaiting the doctor',
          ).length,
      },
      {
        href: '/calls',
        label: 'Review calls',
        icon: Video,
        roles: ['Coach', 'Doctor'],
        count: (s) => s.clients.filter((c) => c.reviewCall.status === 'To book').length,
      },
      {
        href: '/concerns',
        label: 'Medical concerns',
        icon: MessageSquareWarning,
        count: (s) =>
          s.clients.flatMap((c) => c.concerns).filter((k) => k.status === 'Open').length,
        tone: 'danger',
      },
    ],
  },
  { group: 'Schedule', items: [{ href: '/calendar', label: 'Calendar', icon: CalendarDays }] },
  {
    group: 'Reference',
    items: [
      { href: '/catalogue', label: 'Tests and items', icon: FlaskConical },
      { href: '/settings', label: 'Workflow settings', icon: Settings2 },
    ],
  },
];
const ALL = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));
const itemFor = (path: string) =>
  ALL.filter((i) => path === i.href || path.startsWith(i.href + '/')).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];

export function Shell({ children }: { children: React.ReactNode }) {
  const s = useStore();
  const mounted = useMounted();
  const router = useRouter();
  const path = usePathname();
  const me = mounted ? meOf(s) : undefined;
  useEffect(() => {
    if (mounted && !me) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [mounted, me, router, path]);
  return (
    <>
      {me ? <Frame me={me}>{children}</Frame> : <Skeleton />}
      <Toaster />
    </>
  );
}

function Skeleton() {
  const bar =
    'animate-[ds-shimmer_1.4s_linear_infinite] rounded-6 bg-[linear-gradient(90deg,var(--n-50)_0%,var(--n-100)_50%,var(--n-50)_100%)] bg-[length:200%_100%]';
  return (
    <div
      className="grid min-h-svh grid-cols-[264px_minmax(0,1fr)] max-lg:grid-cols-1"
      aria-busy="true"
    >
      <aside className="border-line-2 bg-surface border-r max-lg:hidden">
        <div className={cn(bar, 'mx-4 my-5 h-9 w-44')} />
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className={cn(bar, 'mx-4 my-3.5 h-5')}
            style={{ width: `${50 + ((i * 37) % 40)}%` }}
          />
        ))}
      </aside>
      <main className="mx-auto w-full max-w-[1312px] px-8 py-8">
        <div className={cn(bar, 'h-8 w-72')} />
        <div className="mt-6 grid grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={cn(bar, 'rounded-16 h-[104px]')} />
          ))}
        </div>
      </main>
    </div>
  );
}

function Frame({ me, children }: { me: Practitioner; children: React.ReactNode }) {
  const s = useStore();
  const path = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('acp-nav') === 'collapsed');
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [bell, setBell] = useState(false);
  const [reset, setReset] = useState(false);
  const [navPath, setNavPath] = useState(path);
  if (navPath !== path) {
    setNavPath(path);
    setMobile(false);
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch((o) => !o);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const item = itemFor(path);
  const tasks = tasksFor(s, me);
  const unread = tasks.filter((t) => !s.read.includes(t.id)).length;
  const toggle = () => {
    localStorage.setItem('acp-nav', collapsed ? 'open' : 'collapsed');
    setCollapsed(!collapsed);
  };
  const crumbs = useMemo(() => {
    const parts = path.split('/').filter(Boolean);
    if (!item)
      return [] as { label: string; href?: string; menu?: { label: string; href: string }[] }[];
    const group = NAV.find((g) => g.group === item.group)!.items.filter(
      (i) => !i.roles || i.roles.includes(me.role),
    );
    const out: { label: string; href?: string; menu?: { label: string; href: string }[] }[] = [
      { label: item.group, menu: group.map((i) => ({ label: i.label, href: i.href })) },
      { label: item.label, href: parts.length > 1 ? item.href : undefined },
    ];
    if (parts.length > 1)
      out.push({
        label: s.clients.find((c) => c.id === parts[1])?.name ?? decodeURIComponent(parts[1]),
      });
    return out;
  }, [path, item, me.role, s.clients]);

  return (
    <div
      className={cn(
        'bg-page text-ink grid min-h-svh',
        collapsed ? 'lg:grid-cols-[72px_minmax(0,1fr)]' : 'lg:grid-cols-[264px_minmax(0,1fr)]',
      )}
    >
      <aside
        aria-label="Practitioner navigation"
        className={cn(
          'border-line-2 bg-surface z-40 flex h-svh flex-col border-r lg:sticky lg:top-0',
          'max-lg:shadow-e4 max-lg:ease-brand max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:w-[280px] max-lg:transition-transform max-lg:duration-[320ms]',
          mobile ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full',
        )}
      >
        <div
          className={cn(
            'border-line-2 flex h-16 flex-none items-center justify-between gap-2 border-b',
            collapsed ? 'lg:justify-center lg:px-0' : 'px-4',
            'max-lg:px-4',
          )}
        >
          <Link href="/today" className="flex min-w-0 items-center gap-2.5">
            <Image
              src="/images/autonomic-coaching-mark.png"
              alt=""
              width={170}
              height={240}
              className={cn('w-auto flex-none', collapsed ? 'lg:h-7' : 'h-8', 'h-8')}
            />
            <span className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <span className="text-14 block truncate leading-5 font-medium">
                Autonomic Coaching
              </span>
              <span className="text-12 text-ink-3 flex items-center gap-1.5 leading-[18px]">
                <i
                  className="bg-g-600 size-1.5 rounded-full shadow-[0_0_0_3px_var(--g-50)]"
                  aria-hidden="true"
                />
                Practitioner ·{' '}
                {me.role === 'Doctor' ? 'Doctor' : me.role === 'Coach' ? 'Coach' : 'Lifestyle'}
              </span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Close menu"
            onClick={() => setMobile(false)}
          >
            <Ico name="i-x" />
          </Button>
        </div>
        <nav
          className={cn(
            'scroll-thin flex flex-1 flex-col gap-1 overflow-y-auto pt-2 pb-6',
            collapsed ? 'lg:items-center lg:px-0' : 'px-3',
            'max-lg:px-3',
          )}
        >
          {NAV.map((g, gi) => {
            const items = g.items.filter((i) => !i.roles || i.roles.includes(me.role));
            if (!items.length) return null;
            return (
              <div key={g.group} className="contents">
                <div
                  className={cn(
                    'text-12 text-ink-3 shrink-0 px-3 pb-2 font-medium tracking-[1.2px] uppercase',
                    gi === 0 ? 'pt-2' : 'pt-6',
                    collapsed && 'lg:hidden',
                  )}
                >
                  {g.group}
                </div>
                {collapsed && gi > 0 && (
                  <hr className="border-line-2 mx-auto my-3 hidden w-6 shrink-0 border-0 border-t lg:block" />
                )}
                {items.map((i) => {
                  const n = i.count?.(s, me) ?? 0;
                  const active = item?.href === i.href;
                  return (
                    <Link
                      key={i.href}
                      href={i.href}
                      title={collapsed ? i.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'rounded-10 text-14 flex h-10 shrink-0 items-center gap-2.5 px-3 transition-colors duration-[120ms]',
                        active
                          ? 'bg-g-50 text-g-800 font-medium'
                          : 'text-ink-3 hover:bg-n-50 hover:text-ink font-normal',
                        collapsed && 'lg:w-10 lg:justify-center lg:px-0',
                      )}
                    >
                      <i.icon
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className={cn(
                          'size-[18px] flex-none',
                          active ? 'text-g-700' : 'text-ink-3',
                        )}
                      />
                      <span className={cn('truncate', collapsed && 'lg:hidden')}>{i.label}</span>
                      {n > 0 && (
                        <span
                          className={cn(
                            'text-12 ml-auto inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-medium',
                            active
                              ? 'bg-surface text-g-700'
                              : i.tone === 'danger'
                                ? 'bg-danger-bg text-danger'
                                : 'bg-n-50 text-ink-2',
                            collapsed && 'lg:hidden',
                          )}
                        >
                          {n}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div
          className={cn(
            'border-line-2 flex-none border-t p-3',
            collapsed && 'lg:flex lg:justify-center lg:px-0',
          )}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  'rounded-10 hover:bg-n-50 flex w-full items-center gap-3 p-2 text-left transition-colors',
                  collapsed && 'lg:w-12 lg:justify-center lg:p-1',
                )}
              >
                <Avatar name={me.name} tone={me.role === 'Doctor' ? 'purple' : 'green'} />
                <span className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
                  <span className="text-14 block truncate leading-5 font-medium">{me.name}</span>
                  <span className="text-12 text-ink-3 block truncate leading-[18px]">
                    {me.title}
                  </span>
                </span>
                <Ico
                  name="i-caret-up-down"
                  className={cn('text-ink-3', collapsed && 'lg:hidden')}
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start">
              <DropdownMenuItem onSelect={() => setSearch(true)}>
                <Ico name="i-keyboard" />
                Keyboard shortcuts
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setReset(true)}>
                <Ico name="i-arrow-counter-clockwise" />
                Reset demo data
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                danger
                onSelect={() => {
                  act.signOut();
                  router.replace('/login');
                }}
              >
                <Ico name="i-sign-out" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
      {mobile && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-35 bg-[rgba(2,10,29,0.48)] lg:hidden"
          onMouseDown={() => setMobile(false)}
        />
      )}

      <main className="flex min-w-0 flex-col">
        <div className="border-line-2 bg-surface sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-6 max-lg:px-4">
          <Tooltip label={collapsed ? 'Expand menu' : 'Collapse menu'}>
            <Button
              variant="ghost"
              size="icon-sm"
              className="max-lg:hidden"
              aria-label="Toggle menu"
              onClick={toggle}
            >
              <PanelLeft className="size-4" strokeWidth={1.75} />
            </Button>
          </Tooltip>
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobile(true)}
          >
            <MenuIcon className="size-4" strokeWidth={1.75} />
          </Button>
          <nav
            aria-label="Breadcrumb"
            className="text-14 text-ink-3 flex min-w-0 flex-wrap items-center gap-1.5 max-sm:hidden"
          >
            {path !== '/today' && (
              <span className="flex items-center gap-1.5">
                <Link
                  href="/today"
                  aria-label="Home"
                  className="rounded-6 hover:bg-n-50 hover:text-ink -mx-1.5 px-1.5 py-0.5 transition-colors"
                >
                  <House className="size-4" strokeWidth={1.75} />
                </Link>
              </span>
            )}
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {(i > 0 || path !== '/today') && <Ico name="i-caret-right" className="text-12" />}
                {c.menu ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="rounded-6 text-ink-3 hover:bg-n-50 hover:text-ink data-[state=open]:bg-n-50 data-[state=open]:text-ink -mx-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 transition-colors"
                      >
                        {c.label}
                        <Ico name="i-caret-down" className="text-12" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" sideOffset={10}>
                      {c.menu.map((m) => (
                        <DropdownMenuItem key={m.href} onSelect={() => router.push(m.href)}>
                          {m.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : c.href ? (
                  <Link
                    href={c.href}
                    className="rounded-6 hover:bg-n-50 hover:text-ink -mx-1.5 px-1.5 py-0.5 transition-colors"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink font-medium">
                    {c.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => setSearch(true)}
            className="rounded-8 border-line-strong bg-surface text-14 text-ink-3 hover:border-n-300 inline-flex h-8 min-w-0 items-center gap-2 border pr-2 pl-3 transition-colors"
          >
            <Search className="size-4" strokeWidth={1.75} />
            <span className="max-md:hidden">Search clients…</span>
            <span className="ml-6 max-md:hidden">
              <Kbd>⌘K</Kbd>
            </span>
          </button>
          <span className="relative inline-flex">
            <Button
              size="icon-sm"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              onClick={() => setBell(true)}
            >
              <Bell className="size-4" strokeWidth={1.75} />
            </Button>
            {unread > 0 && (
              <span className="bg-danger text-12 absolute -top-1.5 -right-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-medium text-white">
                {unread}
              </span>
            )}
          </span>
          <Button size="sm" className="max-sm:hidden" asChild>
            <Link href="/settings">
              <CircleHelp className="size-4" strokeWidth={1.75} />
              Workflow
            </Link>
          </Button>
        </div>
        <div className="mx-auto w-full max-w-[1312px] px-8 pt-8 pb-16 max-lg:px-4 max-lg:pt-6 max-lg:pb-12">
          {children}
        </div>
      </main>

      <SearchDialog open={search} onOpenChange={setSearch} />
      <Sheet open={bell} onOpenChange={setBell}>
        <SheetContent
          title="Notifications"
          sub={unread ? `${unread} unread` : 'You are all caught up'}
          footer={
            tasks.length > 0 && (
              <Button disabled={!unread} onClick={() => act.markRead(tasks.map((t) => t.id))}>
                Mark all as read
              </Button>
            )
          }
        >
          {tasks.length === 0 ? (
            <Empty
              icon="i-bell"
              title="Nothing needs you"
              body="Plans to review, results to write up and sessions show up here."
            />
          ) : (
            <ul className="m-0 list-none p-0">
              {tasks.map((t) => (
                <li
                  key={t.id}
                  className="border-line-2 flex items-center gap-3 border-b py-3 last:border-0"
                >
                  <IcoTile
                    name={
                      t.tone === 'danger'
                        ? 'i-warning-circle'
                        : t.tone === 'warning'
                          ? 'i-clock'
                          : 'i-info'
                    }
                    size="sm"
                    tone={
                      t.tone === 'danger' ? 'danger' : t.tone === 'warning' ? 'warning' : 'purple'
                    }
                  />
                  <Link
                    href={t.href}
                    className="min-w-0 flex-1"
                    onClick={() => {
                      act.markRead([t.id]);
                      setBell(false);
                    }}
                  >
                    <b className="text-14 block leading-5 font-medium">{t.title}</b>
                    <span className="text-12 text-ink-3 block truncate leading-[18px]">
                      {t.detail} · {relative(t.at)}
                    </span>
                  </Link>
                  {!s.read.includes(t.id) && (
                    <i className="bg-g-600 size-2 flex-none rounded-full" aria-label="Unread" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </SheetContent>
      </Sheet>
      <Confirm
        open={reset}
        onOpenChange={setReset}
        title="Reset the demo data?"
        intro="Every change made in this browser is replaced by the original records. You stay signed in."
        confirmLabel="Reset data"
        onConfirm={() => {
          act.reset();
          return { ok: true, message: 'Demo data reset' };
        }}
      />
    </div>
  );
}

function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const s = useStore();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    const clients = s.clients
      .filter((c) => !t || `${c.name} ${c.email} ${c.id} ${stageOf(c)}`.toLowerCase().includes(t))
      .map((c) => ({
        group: 'Clients',
        title: c.name,
        detail: `${stageOf(c)} · ${c.email}`,
        href: `/clients/${c.id}`,
      }));
    const pages = t
      ? []
      : ALL.map((i) => ({ group: 'Go to', title: i.label, detail: i.group, href: i.href }));
    return [...clients, ...pages].slice(0, 30);
  }, [q, s.clients]);
  const go = (href: string) => {
    onOpenChange(false);
    setQ('');
    router.push(href);
  };
  let last = '';
  return (
    <Dialog open={open} onOpenChange={(o) => (onOpenChange(o), setQ(''), setActive(0))}>
      <DialogContent
        width={640}
        className="top-[12vh] max-h-[70svh] translate-y-0"
        onOpenAutoFocus={(e) => (e.preventDefault(), ref.current?.focus())}
      >
        <div className="border-line-2 relative flex items-center border-b">
          <Ico
            name="i-magnifying-glass"
            className="text-16 text-ink-3 pointer-events-none absolute left-3"
          />
          <input
            ref={ref}
            className="text-16 placeholder:text-ink-3 h-12 w-full bg-transparent pr-16 pl-9 outline-0"
            placeholder="Search clients and pages…"
            value={q}
            role="combobox"
            aria-expanded="true"
            aria-controls="acp-search-list"
            onChange={(e) => (setQ(e.target.value), setActive(0))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown')
                (e.preventDefault(), setActive((a) => Math.min(hits.length - 1, a + 1)));
              if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(0, a - 1)));
              if (e.key === 'Enter' && hits[active]) go(hits[active].href);
            }}
          />
          <span className="absolute right-3">
            <Kbd>Esc</Kbd>
          </span>
        </div>
        <div id="acp-search-list" role="listbox" className="scroll-thin flex-1 overflow-y-auto p-2">
          {hits.length === 0 ? (
            <Empty
              icon="i-magnifying-glass"
              title={`No results for “${q.trim()}”`}
              body="Try a client name or email."
            />
          ) : (
            hits.map((h, i) => {
              const head = h.group !== last ? h.group : null;
              last = h.group;
              return (
                <div key={`${h.group}-${h.href}`}>
                  {head && <p className="text-12 text-ink-3 px-3 pt-2 pb-1">{head}</p>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(h.href)}
                    className={cn(
                      'rounded-8 flex h-11 w-full items-center gap-3 px-3 text-left',
                      i === active && 'bg-g-50',
                    )}
                  >
                    <span className="text-14 truncate font-medium">{h.title}</span>
                    <span className="text-12 text-ink-3 truncate">{h.detail}</span>
                    {i === active && <Ico name="i-arrow-right" className="text-ink-3 ml-auto" />}
                  </button>
                </div>
              );
            })
          )}
        </div>
        <div className="border-line-2 bg-n-25 text-12 text-ink-3 flex gap-4 border-t px-4 py-3">
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move
          </span>
          <span>
            <Kbd>↵</Kbd> to open
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
