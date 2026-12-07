'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  Alert,
  Confirm,
  Dl,
  done,
  Empty,
  Field,
  FormError,
  Ico,
  IcoTile,
  PageHeader,
  Quote,
  relative,
  Status,
  Steps,
  Timeline,
} from '@/components/app/kit';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox, CheckField } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { RadioCard, RadioGroup } from '@/components/ui/radio-group';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Segmented } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { date, dateTime, dayShort, zar } from '@/lib/format';
import {
  act,
  latestVersion,
  lineQuantity,
  me as meOf,
  quoteTotal,
  slots,
  stageOf,
  STAGES,
  useStore,
} from '@/lib/store';
import type { Client, Decision, PlanLine, Practitioner, Session, State } from '@/lib/types';

type Tab = 'intake' | 'tests' | 'plan' | 'review' | 'call' | 'coaching' | 'notes';

export function ClientWorkspace({ id }: { id: string }) {
  const s = useStore();
  const me = meOf(s)!;
  const c = s.clients.find((x) => x.id === id);
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  if (!c)
    return (
      <Card>
        <Empty
          icon="i-magnifying-glass"
          title={`Client ${id} was not found`}
          body="It may have been removed, or the link has a typo."
          action={
            <Button size="sm" asChild>
              <Link href="/clients">
                <Ico name="i-arrow-left" />
                Back to clients
              </Link>
            </Button>
          }
        />
      </Card>
    );
  const stage = stageOf(c);
  const tab = (params.get('tab') as Tab) || defaultTab(stage);
  const setTab = (t: string) => router.replace(`${path}?tab=${t}`, { scroll: false });
  const stepIndex = stage === 'Not proceeding' ? 1 : STAGES.indexOf(stage);
  const openConcerns = c.concerns.filter((k) => k.status === 'Open').length;

  return (
    <>
      <PageHeader
        back={{ href: '/clients', label: 'Clients' }}
        title={c.name}
        badge={<Status value={stage} />}
        meta={
          <>
            <span>{c.email}</span>
            <span className="num">{c.phone}</span>
            <span>
              {c.sex}, {c.age}
            </span>
            {c.discovery.termMonths && <span>{c.discovery.termMonths} month term</span>}
          </>
        }
        actions={<NextStep c={c} me={me} go={setTab} current={tab} />}
      />
      {stage === 'Not proceeding' && (
        <Alert tone="warning" title="Not proceeding, marked in the CRM" className="mb-4">
          {c.discovery.reason}
        </Alert>
      )}
      {openConcerns > 0 && (
        <Alert
          tone="danger"
          title={`${openConcerns} open medical concern${openConcerns > 1 ? 's' : ''} for the doctor`}
          className="mb-4"
          action={
            <button
              type="button"
              className="text-danger font-medium underline underline-offset-4"
              onClick={() => setTab('coaching')}
            >
              Open the coaching track
            </button>
          }
        />
      )}
      {stage !== 'Not proceeding' && (
        <Card className="mb-4">
          <CardHeader>
            <div>
              <CardTitle>Journey</CardTitle>
              <CardDescription>Intake {date(c.intakeAt)}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="scroll-thin overflow-x-auto">
            <Steps
              steps={[
                'Intake',
                'Discovery',
                'Tests',
                'Results',
                'Findings',
                'Review',
                'Call',
                'Coaching',
              ]}
              current={stepIndex}
            />
          </CardContent>
        </Card>
      )}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="intake">Intake and discovery</TabsTrigger>
          <TabsTrigger value="tests">Tests</TabsTrigger>
          <TabsTrigger value="plan">Findings and plan</TabsTrigger>
          <TabsTrigger value="review" count={c.plan.versions.length || undefined}>
            Medical review
          </TabsTrigger>
          <TabsTrigger value="call">Review call</TabsTrigger>
          <TabsTrigger value="coaching" count={openConcerns || undefined}>
            Coaching track
          </TabsTrigger>
          <TabsTrigger value="notes" count={c.notes.length || undefined}>
            Notes
          </TabsTrigger>
        </TabsList>
        <div className="mt-6">
          <TabsContent value="intake">
            <IntakeTab c={c} me={me} />
          </TabsContent>
          <TabsContent value="tests">
            <TestsTab c={c} me={me} s={s} />
          </TabsContent>
          <TabsContent value="plan">
            <PlanTab c={c} me={me} s={s} />
          </TabsContent>
          <TabsContent value="review">
            <ReviewTab c={c} me={me} s={s} />
          </TabsContent>
          <TabsContent value="call">
            <CallTab c={c} me={me} s={s} />
          </TabsContent>
          <TabsContent value="coaching">
            <CoachingTab c={c} me={me} />
          </TabsContent>
          <TabsContent value="notes">
            <NotesTab c={c} />
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}

function defaultTab(stage: string): Tab {
  return (
    (
      {
        'New intake': 'intake',
        'Discovery call': 'intake',
        Tests: 'tests',
        'Awaiting results': 'tests',
        'Findings and plan': 'plan',
        'Medical review': 'review',
        'Review call': 'call',
        Coaching: 'coaching',
      } as Record<string, Tab>
    )[stage] ?? 'intake'
  );
}

/** The one thing this practitioner should do next for this client */
function NextStep({
  c,
  me,
  go,
  current,
}: {
  c: Client;
  me: Practitioner;
  go: (t: Tab) => void;
  current: Tab;
}) {
  const stage = stageOf(c);
  const btn = (label: string, tab: Tab) =>
    tab === current ? null : (
      <Button variant="primary" size="tool" onClick={() => go(tab)}>
        {label}
      </Button>
    );
  if (me.role === 'Coach') {
    if (stage === 'New intake' || stage === 'Discovery call')
      return btn(
        stage === 'New intake' ? 'Prepare discovery call' : 'Record the outcome',
        'intake',
      );
    if (stage === 'Tests' && c.tests.status === 'Draft') return btn('Pick tests', 'tests');
    if (stage === 'Findings and plan')
      return btn(
        c.plan.status === 'Returned' ? 'Revise the plan' : 'Write findings and plan',
        'plan',
      );
    if (c.reviewCall.status === 'To book') return btn('Book the review call', 'call');
  }
  if (me.role === 'Doctor') {
    if (c.tests.status === 'Awaiting the doctor') return btn('Approve tests', 'tests');
    if (stage === 'Medical review') return btn('Review the plan', 'review');
    if (c.reviewCall.status === 'Booked') return btn('Open the review call', 'call');
  }
  if (stage === 'Coaching' || c.discovery.outcome === 'Proceed')
    return btn('Coaching track', 'coaching');
  return null;
}

function Side({ c, children }: { c: Client; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {children}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Questionnaire scores</CardTitle>
            <CardDescription>From the gamified intake, out of 10</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {c.scores.map((sc) => (
            <div key={sc.label}>
              <div className="text-12 mb-1.5 flex justify-between">
                <span className="font-medium">{sc.label}</span>
                <span className="num text-ink-3">{sc.value} / 10</span>
              </div>
              <div className="bg-n-100 h-1.5 overflow-hidden rounded-full">
                <i
                  className={cn(
                    'block h-full rounded-full',
                    sc.value <= 4 ? 'bg-warning' : 'bg-g-700',
                  )}
                  style={{ width: `${sc.value * 10}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Client</CardTitle>
        </CardHeader>
        <CardContent>
          <Dl
            rows={[
              ['Goal', c.goal],
              ['Email', c.email],
              ['Phone', c.phone],
              ['Intake', date(c.intakeAt)],
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}

const SPLIT = 'grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]';

/* ---------- Intake and discovery ---------- */

function IntakeTab({ c, me }: { c: Client; me: Practitioner }) {
  const [prep, setPrep] = useState(c.prepNotes);
  const [outcome, setOutcome] = useState<'Proceed' | 'Not proceeding'>('Proceed');
  const [term, setTerm] = useState<'6' | '12' | '18'>('12');
  const [reason, setReason] = useState('');
  const [at, setAt] = useState('');
  const [error, setError] = useState<string>();
  const isCoach = me.role === 'Coach';
  const decided = !!c.discovery.outcome;
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Intake answers</CardTitle>
            <CardDescription>
              New intake landed on the CRM record {relative(c.intakeAt)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="m-0 list-none p-0">
              {c.answers.map((a) => (
                <li
                  key={a.section}
                  className="border-line-2 border-b py-3 first:pt-0 last:border-0 last:pb-0"
                >
                  <p className="text-12 text-ink-3 leading-[18px]">
                    {a.section} · {a.question}
                  </p>
                  <p className="text-14">{a.answer}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preparation</CardTitle>
            <CardDescription>
              The coach prepares from the intake answers before the discovery call
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Textarea
              aria-label="Preparation notes"
              disabled={!isCoach || decided}
              placeholder="Patterns you see, questions to ask, tests you expect to pick…"
              value={prep}
              onChange={(e) => setPrep(e.target.value)}
            />
            {isCoach && !decided && (
              <Button
                size="sm"
                variant="primary"
                className="self-start"
                disabled={prep === c.prepNotes}
                onClick={() => done(act.savePrep(c.id, prep))}
              >
                Save preparation
              </Button>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Discovery call</CardTitle>
            {c.discovery.at && <CardDescription>{dateTime(c.discovery.at)}</CardDescription>}
          </CardHeader>
          {decided ? (
            <CardContent>
              <Dl
                rows={[
                  [
                    'Outcome',
                    <Status
                      key="o"
                      value={c.discovery.outcome === 'Proceed' ? 'Proceed' : 'Not proceeding'}
                    />,
                  ],
                  c.discovery.outcome === 'Proceed'
                    ? ['Named term', `${c.discovery.termMonths} months`]
                    : ['Reason, in the CRM', c.discovery.reason],
                ]}
              />
            </CardContent>
          ) : !c.discovery.at ? (
            <CardContent className="flex flex-wrap items-end gap-3">
              <Field label="Book the call" htmlFor="dc-at">
                <Input
                  id="dc-at"
                  type="datetime-local"
                  value={at}
                  onChange={(e) => setAt(e.target.value)}
                />
              </Field>
              <Button
                variant="primary"
                onClick={() => done(act.bookDiscovery(c.id, at))}
                disabled={!at}
              >
                Book discovery call
              </Button>
            </CardContent>
          ) : isCoach ? (
            <>
              <CardContent className="flex flex-col gap-4">
                <RadioGroup
                  value={outcome}
                  onValueChange={(v) => (setOutcome(v as typeof outcome), setError(undefined))}
                  className="grid grid-cols-2 gap-2 max-sm:grid-cols-1"
                >
                  <RadioCard
                    value="Proceed"
                    title="Proceed"
                    hint="Name the term for the programme"
                  />
                  <RadioCard
                    value="Not proceeding"
                    title="Not proceeding"
                    hint="Marked in the CRM with a reason"
                  />
                </RadioGroup>
                {outcome === 'Proceed' ? (
                  <Field label="Named term">
                    <Segmented
                      label="Named term"
                      value={term}
                      onChange={setTerm}
                      options={[
                        { value: '6', label: '6 months' },
                        { value: '12', label: '12 months' },
                        { value: '18', label: '18 months' },
                      ]}
                    />
                  </Field>
                ) : (
                  <Field label="Reason" htmlFor="dc-r">
                    <Textarea
                      id="dc-r"
                      className="min-h-[72px]"
                      value={reason}
                      onChange={(e) => (setReason(e.target.value), setError(undefined))}
                    />
                  </Field>
                )}
                <FormError error={error} />
              </CardContent>
              <CardFooter>
                <Button
                  variant="primary"
                  onClick={() => {
                    const res = act.recordDiscovery(
                      c.id,
                      outcome,
                      outcome === 'Proceed' ? (Number(term) as 6 | 12 | 18) : undefined,
                      reason,
                    );
                    if (!done(res)) setError(res.ok ? undefined : res.error);
                  }}
                >
                  Record outcome
                </Button>
              </CardFooter>
            </>
          ) : (
            <CardContent>
              <p className="text-14 text-ink-3">The coach records the outcome after the call.</p>
            </CardContent>
          )}
        </Card>
      </div>
      <Side c={c} />
    </div>
  );
}

/* ---------- Tests ---------- */

function TestsTab({ c, me, s }: { c: Client; me: Practitioner; s: State }) {
  const [sendBack, setSendBack] = useState(false);
  if (c.discovery.outcome !== 'Proceed')
    return (
      <Card>
        <Empty
          icon="i-test-tube"
          title="Tests come after the discovery call"
          body="When the client proceeds, the coach picks the tests here."
        />
      </Card>
    );
  const editable = me.role === 'Coach' && c.tests.status === 'Draft';
  const total = quoteTotal(s, c);
  const toggle = (id: string, on: boolean) =>
    done(act.setTests(c.id, on ? [...c.tests.ids, id] : c.tests.ids.filter((x) => x !== id)));
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        {c.tests.status === 'Awaiting the doctor' && (
          <Alert tone="warning" title="Waiting for the doctor to approve the tests">
            The doctor approving tests is switched on in workflow settings.
          </Alert>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Tests from Zoho Inventory</CardTitle>
            <CardDescription>
              {editable
                ? 'Pick the tests. The quote builds itself.'
                : 'The selection is locked once the quote is out.'}
            </CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <tr>
                <TableHead className="w-px">
                  <span className="sr-only">Pick</span>
                </TableHead>
                <TableHead>Test</TableHead>
                <TableHead className="max-md:hidden">Lab</TableHead>
                <TableHead className="max-lg:hidden">Turnaround</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {s.tests
                .filter((t) => editable || c.tests.ids.includes(t.id))
                .map((t) => {
                  const on = c.tests.ids.includes(t.id);
                  return (
                    <TableRow
                      key={t.id}
                      data-state={on ? 'selected' : undefined}
                      className={cn(editable && 'cursor-pointer')}
                      onClick={() => editable && toggle(t.id, !on)}
                    >
                      <TableCell className="w-px">
                        <Checkbox
                          aria-label={t.name}
                          checked={on}
                          disabled={!editable}
                          onCheckedChange={(v) => toggle(t.id, !!v)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell className="max-md:hidden">{t.lab}</TableCell>
                      <TableCell className="text-ink-2 max-lg:hidden">{t.turnaround}</TableCell>
                      <TableCell className="num text-right">{zar(t.price)}</TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
          <div className="rounded-b-16 bg-n-25 text-16 flex items-center justify-between px-6 py-4 font-medium">
            <span>
              Quote total{' '}
              <span className="text-14 text-ink-3 font-normal">· {c.tests.ids.length} tests</span>
            </span>
            <span className="num">{zar(total)}</span>
          </div>
        </Card>
      </div>
      <Side c={c}>
        <Card>
          <CardHeader>
            <CardTitle>Quote</CardTitle>
            <Status value={c.tests.status} />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Dl
              rows={[
                ['Reference', c.tests.quoteRef ?? 'Built when sent'],
                ['Total', zar(total)],
                ['Sent', c.tests.sentAt ? dateTime(c.tests.sentAt) : '—'],
                ['Built by', c.tests.adminFallback ? 'Admin team' : 'Automatically'],
              ]}
            />
            {editable && (
              <>
                <Button
                  variant="primary"
                  block
                  disabled={!c.tests.ids.length}
                  onClick={() => done(act.sendTests(c.id))}
                >
                  {s.settings.ngoieApprovesTests ? 'Send to the doctor' : 'Send quote to client'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!c.tests.ids.length || s.settings.ngoieApprovesTests}
                  onClick={() => done(act.sendTests(c.id, true))}
                >
                  Ask the admin team to build it instead
                </Button>
              </>
            )}
            {me.role === 'Doctor' && c.tests.status === 'Awaiting the doctor' && (
              <div className="flex gap-2">
                <Button variant="dangerSoft" className="flex-1" onClick={() => setSendBack(true)}>
                  Send back
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => done(act.approveTests(c.id, true))}
                >
                  Approve
                </Button>
              </div>
            )}
            {c.tests.status === 'Quoted' && (
              <Button
                size="sm"
                onClick={() => done(act.testsPaid(c.id))}
                title="Stands in for the admin team"
              >
                Mark quote paid (admin)
              </Button>
            )}
            {c.tests.status === 'Paid' && c.results.status === 'Waiting' && (
              <Button
                size="sm"
                onClick={() => done(act.resultsArrived(c.id))}
                title="Stands in for the lab feed"
              >
                Receive results (lab feed)
              </Button>
            )}
          </CardContent>
        </Card>
      </Side>
      <Confirm
        open={sendBack}
        onOpenChange={setSendBack}
        title="Send the tests back to the coach?"
        intro="The coach sees your reason and changes the selection."
        confirmLabel="Send back"
        tone="warning"
        icon="i-arrow-u-up-left"
        reasonLabel="What to change"
        onConfirm={(r) => act.approveTests(c.id, false, r)}
      />
    </div>
  );
}

/* ---------- Findings and plan ---------- */

const WEEKS = [4, 8, 12, 16, 24];
const APPLICATION: PlanLine['application'][] = [
  'Every day',
  'Weekdays',
  'Alternate days',
  'Five days on, two off',
];
const TIMING: PlanLine['timing'][] = [
  'Morning',
  'Evening',
  'With meals',
  'Before bed',
  'Morning and evening',
];

function PlanTab({ c, me, s }: { c: Client; me: Practitioner; s: State }) {
  const [overview, setOverview] = useState(c.plan.draft.overview);
  const [lines, setLines] = useState<PlanLine[]>(c.plan.draft.lines);
  const [error, setError] = useState<string>();
  if (c.results.status !== 'Arrived')
    return (
      <Card>
        <Empty
          icon="i-flask"
          title="Waiting for results"
          body="Findings and the plan are written once the results and raw lab data arrive."
        />
      </Card>
    );
  const locked =
    me.role !== 'Coach' || c.plan.status === 'With the doctor' || c.plan.status === 'Approved';
  const shown =
    locked && latestVersion(c)
      ? { overview: latestVersion(c)!.overview, lines: latestVersion(c)!.lines }
      : { overview, lines };
  const dirty =
    overview !== c.plan.draft.overview ||
    JSON.stringify(lines) !== JSON.stringify(c.plan.draft.lines);
  const set = (i: number, p: Partial<PlanLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const add = () =>
    setLines((ls) => [
      ...ls,
      {
        id: `L-${Date.now()}`,
        itemId: '',
        interventionWeeks: 12,
        application: 'Every day',
        timing: 'Morning',
        unitsPerDose: 1,
        dosesPerDay: 1,
      },
    ]);
  const returned = c.plan.status === 'Returned' ? latestVersion(c) : undefined;
  const total = shown.lines.reduce(
    (a, l) =>
      a +
      lineQuantity(
        l,
        s.inventory.find((i) => i.id === l.itemId),
      ).cost,
    0,
  );
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        {returned && (
          <Alert
            tone="danger"
            title={`The doctor ${returned.decision === 'Rejected' ? 'rejected' : 'asked for amendments to'} version ${returned.n}`}
          >
            {returned.reason}
          </Alert>
        )}
        {c.plan.status === 'With the doctor' && (
          <Alert tone="info" title={`Version ${latestVersion(c)?.n} is with the doctor`}>
            The plan is locked until the medical review is done.
          </Alert>
        )}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Overview of findings</CardTitle>
              <CardDescription>
                In your own words, what the results and history show
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              aria-label="Overview of findings"
              className="min-h-40"
              disabled={locked}
              value={shown.overview}
              onChange={(e) => (setOverview(e.target.value), setError(undefined))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>
              Quantities are worked out from the dosing and rounded up to whole packs
            </CardDescription>
          </CardHeader>
          {shown.lines.length === 0 ? (
            <Empty
              icon="i-pill"
              title="No recommendation lines"
              body="Add a line for each item: what, for how long, when and how much."
            />
          ) : (
            <ul className="m-0 list-none p-0">
              {shown.lines.map((l, i) => {
                const item = s.inventory.find((x) => x.id === l.itemId);
                const q = lineQuantity(l, item);
                return (
                  <li key={l.id} className="border-hair border-b px-6 py-4 last:border-0">
                    <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_32px] items-end gap-3 max-lg:grid-cols-2">
                      <Field label="Item" compact htmlFor={`it-${l.id}`}>
                        <NativeSelect
                          id={`it-${l.id}`}
                          size="sm"
                          disabled={locked}
                          value={l.itemId}
                          onChange={(e) => set(i, { itemId: e.target.value })}
                        >
                          <option value="" disabled>
                            Choose from inventory
                          </option>
                          {s.inventory
                            .filter((x) => x.kind === 'Supplement' || x.kind === 'Compounded')
                            .map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.name}
                              </option>
                            ))}
                        </NativeSelect>
                      </Field>
                      <Field label="Period of intervention" compact htmlFor={`pw-${l.id}`}>
                        <NativeSelect
                          id={`pw-${l.id}`}
                          size="sm"
                          disabled={locked}
                          value={l.interventionWeeks}
                          onChange={(e) => set(i, { interventionWeeks: Number(e.target.value) })}
                        >
                          {WEEKS.map((w) => (
                            <option key={w} value={w}>
                              {w} weeks
                            </option>
                          ))}
                        </NativeSelect>
                      </Field>
                      <Field label="Period of application" compact htmlFor={`pa-${l.id}`}>
                        <NativeSelect
                          id={`pa-${l.id}`}
                          size="sm"
                          disabled={locked}
                          value={l.application}
                          onChange={(e) =>
                            set(i, { application: e.target.value as PlanLine['application'] })
                          }
                        >
                          {APPLICATION.map((a) => (
                            <option key={a}>{a}</option>
                          ))}
                        </NativeSelect>
                      </Field>
                      <Field label="Dosing" compact htmlFor={`ds-${l.id}`}>
                        <div className="flex gap-1.5">
                          <NativeSelect
                            id={`ds-${l.id}`}
                            size="sm"
                            aria-label="Units per dose"
                            disabled={locked}
                            value={l.unitsPerDose}
                            onChange={(e) => set(i, { unitsPerDose: Number(e.target.value) })}
                          >
                            {[1, 2, 3, 4].map((n) => (
                              <option key={n} value={n}>
                                {n} ×
                              </option>
                            ))}
                          </NativeSelect>
                          <NativeSelect
                            size="sm"
                            aria-label="Doses per day"
                            disabled={locked}
                            value={l.dosesPerDay}
                            onChange={(e) => set(i, { dosesPerDay: Number(e.target.value) })}
                          >
                            {[1, 2, 3].map((n) => (
                              <option key={n} value={n}>
                                {n}/day
                              </option>
                            ))}
                          </NativeSelect>
                        </div>
                      </Field>
                      {!locked ? (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove line ${i + 1}`}
                          onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                        >
                          <Ico name="i-trash" />
                        </Button>
                      ) : (
                        <span />
                      )}
                    </div>
                    <div className="text-12 text-ink-3 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>
                        Timing:{' '}
                        {locked ? (
                          l.timing
                        ) : (
                          <select
                            aria-label="Timing"
                            className="text-ink-2 bg-transparent font-medium outline-0"
                            value={l.timing}
                            onChange={(e) =>
                              set(i, { timing: e.target.value as PlanLine['timing'] })
                            }
                          >
                            {TIMING.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        )}
                      </span>
                      {item && (
                        <span className="num">
                          {q.units} {item.unit} over {q.days} days →{' '}
                          <b className="text-ink font-medium">
                            {q.packs} × {item.packSize}
                          </b>{' '}
                          ({q.quantity} {item.unit}) · {zar(q.cost)}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="border-line-2 flex items-center justify-between gap-3 border-t px-6 py-4">
            {!locked ? (
              <Button variant="ghost" size="sm" onClick={add}>
                <Ico name="i-plus" />
                Add line
              </Button>
            ) : (
              <span />
            )}
            <span className="num text-14 font-medium">Plan value {zar(total)}</span>
          </div>
        </Card>
        {!locked && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <FormError error={error} />
            {dirty && <span className="text-12 text-ink-3 mr-auto">Unsaved changes</span>}
            <Button disabled={!dirty} onClick={() => done(act.saveDraft(c.id, overview, lines))}>
              Save draft
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const saved = act.saveDraft(c.id, overview, lines);
                if (!saved.ok) return setError(saved.error);
                const res = act.submitPlan(c.id);
                if (!done(res)) setError(res.ok ? undefined : res.error);
              }}
            >
              <Ico name="i-paper-plane-tilt" />
              Submit to the doctor
            </Button>
          </div>
        )}
      </div>
      <Side c={c}>
        <Card>
          <CardHeader>
            <CardTitle>Results</CardTitle>
            <CardDescription>
              Arrived {c.results.arrivedAt ? dateTime(c.results.arrivedAt) : ''}
            </CardDescription>
          </CardHeader>
          <Markers c={c} />
        </Card>
      </Side>
    </div>
  );
}

function Markers({ c }: { c: Client }) {
  return (
    <>
      <ul className="m-0 list-none px-6 py-2">
        {c.results.markers.map((m) => (
          <li
            key={m.name}
            className="border-line-2 flex items-center gap-3 border-b py-3 last:border-0"
          >
            <span className="min-w-0 flex-1">
              <b className="text-14 block leading-5 font-medium">{m.name}</b>
              <span className="num text-12 text-ink-3 block leading-[18px]">
                {m.result} · range {m.range}
              </span>
            </span>
            <Status value={m.flag} />
          </li>
        ))}
      </ul>
      {c.results.file && (
        <div className="px-6 pb-6">
          <div className="rounded-10 border-line flex items-center gap-3 border p-3">
            <IcoTile name="i-file-text" size="sm" />
            <span className="min-w-0 flex-1">
              <b className="text-14 block truncate leading-5 font-medium">{c.results.file}</b>
              <span className="text-12 text-ink-3 leading-[18px]">Raw lab data</span>
            </span>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- Medical review ---------- */

function ReviewTab({ c, me, s }: { c: Client; me: Practitioner; s: State }) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [rx, setRx] = useState(false);
  const v = latestVersion(c);
  if (!v)
    return (
      <Card>
        <Empty
          icon="i-stethoscope"
          title="No plan submitted yet"
          body="The doctor reviews the findings, raw lab data and plan once the coach submits them."
        />
      </Card>
    );
  const pending = c.plan.status === 'With the doctor' && me.role === 'Doctor';
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        {c.plan.status === 'Approved' && (
          <Alert tone="success" title="Approved by both practitioners">
            The review call is unlocked.
          </Alert>
        )}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Plan version {v.n}</CardTitle>
              <CardDescription>Submitted by the coach {dateTime(v.submittedAt)}</CardDescription>
            </div>
            <Status value={v.decision ?? 'With the doctor'} />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Quote cite="Overview of findings">{v.overview}</Quote>
            <PlanLines lines={v.lines} s={s} />
          </CardContent>
          {pending && (
            <CardFooter>
              <Button variant="dangerSoft" onClick={() => setDecision('Rejected')}>
                Reject
              </Button>
              <Button onClick={() => setDecision('Amend')}>Ask for amendments</Button>
              <Button variant="primary" onClick={() => setDecision('Accepted')}>
                Accept plan
              </Button>
            </CardFooter>
          )}
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Prescriptions</CardTitle>
            <CardDescription>
              The doctor prescribes compounded medication, peptides and scheduled medicines
            </CardDescription>
            {me.role === 'Doctor' && (
              <Button size="sm" onClick={() => setRx(true)}>
                <Ico name="i-plus" />
                Prescribe
              </Button>
            )}
          </CardHeader>
          {c.prescriptions.length === 0 ? (
            <CardContent>
              <p className="text-14 text-ink-3">Nothing prescribed.</p>
            </CardContent>
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Medication</TableHead>
                  <TableHead>Dose</TableHead>
                  <TableHead className="max-lg:hidden">Instructions</TableHead>
                  <TableHead>Date</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {c.prescriptions.map((p) => {
                  const item = s.inventory.find((i) => i.id === p.itemId);
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <b className="block leading-5 font-medium">{item?.name}</b>
                        <small className="text-12 text-ink-3 block leading-[18px]">
                          {item?.kind}
                        </small>
                      </TableCell>
                      <TableCell>{p.dose}</TableCell>
                      <TableCell className="text-ink-2 whitespace-normal max-lg:hidden">
                        {p.instructions}
                      </TableCell>
                      <TableCell>{date(p.at)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Versions</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline
              items={[...c.plan.versions].reverse().map((x) => ({
                title: `Version ${x.n} · ${x.decision ?? 'awaiting review'}`,
                at: `${dateTime(x.decidedAt ?? x.submittedAt)}${x.reason ? ` · ${x.reason}` : ''}`,
                done: !!x.decision,
              }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Raw lab data</CardTitle>
          </CardHeader>
          <Markers c={c} />
        </Card>
      </div>
      <DecideDialog c={c} decision={decision} onClose={() => setDecision(null)} />
      <RxDialog c={c} open={rx} onOpenChange={setRx} s={s} />
    </div>
  );
}

function PlanLines({ lines, s }: { lines: PlanLine[]; s: State }) {
  return (
    <ul className="rounded-12 border-line-2 m-0 list-none border p-0">
      {lines.map((l) => {
        const item = s.inventory.find((i) => i.id === l.itemId);
        const q = lineQuantity(l, item);
        return (
          <li
            key={l.id}
            className="border-hair grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 border-b px-4 py-3 last:border-0"
          >
            <IcoTile name="i-pill" size="sm" />
            <span className="min-w-0">
              <b className="text-14 block truncate leading-5 font-medium">{item?.name}</b>
              <span className="text-12 text-ink-3 block leading-[18px]">
                {l.unitsPerDose} × {l.dosesPerDay}/day, {l.timing.toLowerCase()} ·{' '}
                {l.application.toLowerCase()} · {l.interventionWeeks} weeks
              </span>
            </span>
            <span className="num text-14 text-right">
              {q.packs} × {item?.packSize}
              <span className="text-12 text-ink-3 block">{zar(q.cost)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function DecideDialog({
  c,
  decision,
  onClose,
}: {
  c: Client;
  decision: Decision | null;
  onClose: () => void;
}) {
  return (
    <Confirm
      open={!!decision}
      onOpenChange={(o) => !o && onClose()}
      title={
        decision === 'Accepted'
          ? 'Accept this plan?'
          : decision === 'Amend'
            ? 'Ask for amendments?'
            : 'Reject this plan?'
      }
      intro={
        decision === 'Accepted'
          ? 'Approved by both of you. The review call unlocks and the coach can book it.'
          : 'The coach is notified with your reason and submits a new version.'
      }
      confirmLabel={
        decision === 'Accepted'
          ? 'Accept plan'
          : decision === 'Amend'
            ? 'Send for amendment'
            : 'Reject plan'
      }
      tone={decision === 'Accepted' ? 'info' : decision === 'Amend' ? 'warning' : 'danger'}
      icon={decision === 'Accepted' ? 'i-seal-check' : 'i-arrow-u-up-left'}
      reasonLabel={decision === 'Accepted' ? undefined : 'Reason'}
      onConfirm={(r) => act.decide(c.id, decision!, r)}
    />
  );
}

function RxDialog({
  c,
  open,
  onOpenChange,
  s,
}: {
  c: Client;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  s: State;
}) {
  const [itemId, setItemId] = useState('');
  const [dose, setDose] = useState('');
  const [ins, setIns] = useState('');
  const [error, setError] = useState<string>();
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => (
        onOpenChange(o),
        o || (setItemId(''), setDose(''), setIns(''), setError(undefined))
      )}
    >
      <DialogContent>
        <form
          noValidate
          className="flex max-h-[inherit] flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            const res = act.addRx(c.id, { itemId, dose, instructions: ins });
            if (done(res)) onOpenChange(false);
            else setError(res.ok ? undefined : res.error);
          }}
        >
          <DialogHeader
            icon={<Ico name="i-pill" />}
            title={`Prescribe for ${c.name}`}
            description="Compounded medication, peptides and scheduled medicines."
          />
          <DialogBody>
            <Field label="Medication" htmlFor="rx-i">
              <MedSearch
                items={s.inventory.filter((i) => i.kind !== 'Supplement')}
                value={itemId}
                onChange={(v) => (setItemId(v), setError(undefined))}
              />
            </Field>
            <Field label="Dose" htmlFor="rx-d">
              <Input
                id="rx-d"
                placeholder="For example: 25mg in the morning"
                value={dose}
                onChange={(e) => (setDose(e.target.value), setError(undefined))}
              />
            </Field>
            <Field label="Instructions" optional htmlFor="rx-n">
              <Textarea
                id="rx-n"
                className="min-h-[72px]"
                value={ins}
                onChange={(e) => setIns(e.target.value)}
              />
            </Field>
            <FormError error={error} />
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              Prescribe
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Review call ---------- */

function CallTab({ c, me, s }: { c: Client; me: Practitioner; s: State }) {
  const [at, setAt] = useState('');
  const [close, setClose] = useState(false);
  const [consent, setConsent] = useState(false);
  const [recorded, setRecorded] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string>();
  const rc = c.reviewCall;
  if (rc.status === 'Locked')
    return (
      <Card>
        <Empty
          icon="i-lock-simple"
          title="The review call is locked"
          body="It unlocks when the doctor accepts the plan, so both practitioners have approved it."
        />
      </Card>
    );
  const minutes = rc.minutes ?? s.settings.callMinutes;
  const days = Array.from(new Set(slots(s).map((x) => x.at.slice(0, 10))));
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        {rc.status === 'To book' && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Collective booking</CardTitle>
                <CardDescription>
                  Both practitioners must be free. {minutes} minutes.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="scroll-thin overflow-x-auto">
                <div className="grid min-w-[640px] grid-cols-[repeat(10,minmax(0,1fr))] gap-2">
                  {days.map((d) => (
                    <div key={d} className="flex flex-col gap-1.5">
                      <p className="text-12 text-ink-2 text-center font-medium">
                        {new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {
                          weekday: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      {slots(s)
                        .filter((x) => x.at.slice(0, 10) === d)
                        .map((x) => {
                          const free = !x.justinBusy && !x.ngoieBusy;
                          return (
                            <button
                              key={x.at}
                              type="button"
                              disabled={!free}
                              aria-pressed={at === x.at}
                              title={
                                free
                                  ? 'Both free'
                                  : x.justinBusy && x.ngoieBusy
                                    ? 'Both busy'
                                    : x.justinBusy
                                      ? 'The coach is busy'
                                      : 'The doctor is busy'
                              }
                              onClick={() => (setAt(x.at), setError(undefined))}
                              className={cn(
                                'num rounded-8 text-12 h-8 border transition-colors',
                                free
                                  ? 'border-line bg-surface text-ink hover:border-g-600 hover:bg-g-50'
                                  : 'bg-n-50 text-ink-3 cursor-not-allowed border-transparent line-through',
                                at === x.at && 'border-g-700 bg-g-700 hover:bg-g-700 text-white',
                              )}
                            >
                              {new Date(x.at).toLocaleTimeString('en-GB', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </button>
                          );
                        })}
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-12 text-ink-3">
                Struck-through times are when the coach or the doctor is busy. Hover to see who.
              </p>
              <FormError error={error} />
            </CardContent>
            <CardFooter>
              <Button
                variant="primary"
                disabled={!at}
                onClick={() => {
                  const res = act.bookReviewCall(c.id, at);
                  if (!done(res)) setError(res.ok ? undefined : res.error);
                }}
              >
                Book {at ? dayShort(at) : 'the call'}
              </Button>
            </CardFooter>
          </Card>
        )}
        {rc.status !== 'To book' && (
          <Card>
            <CardHeader>
              <CardTitle>Review call</CardTitle>
              <CardDescription>
                {rc.at ? dateTime(rc.at) : ''} · {minutes} minutes · both practitioners
              </CardDescription>
              <Status value={rc.status} />
            </CardHeader>
            <CardContent>
              <Timeline
                items={[
                  {
                    title: 'The doctor: first half hour, scripted',
                    at: `Medical findings and the plan · script by ${s.settings.scriptBy}`,
                    done: rc.status === 'Done',
                  },
                  {
                    title: 'The coach: pathophysiological insight',
                    at: 'Why the plan works for this client',
                    done: rc.status === 'Done',
                  },
                  {
                    title: 'Consent documented, call recorded',
                    at:
                      rc.status === 'Done'
                        ? `${rc.consent ? 'Consent given' : ''}${rc.recorded ? ' · recorded' : ''}`
                        : 'Before the call ends',
                    done: rc.status === 'Done',
                    muted: rc.status !== 'Done',
                  },
                ]}
              />
              {rc.notes && (
                <div className="mt-4">
                  <Quote cite="Call notes">{rc.notes}</Quote>
                </div>
              )}
            </CardContent>
            {rc.status === 'Booked' && me.role === 'Doctor' && (
              <CardFooter>
                <Button variant="primary" onClick={() => setClose(true)}>
                  Close the call
                </Button>
              </CardFooter>
            )}
          </Card>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Script</CardTitle>
            <Badge tone="outline">By {s.settings.scriptBy}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-14 text-ink-2">
              The first half hour follows a script: findings, what they mean, the plan, and consent
              to start.
            </p>
            <CheckField
              label="Script ready for this client"
              checked={!!rc.scriptDone}
              disabled={rc.status === 'Done'}
              onCheckedChange={(v) => done(act.setScriptDone(c.id, !!v))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Approved plan</CardTitle>
          </CardHeader>
          <CardContent>
            {latestVersion(c) && <PlanLines lines={latestVersion(c)!.lines} s={s} />}
          </CardContent>
        </Card>
      </div>
      <Dialog open={close} onOpenChange={setClose}>
        <DialogContent>
          <form
            noValidate
            className="flex max-h-[inherit] flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              const res = act.completeCall(c.id, { consent, recorded, notes });
              if (done(res)) setClose(false);
              else setError(res.ok ? undefined : res.error);
            }}
          >
            <DialogHeader
              icon={<Ico name="i-video-camera" />}
              title="Close the review call"
              description="Consent must be documented. The coaching track continues with the interventions."
            />
            <DialogBody>
              <CheckField
                label="The client gave consent to start the plan"
                hint="Required"
                checked={consent}
                onCheckedChange={(v) => (setConsent(!!v), setError(undefined))}
              />
              <CheckField
                label="The call was recorded"
                checked={recorded}
                onCheckedChange={(v) => setRecorded(!!v)}
              />
              <Field label="Call notes" optional htmlFor="cl-n">
                <Textarea
                  id="cl-n"
                  className="min-h-[88px]"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
              <FormError error={error} />
            </DialogBody>
            <DialogFooter>
              <Button onClick={() => setClose(false)}>Cancel</Button>
              <Button type="submit" variant="primary">
                Close call
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- Coaching track ---------- */

const CASPIAN = ['Sleep rhythm', 'Meal timing', 'Light exposure', 'Activity rhythm'];

function CoachingTab({ c, me }: { c: Client; me: Practitioner }) {
  const [book, setBook] = useState<Session['kind'] | null>(null);
  const [closing, setClosing] = useState<Session | null>(null);
  const [caspian, setCaspian] = useState(false);
  const [concern, setConcern] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  if (c.discovery.outcome !== 'Proceed')
    return (
      <Card>
        <Empty icon="i-calendar-blank" title="The coaching track starts when the client proceeds" />
      </Card>
    );
  const sessions = [...c.sessions].sort((a, b) => b.at.localeCompare(a.at));
  const canLifestyle = me.role !== 'Doctor';
  const canPrev = me.role === 'Coach';
  return (
    <div className={SPLIT}>
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Sessions</CardTitle>
              <CardDescription>
                The lifestyle coach: weekly lifestyle · the coach: fortnightly preventative medicine
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {canLifestyle && me.role === 'Lifestyle' && (
                <Button size="sm" onClick={() => setBook('Lifestyle')}>
                  <Ico name="i-plus" />
                  Lifestyle session
                </Button>
              )}
              {canPrev && (
                <Button size="sm" onClick={() => setBook('Preventative medicine')}>
                  <Ico name="i-plus" />
                  Preventative session
                </Button>
              )}
            </div>
          </CardHeader>
          {sessions.length === 0 ? (
            <Empty
              icon="i-calendar-blank"
              title="No sessions yet"
              body="Book the first weekly lifestyle session and the fortnightly preventative medicine session."
            />
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>When</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead className="max-md:hidden">With</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-px">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {sessions.map((x) => (
                  <TableRow key={x.id}>
                    <TableCell>
                      <b className="block leading-5 font-normal">{dateTime(x.at)}</b>
                      {x.notes && (
                        <small className="text-12 text-ink-3 block max-w-[360px] truncate leading-[18px]">
                          {x.notes}
                        </small>
                      )}
                    </TableCell>
                    <TableCell>{x.kind}</TableCell>
                    <TableCell className="max-md:hidden">{x.by}</TableCell>
                    <TableCell>
                      <Status value={x.status} />
                    </TableCell>
                    <TableCell className="w-px">
                      {x.status === 'Booked' && x.by === me.name && (
                        <Button size="sm" variant="ghost" onClick={() => setClosing(x)}>
                          Add notes
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Caspian rhythm assessment</CardTitle>
            <CardDescription>
              {c.interventionsStarted
                ? `Interventions started ${date(c.interventionsStarted)}`
                : 'Starts once the interventions start, after the review call'}
            </CardDescription>
            {me.role === 'Coach' && (
              <Button size="sm" disabled={!c.interventionsStarted} onClick={() => setCaspian(true)}>
                <Ico name="i-plus" />
                New assessment
              </Button>
            )}
          </CardHeader>
          {c.caspian.length === 0 ? (
            <CardContent>
              <p className="text-14 text-ink-3">No assessments yet.</p>
            </CardContent>
          ) : (
            <ul className="m-0 list-none p-0">
              {c.caspian.map((a) => (
                <li key={a.id} className="border-hair border-b px-6 py-4 last:border-0">
                  <p className="text-12 text-ink-3 leading-[18px]">
                    {dateTime(a.at)} · {a.by}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {a.scores.map((sc) => (
                      <Badge key={sc.label} tone={sc.value <= 4 ? 'warning' : 'success'}>
                        {sc.label} {sc.value}/10
                      </Badge>
                    ))}
                  </div>
                  <p className="text-14 mt-2">{a.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Medical concerns</CardTitle>
              <CardDescription>Go to the doctor</CardDescription>
            </div>
            {me.role !== 'Doctor' && (
              <Button size="sm" variant="dangerSoft" onClick={() => setConcern(true)}>
                Raise concern
              </Button>
            )}
          </CardHeader>
          {c.concerns.length === 0 ? (
            <CardContent>
              <p className="text-14 text-ink-3">None raised.</p>
            </CardContent>
          ) : (
            <ul className="m-0 list-none p-0">
              {c.concerns.map((k) => (
                <li key={k.id} className="border-hair border-b px-6 py-4 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-12 text-ink-3">
                      {k.raisedBy} · {relative(k.at)}
                    </span>
                    <span className="flex gap-1.5">
                      <Status value={k.urgency} />
                      <Status value={k.status} />
                    </span>
                  </div>
                  <p className="text-14 mt-1.5">{k.text}</p>
                  {k.response && (
                    <div className="mt-2">
                      <Quote cite={`The doctor · ${dateTime(k.answeredAt)}`}>{k.response}</Quote>
                    </div>
                  )}
                  {k.status === 'Open' && me.role === 'Doctor' && (
                    <Button
                      size="sm"
                      variant="primary"
                      className="mt-3"
                      onClick={() => setAnswer(k.id)}
                    >
                      Respond
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <BookSession c={c} kind={book} onClose={() => setBook(null)} />
      <CloseSession c={c} session={closing} onClose={() => setClosing(null)} />
      <CaspianDialog c={c} open={caspian} onOpenChange={setCaspian} />
      <ConcernDialog c={c} open={concern} onOpenChange={setConcern} />
      <Confirm
        open={!!answer}
        onOpenChange={(o) => !o && setAnswer(null)}
        title="Respond to the concern"
        intro="Your response goes to the coach and the lifestyle coach with the client record."
        confirmLabel="Send response"
        tone="info"
        icon="i-stethoscope"
        reasonLabel="Response"
        onConfirm={(r) => act.answerConcern(c.id, answer!, r)}
      />
    </div>
  );
}

function BookSession({
  c,
  kind,
  onClose,
}: {
  c: Client;
  kind: Session['kind'] | null;
  onClose: () => void;
}) {
  const [at, setAt] = useState('');
  const [error, setError] = useState<string>();
  return (
    <Dialog open={!!kind} onOpenChange={(o) => !o && (onClose(), setAt(''), setError(undefined))}>
      <DialogContent>
        <form
          noValidate
          className="flex max-h-[inherit] flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            const res = act.bookSession(c.id, kind!, at);
            if (done(res)) (onClose(), setAt(''));
            else setError(res.ok ? undefined : res.error);
          }}
        >
          <DialogHeader
            icon={<Ico name="i-calendar-blank" />}
            title={`Book a ${kind?.toLowerCase()} session`}
            description={
              kind === 'Lifestyle'
                ? 'Weekly with the lifestyle coach.'
                : 'Fortnightly with the coach.'
            }
          />
          <DialogBody>
            <Field label="Date and time" htmlFor="bk-at" error={error}>
              <Input
                id="bk-at"
                type="datetime-local"
                value={at}
                onChange={(e) => (setAt(e.target.value), setError(undefined))}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary">
              Book
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CloseSession({
  c,
  session,
  onClose,
}: {
  c: Client;
  session: Session | null;
  onClose: () => void;
}) {
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string>();
  const submit = (status: 'Done' | 'Missed') => {
    const res = act.closeSession(c.id, session!.id, status, notes);
    if (done(res)) (onClose(), setNotes(''));
    else setError(res.ok ? undefined : res.error);
  };
  return (
    <Dialog
      open={!!session}
      onOpenChange={(o) => !o && (onClose(), setNotes(''), setError(undefined))}
    >
      <DialogContent>
        <DialogHeader
          icon={<Ico name="i-note-pencil" />}
          title="Session notes"
          description={session ? `${session.kind} · ${dateTime(session.at)}` : ''}
        />
        <DialogBody>
          <Field label="What you covered" htmlFor="cs-n" error={error}>
            <Textarea
              id="cs-n"
              value={notes}
              onChange={(e) => (setNotes(e.target.value), setError(undefined))}
            />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="dangerSoft" onClick={() => submit('Missed')}>
            Client missed it
          </Button>
          <Button variant="primary" onClick={() => submit('Done')}>
            Save notes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CaspianDialog({
  c,
  open,
  onOpenChange,
}: {
  c: Client;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(CASPIAN.map((k) => [k, 5])),
  );
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string>();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent width={560}>
        <form
          noValidate
          className="flex max-h-[inherit] flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            const res = act.addCaspian(
              c.id,
              CASPIAN.map((k) => ({ label: k, value: scores[k] })),
              summary,
            );
            if (done(res)) (onOpenChange(false), setSummary(''));
            else setError(res.ok ? undefined : res.error);
          }}
        >
          <DialogHeader
            icon={<Ico name="i-wave-sine" />}
            title="Caspian rhythm assessment"
            description="Score each rhythm out of 10, then summarise what to change."
          />
          <DialogBody>
            {CASPIAN.map((k) => (
              <div key={k}>
                <div className="text-14 mb-1.5 flex justify-between font-medium">
                  <label htmlFor={`cp-${k}`}>{k}</label>
                  <span className="num text-g-700">{scores[k]} / 10</span>
                </div>
                <input
                  id={`cp-${k}`}
                  type="range"
                  min={0}
                  max={10}
                  value={scores[k]}
                  onChange={(e) => setScores((x) => ({ ...x, [k]: Number(e.target.value) }))}
                  className="[&::-webkit-slider-thumb]:border-g-700 [&::-webkit-slider-thumb]:shadow-e2 my-2.5 h-1 w-full cursor-pointer appearance-none rounded-full outline-0 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:bg-white"
                  style={{
                    background: `linear-gradient(90deg, var(--g-700) ${scores[k] * 10}%, var(--n-100) ${scores[k] * 10}%)`,
                  }}
                />
              </div>
            ))}
            <Field label="Summary" htmlFor="cp-s" error={error}>
              <Textarea
                id="cp-s"
                className="min-h-[88px]"
                value={summary}
                onChange={(e) => (setSummary(e.target.value), setError(undefined))}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              Save assessment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ConcernDialog({
  c,
  open,
  onOpenChange,
}: {
  c: Client;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [text, setText] = useState('');
  const [urgency, setUrgency] = useState<'Routine' | 'Soon' | 'Urgent'>('Soon');
  const [error, setError] = useState<string>();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          noValidate
          className="flex max-h-[inherit] flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            const res = act.raiseConcern(c.id, text, urgency);
            if (done(res)) (onOpenChange(false), setText(''));
            else setError(res.ok ? undefined : res.error);
          }}
        >
          <DialogHeader
            icon={<Ico name="i-warning-circle" />}
            tone="danger"
            title="Raise a medical concern"
            description="It goes straight to the doctor with the client record."
          />
          <DialogBody>
            <Field label="How soon">
              <Segmented
                label="How soon"
                value={urgency}
                onChange={setUrgency}
                options={['Routine', 'Soon', 'Urgent'] as const}
              />
            </Field>
            <Field label="What you noticed" htmlFor="mc-t" error={error}>
              <Textarea
                id="mc-t"
                value={text}
                onChange={(e) => (setText(e.target.value), setError(undefined))}
              />
            </Field>
            {urgency === 'Urgent' && (
              <Alert tone="danger" title="If the client is in danger now">
                Tell them to call emergency services on 10177 or 112. Do not wait for a reply here.
              </Alert>
            )}
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="danger">
              Send to the doctor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Notes ---------- */

function NotesTab({ c }: { c: Client }) {
  const [body, setBody] = useState('');
  return (
    <Card className="max-w-[880px]">
      <CardHeader>
        <div>
          <CardTitle>Practitioner notes</CardTitle>
          <CardDescription>Seen by the coach, the doctor and the lifestyle coach</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Textarea
          aria-label="Note"
          placeholder="Add a note for the care team…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Button
          size="sm"
          variant="primary"
          className="self-start"
          disabled={!body.trim()}
          onClick={() => done(act.addNote(c.id, body)) && setBody('')}
        >
          Add note
        </Button>
        {c.notes.length > 0 && (
          <ul className="m-0 mt-2 list-none p-0">
            {c.notes.map((n) => (
              <li
                key={n.id}
                className="border-line-2 flex items-start gap-3 border-b py-3 last:border-0"
              >
                <Avatar name={n.by} tone={n.by.startsWith('Dr') ? 'purple' : 'green'} />
                <span className="min-w-0 flex-1">
                  <span className="text-12 text-ink-3 block leading-[18px]">
                    {n.by} · {dateTime(n.at)}
                  </span>
                  <span className="text-14">{n.body}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* Type-ahead medication picker: matches name or kind as you type, arrows and Enter to pick */
function MedSearch({
  items,
  value,
  onChange,
}: {
  items: State['inventory'];
  value: string;
  onChange: (id: string) => void;
}) {
  const picked = items.find((i) => i.id === value);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const text = open ? q : (picked?.name ?? q);
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = items
    .filter((i) => terms.every((t) => `${i.name} ${i.kind} ${i.form}`.toLowerCase().includes(t)))
    .sort((a, b) => {
      const t = terms[0] ?? '';
      return Number(!a.name.toLowerCase().startsWith(t)) - Number(!b.name.toLowerCase().startsWith(t));
    })
    .slice(0, 8);
  const pick = (id: string) => {
    onChange(id);
    setQ(items.find((i) => i.id === id)?.name ?? '');
    setOpen(false);
  };
  return (
    <div>
      <Input
        id="rx-i"
        role="combobox"
        aria-expanded={open}
        aria-controls="rx-list"
        autoComplete="off"
        placeholder="Start typing a medication"
        value={text}
        onFocus={() => (setQ(picked?.name ?? q), setOpen(true), setHi(0))}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => (setQ(e.target.value), setOpen(true), setHi(0), value && onChange(''))}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === 'ArrowDown') (e.preventDefault(), setHi((h) => Math.min(h + 1, list.length - 1)));
          else if (e.key === 'ArrowUp') (e.preventDefault(), setHi((h) => Math.max(h - 1, 0)));
          else if (e.key === 'Enter' && list[hi]) (e.preventDefault(), pick(list[hi].id));
          else if (e.key === 'Escape') (e.preventDefault(), e.stopPropagation(), setOpen(false));
        }}
      />
      {open && (
        <div
          id="rx-list"
          role="listbox"
          className="mt-1 max-h-[232px] overflow-y-auto rounded-8 border border-line bg-surface p-1 shadow-e2"
        >
          {list.length === 0 ? (
            <div className="px-3 py-2 text-14 text-ink-3">No medication matches “{q}”.</div>
          ) : (
            list.map((i, n) => (
              <div
                key={i.id}
                role="option"
                tabIndex={-1}
                aria-selected={n === hi}
                onMouseDown={(e) => (e.preventDefault(), pick(i.id))}
                onMouseEnter={() => setHi(n)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-6 px-3 py-2 text-14 ${n === hi ? 'bg-muted' : ''}`}
              >
                <span className="text-ink">{i.name}</span>
                <span className="text-12 text-ink-3">
                  {i.kind} · {i.form}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
