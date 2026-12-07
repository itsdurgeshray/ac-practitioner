'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DataTable } from '@/components/app/data-table';
import {
  Alert,
  done,
  Empty,
  IcoTile,
  Kpi,
  PageHeader,
  Person,
  relative,
  Status,
  TextLink,
} from '@/components/app/kit';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Segmented } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { date, dateTime, zar } from '@/lib/format';
import { act, latestVersion, me as meOf, stageOf, STAGES, tasksFor, useStore } from '@/lib/store';
import type { Client } from '@/lib/types';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
const firstName = (n: string) => (n.startsWith('Dr') ? n : n.split(' ')[0]);

/* ---------- Today ---------- */

export function Today() {
  const s = useStore();
  const me = meOf(s)!;
  const tasks = tasksFor(s, me);
  const [now] = useState(() => Date.now());
  const due = tasks.filter((t) => new Date(t.at).getTime() <= now + 86_400_000);
  const myClients = s.clients.filter((c) =>
    me.role === 'Lifestyle' ? c.sessions.some((x) => x.by === me.name) : true,
  );
  const upcoming = s.clients
    .flatMap((c) => [
      ...c.sessions
        .filter((x) => x.status === 'Booked' && x.by === me.name)
        .map((x) => ({ c, at: x.at, label: `${x.kind} session` })),
      ...(c.reviewCall.status === 'Booked' && me.role !== 'Lifestyle'
        ? [{ c, at: c.reviewCall.at!, label: 'Review call, both practitioners' }]
        : []),
      ...(c.discovery.at && !c.discovery.outcome && me.role === 'Coach'
        ? [{ c, at: c.discovery.at, label: 'Discovery call' }]
        : []),
    ])
    .filter((x) => new Date(x.at).getTime() > now - 3_600_000)
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(0, 6);
  const kpis =
    me.role === 'Doctor'
      ? [
          {
            label: 'Plans to review',
            value: s.clients.filter((c) => c.plan.status === 'With the doctor').length,
            href: '/reviews',
          },
          {
            label: 'Open concerns',
            value: s.clients.flatMap((c) => c.concerns).filter((k) => k.status === 'Open').length,
            href: '/concerns',
          },
          {
            label: 'Review calls booked',
            value: s.clients.filter((c) => c.reviewCall.status === 'Booked').length,
            href: '/calls',
          },
          {
            label: 'Clients in coaching',
            value: s.clients.filter((c) => stageOf(c) === 'Coaching').length,
            href: '/clients',
          },
        ]
      : me.role === 'Coach'
        ? [
            {
              label: 'Active clients',
              value: s.clients.filter((c) => c.discovery.outcome === 'Proceed').length,
              href: '/clients',
            },
            {
              label: 'New intakes',
              value: s.clients.filter((c) => ['New intake', 'Discovery call'].includes(stageOf(c)))
                .length,
              href: '/clients',
            },
            {
              label: 'Plans to write',
              value: s.clients.filter((c) => stageOf(c) === 'Findings and plan').length,
              href: '/clients',
            },
            {
              label: 'With the doctor',
              value: s.clients.filter((c) => c.plan.status === 'With the doctor').length,
              href: '/reviews',
            },
          ]
        : [
            { label: 'My clients', value: myClients.length, href: '/clients' },
            {
              label: 'Sessions this week',
              value: s.clients
                .flatMap((c) => c.sessions)
                .filter((x) => x.by === me.name && x.status === 'Booked').length,
              href: '/calendar',
            },
            {
              label: 'Sessions done',
              value: s.clients
                .flatMap((c) => c.sessions)
                .filter((x) => x.by === me.name && x.status === 'Done').length,
            },
            {
              label: 'Concerns raised',
              value: s.clients.flatMap((c) => c.concerns).filter((k) => k.raisedBy === me.name)
                .length,
              href: '/concerns',
            },
          ];
  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName(me.name)}`}
        intro="What needs you today, across every client."
      />
      <div className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {kpis.map((k) => (
          <Kpi key={k.label} label={k.label} value={k.value} href={k.href} />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>To do</CardTitle>
            <CardDescription>
              {due.length ? `${due.length} due now or within a day` : 'Nothing due right now'}
            </CardDescription>
          </CardHeader>
          {tasks.length === 0 ? (
            <Empty
              icon="i-check-circle"
              title="You are all caught up"
              body="New intakes, results, plans to review and sessions appear here."
            />
          ) : (
            <ul className="m-0 list-none px-6 py-2">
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
                          : t.tone === 'success'
                            ? 'i-check-circle'
                            : 'i-calendar-blank'
                    }
                    size="sm"
                    tone={
                      t.tone === 'danger'
                        ? 'danger'
                        : t.tone === 'warning'
                          ? 'warning'
                          : t.tone === 'info'
                            ? 'purple'
                            : 'green'
                    }
                  />
                  <Link href={t.href} className="min-w-0 flex-1">
                    <b className="text-14 block truncate leading-5 font-medium">{t.title}</b>
                    <span className="text-12 text-ink-3 block truncate leading-[18px]">
                      {t.detail}
                    </span>
                  </Link>
                  <span className="text-12 text-ink-3 flex-none">{relative(t.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Coming up</CardTitle>
            <TextLink href="/calendar" className="text-14">
              Calendar
            </TextLink>
          </CardHeader>
          {upcoming.length === 0 ? (
            <CardContent>
              <p className="text-14 text-ink-3">Nothing booked.</p>
            </CardContent>
          ) : (
            <ul className="m-0 list-none px-6 py-2">
              {upcoming.map((u, i) => (
                <li
                  key={i}
                  className="border-line-2 flex items-center gap-3 border-b py-3 last:border-0"
                >
                  <span className="grid w-12 flex-none text-center">
                    <span className="text-12 text-ink-3 leading-[18px]">
                      {new Date(u.at).toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                    <span className="num text-14 leading-5 font-medium">
                      {new Date(u.at).toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </span>
                  <Link href={`/clients/${u.c.id}`} className="min-w-0 flex-1">
                    <b className="text-14 block truncate leading-5 font-medium">{u.c.name}</b>
                    <span className="text-12 text-ink-3 block truncate leading-[18px]">
                      {u.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card className="mt-4">
        <CardHeader>
          <div>
            <CardTitle>Pipeline</CardTitle>
            <CardDescription>Where every client is in the practitioner workflow</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-8 gap-2 max-xl:grid-cols-4 max-sm:grid-cols-2">
          {STAGES.map((st) => {
            const n = s.clients.filter((c) => stageOf(c) === st).length;
            return (
              <Link
                key={st}
                href={`/clients?stage=${encodeURIComponent(st)}`}
                className={cn(
                  'rounded-12 border-line-2 hover:border-line hover:bg-n-25 flex flex-col gap-1 border p-3 transition-colors',
                  n === 0 && 'opacity-60',
                )}
              >
                <span className="num text-20 font-medium">{n}</span>
                <span className="text-12 text-ink-2">{st}</span>
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </>
  );
}

/* ---------- Clients ---------- */

export function Clients({ stage }: { stage?: string }) {
  const s = useStore();
  const me = meOf(s)!;
  const nextFor = (c: Client) => tasksFor(s, me).find((t) => t.clientId === c.id);
  const views = [
    { value: 'all', label: 'All' },
    { value: 'mine', label: 'Needs me', test: (c: Client) => !!nextFor(c) },
    {
      value: 'early',
      label: 'Intake and tests',
      test: (c: Client) =>
        ['New intake', 'Discovery call', 'Tests', 'Awaiting results'].includes(stageOf(c)),
    },
    {
      value: 'plan',
      label: 'Plan and review',
      test: (c: Client) =>
        ['Findings and plan', 'Medical review', 'Review call'].includes(stageOf(c)),
    },
    { value: 'coaching', label: 'Coaching', test: (c: Client) => stageOf(c) === 'Coaching' },
  ];
  return (
    <>
      <PageHeader
        title="Clients"
        intro="Every client and where they are, from the first intake to the coaching track."
      />
      {stage && (
        <Alert
          tone="info"
          title={`Showing the ${stage} stage from the pipeline`}
          className="mb-4"
          action={<TextLink href="/clients">Show all clients</TextLink>}
        />
      )}
      <DataTable
        rows={stage ? s.clients.filter((c) => stageOf(c) === stage) : s.clients}
        rowId={(c) => c.id}
        rowHref={(c) => `/clients/${c.id}`}
        searchText={(c) => `${c.name} ${c.email} ${c.goal} ${stageOf(c)}`}
        searchPlaceholder="Search name, email or goal"
        views={views}
        facets={[
          { key: 'stage', label: 'Stage', get: stageOf },
          {
            key: 'term',
            label: 'Term',
            get: (c) => (c.discovery.termMonths ? `${c.discovery.termMonths} months` : 'Not set'),
          },
        ]}
        defaultSort={{ key: 'intake', dir: 'desc' }}
        empty={{
          icon: 'i-users',
          title: 'No clients yet',
          body: 'New intakes land here from the CRM.',
        }}
        columns={[
          {
            key: 'name',
            header: 'Client',
            cell: (c) => <Person name={c.name} sub={c.email} />,
            sort: (c) => c.name,
          },
          {
            key: 'goal',
            header: 'Goal',
            cell: (c) => <span className="text-ink-2 block max-w-[260px] truncate">{c.goal}</span>,
            hideBelow: 'xl',
          },
          {
            key: 'stage',
            header: 'Stage',
            cell: (c) => <Status value={stageOf(c)} />,
            sort: (c) => STAGES.indexOf(stageOf(c)),
          },
          {
            key: 'next',
            header: 'Next for you',
            cell: (c) => (
              <span className="block max-w-[240px] truncate">
                {nextFor(c)
                  ?.title.replace(` ${c.name}`, '')
                  .replace(/ for$| with$/, '') ?? <span className="text-ink-3">—</span>}
              </span>
            ),
            hideBelow: 'md',
          },
          {
            key: 'term',
            header: 'Term',
            cell: (c) =>
              c.discovery.termMonths ? (
                `${c.discovery.termMonths} months`
              ) : (
                <span className="text-ink-3">—</span>
              ),
            sort: (c) => c.discovery.termMonths ?? 0,
            hideBelow: 'lg',
          },
          {
            key: 'intake',
            header: 'Intake',
            cell: (c) => date(c.intakeAt),
            sort: (c) => c.intakeAt,
            hideBelow: 'lg',
          },
        ]}
      />
    </>
  );
}

/* ---------- Medical reviews ---------- */

export function Reviews() {
  const s = useStore();
  const me = meOf(s)!;
  const [tab, setTab] = useState<'waiting' | 'returned' | 'approved'>('waiting');
  const lists = {
    waiting: s.clients.filter(
      (c) => c.plan.status === 'With the doctor' || c.tests.status === 'Awaiting the doctor',
    ),
    returned: s.clients.filter((c) => c.plan.status === 'Returned'),
    approved: s.clients.filter((c) => c.plan.status === 'Approved'),
  };
  const list = lists[tab];
  return (
    <>
      <PageHeader
        title="Medical reviews"
        intro={
          me.role === 'Doctor'
            ? 'Plans and tests waiting for you. Accept, ask for amendments, or reject with a reason.'
            : 'Where your plans are with the doctor.'
        }
      />
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="waiting" count={lists.waiting.length}>
            Waiting for the doctor
          </TabsTrigger>
          <TabsTrigger value="returned" count={lists.returned.length}>
            Returned to the coach
          </TabsTrigger>
          <TabsTrigger value="approved" count={lists.approved.length}>
            Approved
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="mt-6 flex flex-col gap-4">
        {list.length === 0 ? (
          <Card>
            <Empty
              icon="i-stethoscope"
              title="Nothing here"
              body={
                tab === 'waiting'
                  ? 'When the coach submits a plan it lands here for review.'
                  : 'Nothing in this list right now.'
              }
            />
          </Card>
        ) : (
          list.map((c) => {
            const v = latestVersion(c);
            const isTests =
              c.tests.status === 'Awaiting the doctor' && c.plan.status !== 'With the doctor';
            return (
              <Card key={c.id}>
                <CardHeader>
                  <div className="flex min-w-0 items-center gap-3">
                    <IcoTile
                      name={isTests ? 'i-test-tube' : 'i-file-text'}
                      tone={
                        tab === 'returned' ? 'danger' : tab === 'approved' ? 'green' : 'warning'
                      }
                    />
                    <div className="min-w-0">
                      <CardTitle>
                        {isTests ? `Tests for ${c.name}` : `Plan v${v?.n} for ${c.name}`}
                      </CardTitle>
                      <CardDescription>
                        {isTests
                          ? `${c.tests.ids.length} tests picked by the coach`
                          : `Submitted ${relative(v!.submittedAt)}${v?.decidedAt ? ` · decided ${relative(v.decidedAt)}` : ''}`}
                      </CardDescription>
                    </div>
                  </div>
                  <Status
                    value={isTests ? 'Awaiting the doctor' : (v?.decision ?? 'With the doctor')}
                  />
                </CardHeader>
                <CardContent className="flex flex-col gap-3 pt-4">
                  {!isTests && <p className="text-14 text-ink-2 line-clamp-2">{v?.overview}</p>}
                  {v?.reason && tab === 'returned' && (
                    <Alert tone="danger" title="The doctor">
                      {v.reason}
                    </Alert>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isTests &&
                      v?.lines.map((l) => (
                        <Badge key={l.id} tone="outline">
                          {s.inventory.find((i) => i.id === l.itemId)?.name}
                        </Badge>
                      ))}
                    <span className="flex-1" />
                    <Button
                      size="tool"
                      variant={tab === 'waiting' && me.role === 'Doctor' ? 'primary' : 'secondary'}
                      asChild
                    >
                      <Link
                        href={`/clients/${c.id}?tab=${isTests ? 'tests' : tab === 'returned' ? 'plan' : 'review'}`}
                      >
                        {tab === 'waiting' && me.role === 'Doctor' ? 'Review now' : 'Open'}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </>
  );
}

/* ---------- Review calls ---------- */

export function Calls() {
  const s = useStore();
  const rows = s.clients.filter((c) => c.reviewCall.status !== 'Locked');
  return (
    <>
      <PageHeader
        title="Review calls"
        intro="After both practitioners approve the plan: one collective booking, the doctor’s scripted half hour, the coach’s insight, then consent."
      />
      <DataTable
        rows={rows}
        rowId={(c) => c.id}
        rowHref={(c) => `/clients/${c.id}?tab=call`}
        searchText={(c) => c.name}
        searchPlaceholder="Search client"
        views={[
          { value: 'book', label: 'To book', test: (c) => c.reviewCall.status === 'To book' },
          { value: 'booked', label: 'Booked', test: (c) => c.reviewCall.status === 'Booked' },
          { value: 'done', label: 'Done', test: (c) => c.reviewCall.status === 'Done' },
          { value: 'all', label: 'All' },
        ]}
        empty={{
          icon: 'i-video-camera',
          title: 'No review calls',
          body: 'A review call unlocks when the doctor accepts a plan.',
        }}
        columns={[
          {
            key: 'name',
            header: 'Client',
            cell: (c) => <Person name={c.name} sub={c.email} />,
            sort: (c) => c.name,
          },
          {
            key: 'when',
            header: 'When',
            cell: (c) =>
              c.reviewCall.at ? (
                dateTime(c.reviewCall.at)
              ) : (
                <span className="text-ink-3">Not booked</span>
              ),
            sort: (c) => c.reviewCall.at ?? '',
          },
          {
            key: 'len',
            header: 'Length',
            cell: (c) => `${c.reviewCall.minutes ?? s.settings.callMinutes} minutes`,
            hideBelow: 'md',
          },
          {
            key: 'script',
            header: 'Script',
            cell: (c) => (
              <Status
                value={c.reviewCall.scriptDone ? 'Ready' : 'Not ready'}
                tone={c.reviewCall.scriptDone ? 'success' : 'neutral'}
              />
            ),
            hideBelow: 'lg',
          },
          {
            key: 'status',
            header: 'Status',
            cell: (c) => <Status value={c.reviewCall.status} />,
            sort: (c) => c.reviewCall.status,
          },
        ]}
      />
    </>
  );
}

/* ---------- Medical concerns ---------- */

export function Concerns() {
  const s = useStore();
  const me = meOf(s)!;
  const rows = s.clients.flatMap((c) => c.concerns.map((k) => ({ ...k, client: c })));
  return (
    <>
      <PageHeader
        title="Medical concerns"
        intro={
          me.role === 'Doctor'
            ? 'Concerns raised by the coaching team. Urgent ones first.'
            : 'Concerns you and the team sent to the doctor.'
        }
      />
      <DataTable
        rows={rows}
        rowId={(k) => k.id}
        rowHref={(k) => `/clients/${k.client.id}?tab=coaching`}
        searchText={(k) => `${k.client.name} ${k.text} ${k.raisedBy}`}
        searchPlaceholder="Search client or concern"
        views={[
          { value: 'open', label: 'Open', test: (k) => k.status === 'Open' },
          { value: 'answered', label: 'Answered', test: (k) => k.status === 'Answered' },
          { value: 'all', label: 'All' },
        ]}
        defaultSort={{ key: 'urg', dir: 'desc' }}
        empty={{ icon: 'i-stethoscope', title: 'No concerns raised' }}
        columns={[
          {
            key: 'name',
            header: 'Client',
            cell: (k) => <Person name={k.client.name} sub={k.raisedBy} />,
            sort: (k) => k.client.name,
          },
          {
            key: 'text',
            header: 'Concern',
            cell: (k) => <span className="block max-w-[420px] truncate">{k.text}</span>,
          },
          {
            key: 'urg',
            header: 'Urgency',
            cell: (k) => <Status value={k.urgency} />,
            sort: (k) => ['Routine', 'Soon', 'Urgent'].indexOf(k.urgency),
          },
          {
            key: 'at',
            header: 'Raised',
            cell: (k) => relative(k.at),
            sort: (k) => k.at,
            hideBelow: 'md',
          },
          {
            key: 'status',
            header: 'Status',
            cell: (k) => <Status value={k.status} />,
            sort: (k) => k.status,
          },
        ]}
      />
    </>
  );
}

/* ---------- Calendar ---------- */

export function Calendar() {
  const s = useStore();
  const me = meOf(s)!;
  const [who, setWho] = useState<'Mine' | 'Everyone'>('Mine');
  const items = s.clients
    .flatMap((c) => [
      ...c.sessions
        .filter((x) => x.status === 'Booked')
        .map((x) => ({ c, at: x.at, by: x.by, label: `${x.kind} session`, tab: 'coaching' })),
      ...(c.reviewCall.status === 'Booked'
        ? [
            {
              c,
              at: c.reviewCall.at!,
              by: 'Justin Maguire, Doctor',
              label: `Review call, ${c.reviewCall.minutes} minutes`,
              tab: 'call',
            },
          ]
        : []),
      ...(c.discovery.at && !c.discovery.outcome
        ? [{ c, at: c.discovery.at, by: 'Justin Maguire', label: 'Discovery call', tab: 'intake' }]
        : []),
    ])
    .filter((x) => who === 'Everyone' || x.by.includes(me.name))
    .sort((a, b) => a.at.localeCompare(b.at));
  const days = Array.from(new Set(items.map((x) => x.at.slice(0, 10))));
  return (
    <>
      <PageHeader
        title="Calendar"
        intro="Discovery calls, review calls and coaching sessions."
        actions={
          <Segmented
            label="Show"
            value={who}
            onChange={setWho}
            options={['Mine', 'Everyone'] as const}
          />
        }
      />
      {days.length === 0 ? (
        <Card>
          <Empty
            icon="i-calendar-blank"
            title="Nothing booked"
            body="Sessions and calls you book from a client appear here."
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {days.map((d) => (
            <Card key={d}>
              <CardHeader>
                <CardTitle>
                  {new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </CardTitle>
                <span className="text-12 text-ink-3">
                  {items.filter((x) => x.at.slice(0, 10) === d).length} booked
                </span>
              </CardHeader>
              <ul className="m-0 list-none px-6 py-2">
                {items
                  .filter((x) => x.at.slice(0, 10) === d)
                  .map((x, i) => (
                    <li
                      key={i}
                      className="border-line-2 flex items-center gap-4 border-b py-3 last:border-0"
                    >
                      <span className="num text-14 w-12 flex-none font-medium">
                        {new Date(x.at).toLocaleTimeString('en-GB', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <Link href={`/clients/${x.c.id}?tab=${x.tab}`} className="min-w-0 flex-1">
                        <b className="text-14 block truncate leading-5 font-medium">{x.c.name}</b>
                        <span className="text-12 text-ink-3 block truncate leading-[18px]">
                          {x.label} · {x.by}
                        </span>
                      </Link>
                      {new Date(x.at).getTime() < Date.now() && (
                        <Status value="Due" tone="warning" />
                      )}
                    </li>
                  ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- Tests and items (Zoho Inventory) ---------- */

export function Catalogue() {
  const s = useStore();
  const [tab, setTab] = useState<'tests' | 'items'>('tests');
  return (
    <>
      <PageHeader
        title="Tests and items"
        intro="The Zoho Inventory list the test picker and plan dropdowns use. Read only here; the admin team keeps it up to date."
      />
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="tests" count={s.tests.length}>
            Tests
          </TabsTrigger>
          <TabsTrigger value="items" count={s.inventory.length}>
            Items
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="mt-6">
        {tab === 'tests' ? (
          <DataTable
            rows={s.tests}
            rowId={(t) => t.id}
            searchText={(t) => `${t.name} ${t.lab}`}
            searchPlaceholder="Search tests"
            facets={[{ key: 'lab', label: 'Lab', get: (t) => t.lab }]}
            empty={{ icon: 'i-test-tube', title: 'No tests' }}
            columns={[
              {
                key: 'name',
                header: 'Test',
                cell: (t) => <span className="font-medium">{t.name}</span>,
                sort: (t) => t.name,
              },
              { key: 'lab', header: 'Lab', cell: (t) => t.lab, sort: (t) => t.lab },
              { key: 'ta', header: 'Turnaround', cell: (t) => t.turnaround, hideBelow: 'md' },
              {
                key: 'price',
                header: 'Price',
                cell: (t) => zar(t.price),
                sort: (t) => t.price,
                align: 'right',
              },
            ]}
          />
        ) : (
          <DataTable
            rows={s.inventory}
            rowId={(i) => i.id}
            searchText={(i) => `${i.name} ${i.kind}`}
            searchPlaceholder="Search items"
            views={[
              { value: 'all', label: 'All' },
              { value: 'sup', label: 'Supplements', test: (i) => i.kind === 'Supplement' },
              {
                value: 'rx',
                label: 'Prescribed by the doctor',
                test: (i) => i.kind !== 'Supplement',
              },
            ]}
            empty={{ icon: 'i-pill', title: 'No items' }}
            columns={[
              {
                key: 'name',
                header: 'Item',
                cell: (i) => <span className="font-medium">{i.name}</span>,
                sort: (i) => i.name,
              },
              {
                key: 'kind',
                header: 'Type',
                cell: (i) => (
                  <Badge tone={i.kind === 'Supplement' ? 'neutral' : 'info'}>{i.kind}</Badge>
                ),
                sort: (i) => i.kind,
              },
              { key: 'form', header: 'Form', cell: (i) => i.form, hideBelow: 'md' },
              {
                key: 'pack',
                header: 'Pack size',
                cell: (i) => `${i.packSize} ${i.unit}`,
                sort: (i) => i.packSize,
                align: 'right',
              },
              {
                key: 'price',
                header: 'Price',
                cell: (i) => zar(i.price),
                sort: (i) => i.price,
                align: 'right',
              },
            ]}
          />
        )}
      </div>
    </>
  );
}

/* ---------- Workflow settings ---------- */

export function Settings() {
  const s = useStore();
  const me = meOf(s)!;
  const canEdit = me.role !== 'Lifestyle';
  return (
    <>
      <PageHeader
        title="Workflow settings"
        intro="The open questions on the practitioner workflow board. Each one changes how the platform behaves."
      />
      <div className="flex max-w-[880px] flex-col gap-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Does the doctor approve tests?</CardTitle>
              <CardDescription>Open question from the tests step</CardDescription>
            </div>
            <Switch
              aria-label="The doctor approves tests"
              checked={s.settings.ngoieApprovesTests}
              disabled={!canEdit}
              onCheckedChange={(v) => done(act.setSettings({ ngoieApprovesTests: v }))}
            />
          </CardHeader>
          <CardContent>
            <p className="text-14 text-ink-2">
              {s.settings.ngoieApprovesTests
                ? 'On: The coach’s test selection goes to the doctor first. The quote is built when she approves.'
                : 'Off: the quote builds itself as soon as the coach sends it.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>How long is the review call?</CardTitle>
              <CardDescription>Open question from the review call step</CardDescription>
            </div>
            <Segmented
              label="Call length"
              value={String(s.settings.callMinutes) as '60' | '90'}
              onChange={(v) =>
                canEdit && done(act.setSettings({ callMinutes: Number(v) as 60 | 90 }))
              }
              options={[
                { value: '60', label: '60 min' },
                { value: '90', label: '90 min' },
              ]}
            />
          </CardHeader>
          <CardContent>
            <p className="text-14 text-ink-2">
              New review calls are booked for {s.settings.callMinutes} minutes. Calls already booked
              keep their length.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Who writes the call script?</CardTitle>
              <CardDescription>Open question from the review call step</CardDescription>
            </div>
            <Segmented
              label="Script author"
              value={s.settings.scriptBy}
              onChange={(v) => canEdit && done(act.setSettings({ scriptBy: v }))}
              options={['Doctor', 'Coach', 'Both'] as const}
            />
          </CardHeader>
          <CardContent>
            <p className="text-14 text-ink-2">
              The script owner marks it ready on each client’s review call before the call.
            </p>
          </CardContent>
        </Card>
        {!canEdit && <Alert tone="info" title="Only the coach and the doctor change these" />}
      </div>
    </>
  );
}
