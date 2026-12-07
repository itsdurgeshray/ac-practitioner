'use client';

/* Admin DataTable on shadcn Table: tools beside the page title, view pills on the table,
   sortable headers, row links, row menus and a pagination footer. */

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Empty, Ico, useToolsSlot } from '@/components/app/kit';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { IconName } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sort?: (row: T) => string | number;
  align?: 'right';
  hideBelow?: 'md' | 'lg' | 'xl';
};
export type RowAction =
  | {
      label: string;
      icon?: IconName;
      onSelect?: () => void;
      href?: string;
      danger?: boolean;
      disabled?: boolean;
    }
  | 'divider';

const HIDE = { md: 'max-md:hidden', lg: 'max-lg:hidden', xl: 'max-xl:hidden' };

export function DataTable<T>({
  rows,
  columns,
  rowId,
  rowHref,
  rowMenu,
  searchText,
  searchPlaceholder = 'Search',
  views,
  facets = [],
  empty,
  defaultSort,
  pageSize = 10,
}: {
  rows: T[];
  columns: Column<T>[];
  rowId: (r: T) => string;
  rowHref?: (r: T) => string;
  rowMenu?: (r: T) => RowAction[];
  searchText?: (r: T) => string;
  searchPlaceholder?: string;
  views?: { value: string; label: string; test?: (r: T) => boolean }[];
  facets?: { key: string; label: string; get: (r: T) => string }[];
  empty: { icon: IconName; title: string; body?: string };
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  pageSize?: number;
}) {
  const router = useRouter();
  const slot = useToolsSlot();
  const [q, setQ] = useState('');
  const [view, setView] = useState(views?.[0]?.value ?? '');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const [per, setPer] = useState(pageSize);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const options = useMemo(
    () =>
      Object.fromEntries(
        facets.map((f) => [
          f.key,
          Array.from(new Set(rows.map(f.get)))
            .filter(Boolean)
            .sort(),
        ]),
      ),
    [facets, rows],
  );
  const test = views?.find((v) => v.value === view)?.test;
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let out = rows.filter(
      (r) => (!test || test(r)) && (!t || !searchText || searchText(r).toLowerCase().includes(t)),
    );
    for (const f of facets)
      if (filters[f.key]) out = out.filter((r) => f.get(r) === filters[f.key]);
    const col = sort && columns.find((c) => c.key === sort.key);
    if (sort && col?.sort) {
      out = [...out].sort((a, b) => {
        const x = col.sort!(a);
        const y = col.sort!(b);
        const c =
          typeof x === 'number' && typeof y === 'number'
            ? x - y
            : String(x).localeCompare(String(y));
        return sort.dir === 'asc' ? c : -c;
      });
    }
    return out;
  }, [rows, q, test, searchText, facets, filters, sort, columns]);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const current = Math.min(page, pages);
  const visible = list.slice((current - 1) * per, current * per);
  const active = Object.entries(filters).filter(([, v]) => v);
  const filtered = !!q.trim() || active.length > 0 || (views && view !== views[0]?.value);

  const tools = (
    <>
      {searchText && (
        <div className="relative flex w-[260px] max-w-full items-center">
          <Ico
            name="i-magnifying-glass"
            className="text-16 text-ink-3 pointer-events-none absolute left-3"
          />
          <Input
            ref={searchRef}
            type="search"
            size="sm"
            className="h-9 pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={q}
            onChange={(e) => (setQ(e.target.value), setPage(1))}
          />
          {!q && (
            <span className="rounded-6 border-line bg-n-50 text-12 text-ink-3 absolute right-2 inline-grid h-6 min-w-6 place-items-center border px-1.5 max-md:hidden">
              /
            </span>
          )}
        </div>
      )}
      {facets.length > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <Button size="tool" className="font-normal">
              <Ico name="i-funnel" />
              Filters
              {active.length > 0 && (
                <span className="bg-g-700 text-12 inline-grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-medium text-white">
                  {active.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="flex flex-col gap-3">
              {facets.map((f) => (
                <div key={f.key} className="flex flex-col gap-1">
                  <label htmlFor={`f-${f.key}`} className="text-12 text-ink-2">
                    {f.label}
                  </label>
                  <NativeSelect
                    id={`f-${f.key}`}
                    size="sm"
                    value={filters[f.key] ?? ''}
                    onChange={(e) => (
                      setFilters((x) => ({ ...x, [f.key]: e.target.value })),
                      setPage(1)
                    )}
                  >
                    <option value="">Any</option>
                    {options[f.key].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </NativeSelect>
                </div>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="self-start"
                disabled={!active.length}
                onClick={() => setFilters({})}
              >
                Clear
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </>
  );

  return (
    <div className="rounded-16 border-line-2 bg-surface overflow-hidden border">
      {slot && createPortal(tools, slot)}
      {(!slot || views) && (
        <div className="border-line-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3.5">
          {!slot && tools}
          {views && (
            <Tabs value={view} onValueChange={(v) => (setView(v), setPage(1))}>
              <TabsList pills aria-label="Views">
                {views.map((v) => (
                  <TabsTrigger
                    key={v.value}
                    value={v.value}
                    count={v.test ? rows.filter(v.test).length : rows.length}
                  >
                    {v.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>
      )}
      {active.length > 0 && (
        <div className="border-line-2 flex flex-wrap items-center gap-2 border-b px-4 py-2">
          {active.map(([k, v]) => (
            <span
              key={k}
              className="border-line bg-surface text-14 text-ink-2 inline-flex h-8 items-center gap-2 rounded-full border px-3 font-medium"
            >
              {facets.find((f) => f.key === k)?.label}: {v}
              <button
                type="button"
                className="text-ink-3 hover:bg-n-50 hover:text-ink -mr-1.5 grid size-5 place-items-center rounded-full"
                aria-label={`Remove filter ${v}`}
                onClick={() => setFilters((x) => ({ ...x, [k]: '' }))}
              >
                <Ico name="i-x" className="text-12" />
              </button>
            </span>
          ))}
        </div>
      )}
      {list.length === 0 ? (
        filtered ? (
          <Empty
            icon="i-magnifying-glass"
            title="No matches"
            body={
              q
                ? `Nothing matches “${q.trim()}” with these filters.`
                : 'Nothing matches these filters.'
            }
            action={
              <Button
                size="sm"
                onClick={() => (setQ(''), setFilters({}), setView(views?.[0]?.value ?? ''))}
              >
                Clear search and filters
              </Button>
            }
          />
        ) : (
          <Empty {...empty} />
        )
      ) : (
        <Table>
          <TableHeader>
            <tr>
              {columns.map((c) => (
                <TableHead
                  key={c.key}
                  className={cn(
                    c.align === 'right' && 'text-right',
                    c.hideBelow && HIDE[c.hideBelow],
                  )}
                >
                  {c.sort ? (
                    <button
                      type="button"
                      aria-sort={
                        sort?.key === c.key
                          ? sort.dir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : undefined
                      }
                      className={cn(
                        'inline-flex items-center gap-1 font-medium',
                        sort?.key === c.key && 'text-ink',
                      )}
                      onClick={() =>
                        setSort((s) =>
                          s?.key !== c.key
                            ? { key: c.key, dir: 'asc' }
                            : s.dir === 'asc'
                              ? { key: c.key, dir: 'desc' }
                              : undefined,
                        )
                      }
                    >
                      {c.header}
                      <Ico
                        name={
                          sort?.key === c.key
                            ? sort.dir === 'asc'
                              ? 'i-caret-up'
                              : 'i-caret-down'
                            : 'i-caret-up-down'
                        }
                        className={cn('text-12', sort?.key !== c.key && 'opacity-50')}
                      />
                    </button>
                  ) : (
                    c.header
                  )}
                </TableHead>
              ))}
              {rowMenu && (
                <TableHead className="w-px">
                  <span className="sr-only">Actions</span>
                </TableHead>
              )}
            </tr>
          </TableHeader>
          <TableBody>
            {visible.map((r) => {
              const href = rowHref?.(r);
              return (
                <TableRow
                  key={rowId(r)}
                  tabIndex={href ? 0 : undefined}
                  className={cn(
                    href &&
                      'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus)]',
                  )}
                  onClick={(e) => {
                    if (!href || (e.target as HTMLElement).closest('a,button,input,label,select'))
                      return;
                    router.push(href);
                  }}
                  onKeyDown={(e) =>
                    href && e.key === 'Enter' && e.target === e.currentTarget && router.push(href)
                  }
                >
                  {columns.map((c) => (
                    <TableCell
                      key={c.key}
                      className={cn(
                        c.align === 'right' && 'num text-right',
                        c.hideBelow && HIDE[c.hideBelow],
                      )}
                    >
                      {c.cell(r)}
                    </TableCell>
                  ))}
                  {rowMenu && (
                    <TableCell className="w-px">
                      <RowMenu items={rowMenu(r)} label={`Actions for ${rowId(r)}`} />
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {list.length > 0 && (
        <div className="border-line-2 text-12 text-ink-3 flex flex-wrap items-center justify-between gap-3 border-t py-3 pr-5 pl-6">
          <span className="num flex items-center gap-4">
            <span>
              {(current - 1) * per + 1}–{Math.min(current * per, list.length)} of {list.length}
              {list.length !== rows.length && ` · filtered from ${rows.length}`}
            </span>
            <label className="flex items-center gap-2 max-sm:hidden">
              Rows per page
              <NativeSelect
                className="rounded-8 text-12 h-7 w-auto pr-7 pl-2"
                style={{ backgroundPosition: 'right 8px center' }}
                value={per}
                onChange={(e) => (setPer(Number(e.target.value)), setPage(1))}
              >
                {[10, 15, 25, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </NativeSelect>
            </label>
          </span>
          <span className="flex items-center gap-3">
            <span className="num max-sm:hidden">
              Page {current} of {pages}
            </span>
            <Pager page={current} pages={pages} onPage={setPage} />
          </span>
        </div>
      )}
    </div>
  );
}

export function RowMenu({ items, label }: { items: RowAction[]; label: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          onClick={(e) => e.stopPropagation()}
        >
          <Ico name="i-dots-three" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
        {items.map((it, i) =>
          it === 'divider' ? (
            <DropdownMenuSeparator key={i} />
          ) : (
            <DropdownMenuItem
              key={i}
              danger={it.danger}
              disabled={it.disabled}
              onSelect={() => (it.href ? location.assign(it.href) : it.onSelect?.())}
            >
              {it.icon && <Ico name={it.icon} />}
              {it.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Pager({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  const btn =
    'inline-grid h-8 min-w-8 place-items-center rounded-8 px-2 text-14 text-ink-2 transition-colors hover:bg-n-50 hover:text-ink disabled:cursor-default disabled:bg-transparent disabled:opacity-40';
  return (
    <nav className="flex items-center gap-1" aria-label="Pages">
      <button
        type="button"
        className={btn}
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        <Ico name="i-caret-left" className="text-16" />
      </button>
      {nums.map((n, i) =>
        n === '…' ? (
          <span key={`g${i}`} className="text-ink-3 w-6 text-center">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            aria-current={n === page ? 'page' : undefined}
            className={cn(btn, n === page && 'bg-g-900 hover:bg-g-900 text-white hover:text-white')}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        className={btn}
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        <Ico name="i-caret-right" className="text-16" />
      </button>
    </nav>
  );
}
