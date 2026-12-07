'use client';

import { useSyncExternalStore } from 'react';
import { seedState, SEED_VERSION } from '@/lib/seed';
import type {
  Client,
  Concern,
  Decision,
  InventoryItem,
  PlanLine,
  Practitioner,
  Rx,
  Score,
  Session,
  Stage,
  State,
} from '@/lib/types';

/* Prototype persistence, one record per browser. Swap load and commit for API calls when the backend exists. */
const KEY = 'ac-practitioner';
let state: State = seedState();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as State;
      if (saved.version === SEED_VERSION) state = saved;
    }
  } catch {
    state = seedState();
  }
}
function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const snapshot = () => {
  load();
  return state;
};
const server = seedState();
export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => server);
const noop = () => () => {};
export const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

export type Result = { ok: true; message?: string; id?: string } | { ok: false; error: string };
const ok = (message?: string, id?: string): Result => ({ ok: true, message, id });
const fail = (error: string): Result => ({ ok: false, error });
const now = () => new Date().toISOString();

export const me = (s: State) => s.practitioners.find((p) => p.id === s.me);
export const justin = (s: State) => s.practitioners.find((p) => p.role === 'Coach')!;
export const ngoie = (s: State) => s.practitioners.find((p) => p.role === 'Doctor')!;
export const danielle = (s: State) => s.practitioners.find((p) => p.role === 'Lifestyle')!;

function mutate(fn: (d: State, who: Practitioner) => Result | void): Result {
  const d = structuredClone(snapshot());
  const who = me(d);
  if (!who) return fail('Sign in first.');
  const res = fn(d, who) ?? ok();
  if (res.ok) commit(d);
  return res;
}
const client = (d: State, id: string) => d.clients.find((c) => c.id === id);
function log(d: State, who: Practitioner, clientId: string, text: string) {
  d.activity.unshift({
    id: `A-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: now(),
    who: who.name,
    text,
    clientId,
  });
  if (d.activity.length > 200) d.activity.length = 200;
}
const roleOnly = (who: Practitioner, role: Practitioner['role'], what: string) =>
  who.role === role
    ? null
    : fail(
        `Only ${role === 'Doctor' ? 'the doctor' : role === 'Coach' ? 'the coach' : 'the lifestyle coach'} can ${what}.`,
      );

/* ---------- Derived ---------- */

export function stageOf(c: Client): Stage {
  if (c.discovery.outcome === 'Not proceeding') return 'Not proceeding';
  if (!c.discovery.outcome) return c.discovery.at ? 'Discovery call' : 'New intake';
  if (c.tests.status !== 'Paid') return 'Tests';
  if (c.results.status === 'Waiting') return 'Awaiting results';
  if (c.plan.status === 'Draft' || c.plan.status === 'Returned') return 'Findings and plan';
  if (c.plan.status === 'With the doctor') return 'Medical review';
  if (c.reviewCall.status !== 'Done') return 'Review call';
  return 'Coaching';
}
export const STAGES: Stage[] = [
  'New intake',
  'Discovery call',
  'Tests',
  'Awaiting results',
  'Findings and plan',
  'Medical review',
  'Review call',
  'Coaching',
];

const APPLY_FACTOR: Record<PlanLine['application'], number> = {
  'Every day': 1,
  Weekdays: 5 / 7,
  'Alternate days': 0.5,
  'Five days on, two off': 5 / 7,
};
/** Units the line needs over the intervention, rounded up to whole packs */
export function lineQuantity(l: PlanLine, item?: InventoryItem) {
  const days = Math.ceil(l.interventionWeeks * 7 * APPLY_FACTOR[l.application]);
  const units = Math.ceil(l.unitsPerDose * l.dosesPerDay * days);
  const pack = item?.packSize ?? 1;
  const packs = Math.max(1, Math.ceil(units / pack));
  return { days, units, packs, quantity: packs * pack, cost: packs * (item?.price ?? 0) };
}
export const quoteTotal = (s: State, c: Client) =>
  c.tests.ids.reduce((a, id) => a + (s.tests.find((t) => t.id === id)?.price ?? 0), 0);
export const latestVersion = (c: Client) => c.plan.versions[c.plan.versions.length - 1];
export const bothFree = (s: State, at: string) =>
  !s.busy[justin(s).id]?.includes(at) && !s.busy[ngoie(s).id]?.includes(at);

/** Hour slots in the next 10 working days, 09:00 to 15:00, with who is busy */
export function slots(s: State) {
  const out: { at: string; justinBusy: boolean; ngoieBusy: boolean }[] = [];
  const d = new Date();
  d.setMinutes(0, 0, 0);
  let added = 0;
  while (added < 10) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    added++;
    for (const h of [9, 10, 11, 13, 14, 15]) {
      const t = new Date(d);
      t.setHours(h, 0, 0, 0);
      const at = t.toISOString();
      const booked = s.clients.some(
        (c) => c.reviewCall.at === at && c.reviewCall.status === 'Booked',
      );
      out.push({
        at,
        justinBusy: !!s.busy[justin(s).id]?.includes(at) || booked,
        ngoieBusy: !!s.busy[ngoie(s).id]?.includes(at) || booked,
      });
    }
  }
  return out;
}

/* ---------- Actions ---------- */

export const act = {
  signIn(email: string): Result {
    const s = snapshot();
    const p = s.practitioners.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!p) return fail('This email is not a practitioner account. Ask the admin team to add you.');
    commit({ ...structuredClone(s), me: p.id });
    return ok();
  },
  signOut() {
    commit({ ...structuredClone(snapshot()), me: null });
  },
  reset() {
    const who = snapshot().me;
    commit({ ...seedState(), me: who });
  },
  markRead(ids: string[]) {
    const d = structuredClone(snapshot());
    d.read = Array.from(new Set([...d.read, ...ids]));
    commit(d);
  },

  /* New client */
  savePrep(id: string, notes: string): Result {
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'prepare the discovery call');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      c.prepNotes = notes;
      log(d, who, id, 'Updated discovery call preparation');
      return ok('Preparation saved');
    });
  },
  bookDiscovery(id: string, at: string): Result {
    if (!at) return fail('Choose a date and time.');
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (c.discovery.outcome) return fail('The outcome is already recorded.');
      c.discovery.at = new Date(at).toISOString();
      log(d, who, id, 'Booked the discovery call');
      return ok('Discovery call booked');
    });
  },
  recordDiscovery(
    id: string,
    outcome: 'Proceed' | 'Not proceeding',
    termMonths?: 6 | 12 | 18,
    reason?: string,
  ): Result {
    if (outcome === 'Proceed' && !termMonths) return fail('Choose the term: 6, 12 or 18 months.');
    if (outcome === 'Not proceeding' && !reason?.trim())
      return fail('Say why. It is marked on the CRM record.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'record the discovery call');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      c.discovery = { at: c.discovery.at ?? now(), outcome, termMonths, reason: reason?.trim() };
      log(
        d,
        who,
        id,
        outcome === 'Proceed'
          ? `Proceeding on a ${termMonths} month term`
          : 'Not proceeding, marked in the CRM',
      );
      return ok(
        outcome === 'Proceed'
          ? `Proceeding on a ${termMonths} month term. Pick the tests next`
          : 'Marked as not proceeding in the CRM',
      );
    });
  },

  /* Tests */
  setTests(id: string, ids: string[]): Result {
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'pick tests');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (c.tests.status !== 'Draft') return fail('The quote is already out.');
      c.tests.ids = ids;
      return ok();
    });
  },
  sendTests(id: string, adminFallback = false): Result {
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'send the test quote');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (!c.tests.ids.length) return fail('Pick at least one test.');
      if (c.tests.status !== 'Draft') return fail('The quote is already out.');
      if (d.settings.ngoieApprovesTests) {
        c.tests.status = 'Awaiting the doctor';
        log(d, who, id, 'Sent the test selection to the doctor');
        return ok('Sent to the doctor to approve');
      }
      c.tests = {
        ...c.tests,
        status: 'Quoted',
        quoteRef: `QT-${Date.now().toString().slice(-4)}`,
        sentAt: now(),
        adminFallback,
      };
      log(
        d,
        who,
        id,
        adminFallback
          ? 'Handed the test quote to the admin team'
          : `Quote ${c.tests.quoteRef} built and sent`,
      );
      return ok(
        adminFallback
          ? 'The admin team will build and send the quote'
          : 'Quote built from Zoho Inventory and sent',
      );
    });
  },
  approveTests(id: string, approve: boolean, reason = ''): Result {
    if (!approve && !reason.trim()) return fail('Tell the coach what to change.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Doctor', 'approve tests');
      if (deny) return deny;
      const c = client(d, id);
      if (!c || c.tests.status !== 'Awaiting the doctor')
        return fail('These tests are not waiting for you.');
      if (approve) {
        c.tests = {
          ...c.tests,
          status: 'Quoted',
          quoteRef: `QT-${Date.now().toString().slice(-4)}`,
          sentAt: now(),
        };
        log(d, who, id, 'Approved the tests, quote sent');
        return ok('Approved. The quote is sent');
      }
      c.tests.status = 'Draft';
      c.notes.unshift({
        id: `N-${Date.now()}`,
        at: now(),
        by: who.name,
        body: `Tests sent back: ${reason.trim()}`,
      });
      log(d, who, id, 'Sent the tests back to the coach');
      return ok('Sent back to the coach');
    });
  },
  /** Stands in for the admin team marking the test invoice paid */
  testsPaid(id: string): Result {
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c || c.tests.status !== 'Quoted') return fail('There is no open quote.');
      c.tests.status = 'Paid';
      log(d, who, id, 'Test invoice paid, kits on their way');
      return ok('Test invoice paid');
    });
  },
  /** Stands in for the lab feed */
  resultsArrived(id: string): Result {
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c || c.tests.status !== 'Paid') return fail('The tests are not paid yet.');
      c.results = {
        status: 'Arrived',
        arrivedAt: now(),
        file: `Lab-results-${c.id}.pdf`,
        markers: c.tests.ids.slice(0, 4).map((t, i) => ({
          name: d.tests.find((x) => x.id === t)?.name ?? t,
          result: ['5.9%', '3.3 mmol/L', '9.6 nmol/L', '2.4 mIU/L'][i] ?? '—',
          range: ['< 5.7%', '< 3.0', '10 – 20', '0.4 – 4.0'][i] ?? '—',
          flag: (['High', 'High', 'Low', 'Normal'] as const)[i] ?? 'Normal',
        })),
      };
      log(d, who, id, 'Results and raw lab data arrived');
      return ok('Results arrived');
    });
  },

  /* Findings and plan */
  saveDraft(id: string, overview: string, lines: PlanLine[]): Result {
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'write the plan');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (c.plan.status === 'With the doctor' || c.plan.status === 'Approved')
        return fail('The plan is locked while the doctor has it.');
      c.plan.draft = { overview, lines };
      return ok('Draft saved');
    });
  },
  submitPlan(id: string): Result {
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'submit the plan');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (c.results.status !== 'Arrived')
        return fail('Wait for the results before writing the plan.');
      if (c.plan.draft.overview.trim().length < 40)
        return fail('Write the overview of findings first, at least a few sentences.');
      if (!c.plan.draft.lines.length) return fail('Add at least one recommendation line.');
      const bad = c.plan.draft.lines.find(
        (l) => !l.itemId || l.unitsPerDose <= 0 || l.dosesPerDay <= 0 || l.interventionWeeks <= 0,
      );
      if (bad)
        return fail('Complete every recommendation line: item, period, application and dosing.');
      const n = c.plan.versions.length + 1;
      c.plan.versions.push({
        n,
        overview: c.plan.draft.overview.trim(),
        lines: structuredClone(c.plan.draft.lines),
        submittedAt: now(),
      });
      c.plan.status = 'With the doctor';
      log(d, who, id, `Submitted plan version ${n} to the doctor`);
      return ok(`Version ${n} sent to the doctor for medical review`);
    });
  },

  /* Medical review */
  decide(id: string, decision: Decision, reason: string): Result {
    if (decision !== 'Accepted' && !reason.trim())
      return fail('A reason is required. The coach sees it with the plan.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Doctor', 'review plans');
      if (deny) return deny;
      const c = client(d, id);
      const v = c && latestVersion(c);
      if (!c || !v || c.plan.status !== 'With the doctor')
        return fail('This plan is not waiting for review.');
      v.decision = decision;
      v.reason = reason.trim() || undefined;
      v.decidedAt = now();
      if (decision === 'Accepted') {
        c.plan.status = 'Approved';
        c.reviewCall = { status: 'To book', minutes: d.settings.callMinutes };
        log(d, who, id, `Accepted plan version ${v.n}. The review call is unlocked`);
        return ok('Accepted. Approved by both, the review call is unlocked');
      }
      c.plan.status = 'Returned';
      c.plan.draft = { overview: v.overview, lines: structuredClone(v.lines) };
      log(
        d,
        who,
        id,
        `${decision === 'Amend' ? 'Asked for amendments to' : 'Rejected'} plan version ${v.n}`,
      );
      return ok(
        `${decision === 'Amend' ? 'Returned for amendment' : 'Rejected'}. The coach is notified`,
      );
    });
  },
  addRx(id: string, rx: Omit<Rx, 'id' | 'at'>): Result {
    if (!rx.itemId) return fail('Choose the medication.');
    if (!rx.dose.trim()) return fail('Enter the dose.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Doctor', 'prescribe');
      if (deny) return deny;
      const c = client(d, id);
      const item = d.inventory.find((i) => i.id === rx.itemId);
      if (!c || !item) return fail('Not found.');
      if (item.kind === 'Supplement')
        return fail(
          'Supplements go in the plan. Prescriptions are for compounded, peptide and scheduled medicines.',
        );
      c.prescriptions.unshift({
        ...rx,
        dose: rx.dose.trim(),
        instructions: rx.instructions.trim(),
        id: `RX-${Date.now().toString().slice(-5)}`,
        at: now(),
      });
      log(d, who, id, `Prescribed ${item.name}`);
      return ok(`${item.name} prescribed`);
    });
  },

  /* Review call */
  bookReviewCall(id: string, at: string): Result {
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c || c.reviewCall.status === 'Locked')
        return fail('The review call unlocks when both practitioners approve the plan.');
      if (c.reviewCall.status === 'Done') return fail('The review call already happened.');
      if (!bothFree(d, at)) return fail('One of you is busy then. Pick a time when both are free.');
      if (
        d.clients.some(
          (x) => x.id !== id && x.reviewCall.at === at && x.reviewCall.status === 'Booked',
        )
      )
        return fail('Another review call is booked then.');
      c.reviewCall = {
        ...c.reviewCall,
        status: 'Booked',
        at,
        minutes: c.reviewCall.minutes ?? d.settings.callMinutes,
      };
      log(d, who, id, 'Booked the review call with both practitioners');
      return ok('Review call booked for both of you');
    });
  },
  setScriptDone(id: string, done: boolean): Result {
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      c.reviewCall.scriptDone = done;
      log(d, who, id, done ? 'Marked the call script ready' : 'Reopened the call script');
      return ok();
    });
  },
  completeCall(id: string, x: { consent: boolean; recorded: boolean; notes: string }): Result {
    if (!x.consent) return fail('Document the client’s consent before closing the call.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Doctor', 'close the review call');
      if (deny) return deny;
      const c = client(d, id);
      if (!c || c.reviewCall.status !== 'Booked') return fail('There is no booked call to close.');
      c.reviewCall = {
        ...c.reviewCall,
        status: 'Done',
        consent: true,
        recorded: x.recorded,
        notes: x.notes.trim(),
      };
      c.interventionsStarted = now();
      log(d, who, id, 'Review call done, consent documented');
      return ok('Call closed. Interventions start and the coaching track continues');
    });
  },

  /* Coaching track */
  bookSession(id: string, kind: Session['kind'], at: string): Result {
    if (!at) return fail('Choose a date and time.');
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (c.discovery.outcome !== 'Proceed')
        return fail('Sessions start once the client proceeds.');
      if (kind === 'Lifestyle' && who.role === 'Doctor')
        return fail('Lifestyle sessions are the lifestyle coach’s.');
      if (kind === 'Preventative medicine' && who.role === 'Lifestyle')
        return fail('Preventative medicine sessions are the coach’s.');
      const by = kind === 'Lifestyle' ? danielle(d).name : justin(d).name;
      c.sessions.push({
        id: `S-${Date.now()}`,
        by,
        kind,
        at: new Date(at).toISOString(),
        status: 'Booked',
      });
      log(d, who, id, `Booked a ${kind.toLowerCase()} session`);
      return ok(`${kind} session booked`);
    });
  },
  closeSession(id: string, sid: string, status: 'Done' | 'Missed', notes: string): Result {
    return mutate((d, who) => {
      const c = client(d, id);
      const s = c?.sessions.find((x) => x.id === sid);
      if (!c || !s || s.status !== 'Booked') return fail('Session not found.');
      if (status === 'Done' && !notes.trim()) return fail('Add a short note on what you covered.');
      s.status = status;
      s.notes = notes.trim() || undefined;
      log(d, who, id, `${s.kind} session ${status === 'Done' ? 'done' : 'missed'}`);
      return ok(status === 'Done' ? 'Session notes saved' : 'Marked as missed');
    });
  },
  addCaspian(id: string, scores: Score[], summary: string): Result {
    if (!summary.trim()) return fail('Write a short summary of the rhythm assessment.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Coach', 'run the Caspian rhythm assessment');
      if (deny) return deny;
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      if (!c.interventionsStarted)
        return fail('The Caspian rhythm assessment starts after interventions start.');
      c.caspian.unshift({
        id: `CR-${Date.now()}`,
        at: now(),
        by: who.name,
        scores,
        summary: summary.trim(),
      });
      log(d, who, id, 'Recorded a Caspian rhythm assessment');
      return ok('Assessment saved');
    });
  },
  raiseConcern(id: string, text: string, urgency: Concern['urgency']): Result {
    if (!text.trim()) return fail('Describe the concern.');
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      c.concerns.unshift({
        id: `MC-${Date.now().toString().slice(-5)}`,
        at: now(),
        raisedBy: who.name,
        text: text.trim(),
        urgency,
        status: 'Open',
      });
      log(d, who, id, `Raised a ${urgency.toLowerCase()} medical concern for the doctor`);
      return ok('Sent to the doctor');
    });
  },
  answerConcern(id: string, cid: string, response: string): Result {
    if (!response.trim()) return fail('Write your response.');
    return mutate((d, who) => {
      const deny = roleOnly(who, 'Doctor', 'answer medical concerns');
      if (deny) return deny;
      const c = client(d, id);
      const k = c?.concerns.find((x) => x.id === cid);
      if (!c || !k || k.status !== 'Open') return fail('This concern is already answered.');
      k.status = 'Answered';
      k.response = response.trim();
      k.answeredAt = now();
      log(d, who, id, 'Answered a medical concern');
      return ok('Response sent to the team');
    });
  },
  addNote(id: string, body: string): Result {
    if (!body.trim()) return fail('Write a note first.');
    return mutate((d, who) => {
      const c = client(d, id);
      if (!c) return fail('Client not found.');
      c.notes.unshift({ id: `N-${Date.now()}`, at: now(), by: who.name, body: body.trim() });
      return ok('Note added');
    });
  },
  setSettings(patch: Partial<State['settings']>): Result {
    return mutate((d) => {
      Object.assign(d.settings, patch);
      return ok('Setting saved');
    });
  },
};

/* ---------- Work queues per practitioner ---------- */

export type Task = {
  id: string;
  clientId: string;
  title: string;
  detail: string;
  href: string;
  at: string;
  tone: 'warning' | 'info' | 'danger' | 'success';
};
export function tasksFor(s: State, who?: Practitioner): Task[] {
  if (!who) return [];
  const out: Task[] = [];
  const t = (
    c: Client,
    key: string,
    title: string,
    detail: string,
    tab: string,
    at: string,
    tone: Task['tone'] = 'info',
  ) =>
    out.push({
      id: `${c.id}-${key}`,
      clientId: c.id,
      title,
      detail,
      href: `/clients/${c.id}?tab=${tab}`,
      at,
      tone,
    });
  for (const c of s.clients) {
    const st = stageOf(c);
    if (who.role === 'Coach') {
      if (st === 'New intake')
        t(
          c,
          'prep',
          `Prepare for ${c.name}`,
          'New intake on the CRM record',
          'intake',
          c.intakeAt,
          'warning',
        );
      if (
        st === 'Discovery call' &&
        c.discovery.at &&
        new Date(c.discovery.at) <= new Date(Date.now() + 86_400_000)
      )
        t(
          c,
          'disc',
          `Discovery call with ${c.name}`,
          'Record the outcome after the call',
          'intake',
          c.discovery.at,
        );
      if (st === 'Tests' && c.tests.status === 'Draft')
        t(
          c,
          'tests',
          `Pick tests for ${c.name}`,
          'Read the questionnaire, choose from Zoho Inventory',
          'tests',
          c.discovery.at ?? c.intakeAt,
          'warning',
        );
      if (st === 'Findings and plan')
        t(
          c,
          'plan',
          c.plan.status === 'Returned'
            ? `Revise the plan for ${c.name}`
            : `Write findings for ${c.name}`,
          c.plan.status === 'Returned'
            ? `The doctor: ${latestVersion(c)?.reason ?? ''}`
            : 'Results and raw lab data arrived',
          'plan',
          c.results.arrivedAt ?? c.intakeAt,
          c.plan.status === 'Returned' ? 'danger' : 'warning',
        );
      if (c.reviewCall.status === 'To book')
        t(
          c,
          'call',
          `Book the review call for ${c.name}`,
          'Plan approved by both of you',
          'call',
          latestVersion(c)?.decidedAt ?? c.intakeAt,
          'success',
        );
    }
    if (who.role === 'Doctor') {
      if (c.tests.status === 'Awaiting the doctor')
        t(
          c,
          'tests',
          `Approve tests for ${c.name}`,
          `${c.tests.ids.length} tests picked by the coach`,
          'tests',
          c.discovery.at ?? c.intakeAt,
          'warning',
        );
      if (st === 'Medical review')
        t(
          c,
          'review',
          `Review plan v${latestVersion(c)?.n} for ${c.name}`,
          'Findings, raw lab data and plan',
          'review',
          latestVersion(c)?.submittedAt ?? c.intakeAt,
          'warning',
        );
      for (const k of c.concerns.filter((x) => x.status === 'Open'))
        t(
          c,
          k.id,
          `Medical concern: ${c.name}`,
          k.text,
          'coaching',
          k.at,
          k.urgency === 'Routine' ? 'info' : 'danger',
        );
    }
    if (c.reviewCall.status === 'Booked' && who.role !== 'Lifestyle')
      t(
        c,
        'callbk',
        `Review call with ${c.name}`,
        `${c.reviewCall.minutes} minutes, both practitioners`,
        'call',
        c.reviewCall.at!,
        'info',
      );
    for (const ses of c.sessions.filter(
      (x) =>
        x.status === 'Booked' &&
        x.by === who.name &&
        new Date(x.at) < new Date(Date.now() + 86_400_000),
    ))
      t(
        c,
        ses.id,
        `${ses.kind} session with ${c.name}`,
        'Add notes after the session',
        'coaching',
        ses.at,
      );
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}
