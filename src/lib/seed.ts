import type { Client, InventoryItem, PlanLine, Practitioner, State, TestItem } from '@/lib/types';

export const SEED_VERSION = 1;

const R = (rands: number) => Math.round(rands * 100);
const day = 86_400_000;
/** A date relative to today, at a given hour, so the demo always reads as current */
const rel = (days: number, hour = 9, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
};

export const PRACTITIONERS: Practitioner[] = [
  {
    id: 'PX-1',
    name: 'Justin Maguire',
    email: 'justin@autonomicwellness.co.za',
    role: 'Coach',
    title: 'Coach and preventative medicine',
  },
  {
    id: 'PX-2',
    name: 'Dr B. Ngoie',
    email: 'ngoie@autonomicwellness.co.za',
    role: 'Doctor',
    title: 'Medical doctor',
  },
  {
    id: 'PX-3',
    name: 'Danielle',
    email: 'danielle@autonomicwellness.co.za',
    role: 'Lifestyle',
    title: 'Lifestyle coach',
  },
];

export const TESTS: TestItem[] = [
  {
    id: 'T-FBC',
    name: 'Full blood count',
    lab: 'Lancet',
    price: R(380),
    turnaround: '1 to 2 days',
  },
  { id: 'T-LIP', name: 'Lipogram', lab: 'Ampath', price: R(420), turnaround: '1 to 2 days' },
  { id: 'T-A1C', name: 'HbA1c', lab: 'Lancet', price: R(260), turnaround: '1 day' },
  {
    id: 'T-THY',
    name: 'Thyroid panel (TSH, T4, T3, antibodies)',
    lab: 'Ampath',
    price: R(690),
    turnaround: '2 days',
  },
  {
    id: 'T-FHP',
    name: 'Female hormone panel',
    lab: 'Lancet',
    price: R(1450),
    turnaround: '3 days',
  },
  { id: 'T-MHP', name: 'Male hormone panel', lab: 'Lancet', price: R(1380), turnaround: '3 days' },
  {
    id: 'T-COR',
    name: 'Cortisol rhythm, saliva',
    lab: 'Ampath',
    price: R(1150),
    turnaround: '7 days',
  },
  {
    id: 'T-GUT',
    name: 'Comprehensive stool analysis',
    lab: 'Ampath',
    price: R(2900),
    turnaround: '14 days',
  },
  { id: 'T-VTD', name: 'Vitamin D', lab: 'Lancet', price: R(480), turnaround: '2 days' },
  { id: 'T-IRN', name: 'Iron studies', lab: 'Lancet', price: R(520), turnaround: '1 day' },
  { id: 'T-CRP', name: 'hs-CRP', lab: 'Ampath', price: R(310), turnaround: '1 day' },
  { id: 'T-OAT', name: 'Organic acids', lab: 'Ampath', price: R(3200), turnaround: '14 days' },
];

export const INVENTORY: InventoryItem[] = [
  {
    id: 'I-MAG',
    name: 'Magnesium glycinate 300mg',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 60,
    price: R(290),
    kind: 'Supplement',
  },
  {
    id: 'I-OM3',
    name: 'Omega-3 1000mg',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 120,
    price: R(420),
    kind: 'Supplement',
  },
  {
    id: 'I-VD3',
    name: 'Vitamin D3 2000IU',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 60,
    price: R(150),
    kind: 'Supplement',
  },
  {
    id: 'I-BCX',
    name: 'Methylated B complex',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 60,
    price: R(360),
    kind: 'Supplement',
  },
  {
    id: 'I-ASH',
    name: 'Ashwagandha 600mg',
    form: 'Tablet',
    unit: 'tablets',
    packSize: 60,
    price: R(310),
    kind: 'Supplement',
  },
  {
    id: 'I-PRO',
    name: 'Probiotic 50 billion',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 30,
    price: R(480),
    kind: 'Supplement',
  },
  {
    id: 'I-GLY',
    name: 'Glycine powder',
    form: 'Powder',
    unit: 'scoops',
    packSize: 90,
    price: R(260),
    kind: 'Supplement',
  },
  {
    id: 'I-DHE',
    name: 'DHEA 25mg, compounded',
    form: 'Capsule',
    unit: 'capsules',
    packSize: 30,
    price: R(650),
    kind: 'Compounded',
  },
  {
    id: 'I-PRG',
    name: 'Progesterone cream 3%, compounded',
    form: 'Cream',
    unit: 'pumps',
    packSize: 60,
    price: R(780),
    kind: 'Compounded',
  },
  {
    id: 'I-BPC',
    name: 'BPC-157 peptide',
    form: 'Injection',
    unit: 'doses',
    packSize: 10,
    price: R(1900),
    kind: 'Peptide',
  },
  {
    id: 'I-LEV',
    name: 'Levothyroxine 50mcg',
    form: 'Tablet',
    unit: 'tablets',
    packSize: 28,
    price: R(110),
    kind: 'Scheduled',
  },
  {
    id: 'I-MET',
    name: 'Metformin 500mg',
    form: 'Tablet',
    unit: 'tablets',
    packSize: 30,
    price: R(120),
    kind: 'Scheduled',
  },
];

const line = (
  id: string,
  itemId: string,
  weeks: number,
  unitsPerDose: number,
  dosesPerDay: number,
  timing: PlanLine['timing'] = 'Morning',
  application: PlanLine['application'] = 'Every day',
): PlanLine => ({
  id,
  itemId,
  interventionWeeks: weeks,
  application,
  timing,
  unitsPerDose,
  dosesPerDay,
});

const ANSWERS = (energy: string, sleep: string, stress: string, gut: string) => [
  { section: 'Energy', question: 'How is your energy across the day?', answer: energy },
  { section: 'Sleep', question: 'How do you sleep?', answer: sleep },
  { section: 'Stress', question: 'What does stress look like for you?', answer: stress },
  { section: 'Digestion', question: 'Anything about digestion we should know?', answer: gut },
  {
    section: 'History',
    question: 'Conditions or medication?',
    answer: 'None diagnosed. Occasional ibuprofen.',
  },
];
const SCORES = (e: number, s: number, st: number, g: number, f: number) => [
  { label: 'Energy', value: e },
  { label: 'Sleep', value: s },
  { label: 'Stress resilience', value: st },
  { label: 'Digestion', value: g },
  { label: 'Focus', value: f },
];

function client(
  id: string,
  name: string,
  email: string,
  phone: string,
  sex: Client['sex'],
  age: number,
  intakeDaysAgo: number,
  goal: string,
  x: Partial<Client>,
): Client {
  return {
    id,
    name,
    email,
    phone,
    sex,
    age,
    intakeAt: rel(-intakeDaysAgo, 8),
    goal,
    answers: ANSWERS(
      'Crash around 3pm most days.',
      'Wake at 3am and struggle to get back to sleep.',
      'Long days, constant deadlines.',
      'Bloating after lunch.',
    ),
    scores: SCORES(4, 3, 5, 6, 5),
    prepNotes: '',
    discovery: {},
    tests: { ids: [], status: 'Draft' },
    results: { status: 'Waiting', markers: [] },
    plan: { versions: [], draft: { overview: '', lines: [] }, status: 'Draft' },
    prescriptions: [],
    reviewCall: { status: 'Locked' },
    sessions: [],
    caspian: [],
    concerns: [],
    notes: [],
    ...x,
  };
}

const MARKERS_A = [
  { name: 'Cortisol, morning', result: '9.1 nmol/L', range: '10 – 20', flag: 'Low' as const },
  { name: 'DHEA-S', result: '2.1 µmol/L', range: '2.6 – 11.0', flag: 'Low' as const },
  { name: 'TSH', result: '2.9 mIU/L', range: '0.4 – 4.0', flag: 'Normal' as const },
  { name: 'Vitamin D', result: '48 nmol/L', range: '75 – 250', flag: 'Low' as const },
  { name: 'hs-CRP', result: '0.8 mg/L', range: '< 1.0', flag: 'Normal' as const },
];

export function seedState(): State {
  return {
    version: SEED_VERSION,
    me: null,
    practitioners: PRACTITIONERS,
    tests: TESTS,
    inventory: INVENTORY,
    settings: { ngoieApprovesTests: false, callMinutes: 90, scriptBy: 'Dr Ngoie' },
    read: [],
    busy: {
      'PX-1': [
        rel(1, 10),
        rel(1, 11),
        rel(2, 9),
        rel(2, 14),
        rel(3, 10),
        rel(4, 15),
        rel(5, 9),
        rel(6, 13),
      ],
      'PX-2': [
        rel(1, 9),
        rel(1, 14),
        rel(2, 10),
        rel(2, 11),
        rel(3, 14),
        rel(3, 15),
        rel(4, 9),
        rel(5, 10),
        rel(5, 11),
      ],
      'PX-3': [],
    },
    activity: [],
    clients: [
      client(
        'CL-108',
        'Ruan van der Merwe',
        'ruan.vdm@example.co.za',
        '+27 82 555 0301',
        'Male',
        44,
        1,
        'Get my energy back without coffee',
        {
          answers: ANSWERS(
            'Exhausted by mid-afternoon.',
            'Fall asleep fine, wake unrefreshed.',
            'Running a business, two small kids.',
            'Reflux most evenings.',
          ),
          scores: SCORES(3, 4, 4, 3, 5),
        },
      ),
      client(
        'CL-107',
        'Kirsten Adams',
        'kirsten.adams@example.co.za',
        '+27 83 555 0302',
        'Female',
        38,
        4,
        'Understand why I feel wired and tired',
        {
          prepNotes:
            'Pattern looks like HPA strain: 3am waking, afternoon crash, high-pressure job. Ask about cycle changes and caffeine.',
          discovery: { at: rel(0, 15) },
        },
      ),
      client(
        'CL-106',
        'Daniel Okafor',
        'daniel.okafor@example.co.za',
        '+27 84 555 0303',
        'Male',
        41,
        9,
        'Lose the belly fat that will not move',
        {
          prepNotes:
            'Waist gain, sugar cravings, poor sleep. Likely insulin resistance. Check A1c and lipids.',
          discovery: { at: rel(-5, 11), outcome: 'Proceed', termMonths: 12 },
          tests: { ids: ['T-A1C', 'T-LIP', 'T-MHP'], status: 'Draft' },
          scores: SCORES(5, 4, 6, 6, 6),
          sessions: [
            { id: 'S-1', by: 'Danielle', kind: 'Lifestyle', at: rel(1, 10), status: 'Booked' },
          ],
        },
      ),
      client(
        'CL-105',
        'Lerato Moloi',
        'lerato.moloi@example.co.za',
        '+27 81 555 0304',
        'Female',
        35,
        21,
        'Fix my sleep and anxiety',
        {
          prepNotes: 'Anxiety with poor sleep onset. Hormone panel and cortisol rhythm.',
          discovery: { at: rel(-18, 10), outcome: 'Proceed', termMonths: 6 },
          tests: {
            ids: ['T-FHP', 'T-COR', 'T-VTD', 'T-CRP', 'T-THY'],
            status: 'Paid',
            quoteRef: 'QT-0431',
            sentAt: rel(-16, 12),
          },
          results: {
            status: 'Arrived',
            arrivedAt: rel(-1, 14),
            file: 'Lancet-Ampath-results-CL-105.pdf',
            markers: MARKERS_A,
          },
          plan: {
            versions: [],
            draft: {
              overview:
                'Low morning cortisol and DHEA with low vitamin D. The picture fits HPA axis under-function from sustained stress, which explains the 3am waking and afternoon fatigue.',
              lines: [line('L-1', 'I-VD3', 12, 1, 1), line('L-2', 'I-MAG', 12, 2, 1, 'Before bed')],
            },
            status: 'Draft',
          },
          sessions: [
            {
              id: 'S-2',
              by: 'Danielle',
              kind: 'Lifestyle',
              at: rel(-14, 10),
              status: 'Done',
              notes: 'Sleep hygiene basics. Screens off at 21:00.',
            },
            {
              id: 'S-3',
              by: 'Danielle',
              kind: 'Lifestyle',
              at: rel(-7, 10),
              status: 'Done',
              notes: 'Morning light walk added.',
            },
            { id: 'S-4', by: 'Danielle', kind: 'Lifestyle', at: rel(0, 11), status: 'Booked' },
          ],
        },
      ),
      client(
        'CL-104',
        'Naledi Dlamini',
        'naledi.dlamini@example.co.za',
        '+27 82 555 0142',
        'Female',
        34,
        35,
        'More energy and steady weight',
        {
          discovery: { at: rel(-32, 9), outcome: 'Proceed', termMonths: 6 },
          tests: {
            ids: ['T-FBC', 'T-THY', 'T-A1C', 'T-VTD'],
            status: 'Paid',
            quoteRef: 'QT-0412',
            sentAt: rel(-30, 12),
          },
          results: {
            status: 'Arrived',
            arrivedAt: rel(-12, 10),
            file: 'Lancet-results-CL-104.pdf',
            markers: [
              { name: 'HbA1c', result: '5.8%', range: '< 5.7%', flag: 'High' },
              { name: 'TSH', result: '3.6 mIU/L', range: '0.4 – 4.0', flag: 'Normal' },
              { name: 'Vitamin D', result: '52 nmol/L', range: '75 – 250', flag: 'Low' },
            ],
          },
          plan: {
            versions: [
              {
                n: 1,
                overview: 'Early insulin resistance with low vitamin D.',
                lines: [
                  line('L-1', 'I-MET', 12, 1, 2, 'With meals'),
                  line('L-2', 'I-VD3', 12, 1, 1),
                ],
                submittedAt: rel(-8, 16),
                decision: 'Amend',
                reason:
                  'Metformin is premature at 5.8%. Start with lifestyle, remove it and recheck HbA1c in 12 weeks.',
                decidedAt: rel(-7, 9),
              },
              {
                n: 2,
                overview:
                  'Early insulin resistance with low vitamin D. Lifestyle first with a 12 week recheck of HbA1c.',
                lines: [
                  line('L-1', 'I-VD3', 12, 1, 1),
                  line('L-2', 'I-MAG', 12, 2, 1, 'Before bed'),
                  line('L-3', 'I-OM3', 12, 2, 1, 'With meals'),
                ],
                submittedAt: rel(-1, 17),
              },
            ],
            draft: { overview: '', lines: [] },
            status: 'With Dr Ngoie',
          },
          sessions: [
            { id: 'S-5', by: 'Danielle', kind: 'Lifestyle', at: rel(-6, 10), status: 'Done' },
            {
              id: 'S-6',
              by: 'Justin Maguire',
              kind: 'Preventative medicine',
              at: rel(-10, 14),
              status: 'Done',
            },
          ],
        },
      ),
      client(
        'CL-103',
        'Sipho Ndlovu',
        'sipho.ndlovu@example.co.za',
        '+27 83 555 0198',
        'Male',
        41,
        60,
        'Stay sharp and healthy into my 50s',
        {
          discovery: { at: rel(-58, 9), outcome: 'Proceed', termMonths: 18 },
          tests: {
            ids: ['T-MHP', 'T-LIP', 'T-CRP'],
            status: 'Paid',
            quoteRef: 'QT-0388',
            sentAt: rel(-55, 12),
          },
          results: {
            status: 'Arrived',
            arrivedAt: rel(-40, 10),
            file: 'Lancet-results-CL-103.pdf',
            markers: [
              {
                name: 'Testosterone, total',
                result: '11.2 nmol/L',
                range: '8.6 – 29',
                flag: 'Normal',
              },
              { name: 'LDL cholesterol', result: '3.4 mmol/L', range: '< 3.0', flag: 'High' },
              { name: 'hs-CRP', result: '1.9 mg/L', range: '< 1.0', flag: 'High' },
            ],
          },
          plan: {
            versions: [
              {
                n: 1,
                overview:
                  'Raised LDL and low-grade inflammation. Omega-3 and magnesium with a fortnightly review.',
                lines: [
                  line('L-1', 'I-OM3', 16, 2, 2, 'With meals'),
                  line('L-2', 'I-MAG', 16, 1, 1, 'Before bed'),
                ],
                submittedAt: rel(-30, 16),
                decision: 'Accepted',
                decidedAt: rel(-28, 9),
              },
            ],
            draft: { overview: '', lines: [] },
            status: 'Approved',
          },
          reviewCall: { status: 'To book', minutes: 90 },
        },
      ),
      client(
        'CL-102',
        'Musa Zulu',
        'musa.zulu@example.co.za',
        '+27 81 555 0102',
        'Male',
        45,
        120,
        'Lower blood pressure without more pills',
        {
          discovery: { at: rel(-118, 9), outcome: 'Proceed', termMonths: 12 },
          tests: {
            ids: ['T-LIP', 'T-A1C', 'T-CRP'],
            status: 'Paid',
            quoteRef: 'QT-0301',
            sentAt: rel(-115, 12),
          },
          results: {
            status: 'Arrived',
            arrivedAt: rel(-100, 10),
            file: 'Ampath-results-CL-102.pdf',
            markers: [
              { name: 'LDL cholesterol', result: '3.1 mmol/L', range: '< 3.0', flag: 'High' },
            ],
          },
          plan: {
            versions: [
              {
                n: 1,
                overview: 'Mild dyslipidaemia, stress-driven blood pressure.',
                lines: [
                  line('L-1', 'I-OM3', 12, 2, 1, 'With meals'),
                  line('L-2', 'I-ASH', 12, 1, 2, 'Morning and evening'),
                ],
                submittedAt: rel(-95, 16),
                decision: 'Accepted',
                decidedAt: rel(-94, 9),
              },
            ],
            draft: { overview: '', lines: [] },
            status: 'Approved',
          },
          prescriptions: [
            {
              id: 'RX-1',
              itemId: 'I-BPC',
              dose: '250mcg daily',
              instructions: 'Subcutaneous, 10 days, then review.',
              at: rel(-80, 10),
            },
          ],
          reviewCall: {
            status: 'Done',
            at: rel(-85, 9),
            minutes: 90,
            scriptDone: true,
            consent: true,
            recorded: true,
            notes: 'Plan accepted. Starting on Monday.',
          },
          interventionsStarted: rel(-82, 9),
          sessions: [
            {
              id: 'S-7',
              by: 'Danielle',
              kind: 'Lifestyle',
              at: rel(-7, 9),
              status: 'Done',
              notes: 'Walking 8k steps on 5 days.',
            },
            { id: 'S-8', by: 'Danielle', kind: 'Lifestyle', at: rel(0, 9), status: 'Booked' },
            {
              id: 'S-9',
              by: 'Justin Maguire',
              kind: 'Preventative medicine',
              at: rel(-14, 14),
              status: 'Done',
            },
            {
              id: 'S-10',
              by: 'Justin Maguire',
              kind: 'Preventative medicine',
              at: rel(0, 14),
              status: 'Booked',
            },
          ],
          caspian: [
            {
              id: 'CR-1',
              at: rel(-40, 10),
              by: 'Justin Maguire',
              scores: [
                { label: 'Sleep rhythm', value: 6 },
                { label: 'Meal timing', value: 5 },
                { label: 'Light exposure', value: 7 },
                { label: 'Activity rhythm', value: 6 },
              ],
              summary: 'Evening meals still late. Move dinner before 19:00.',
            },
          ],
          concerns: [
            {
              id: 'MC-1',
              at: rel(-1, 16),
              raisedBy: 'Justin Maguire',
              text: 'Home BP readings 150/95 on three mornings this week despite good adherence. Needs a medical look.',
              urgency: 'Soon',
              status: 'Open',
            },
          ],
        },
      ),
      client(
        'CL-101',
        'Thandiwe Nkosi',
        'thandiwe.nkosi@example.co.za',
        '+27 84 555 0121',
        'Female',
        29,
        15,
        'Clear skin and regular cycles',
        {
          discovery: {
            at: rel(-12, 9),
            outcome: 'Not proceeding',
            reason: 'Wants to wait until after her move in March. Follow up in February.',
          },
        },
      ),
    ],
  };
}

export const daysFromNow = (iso: string) =>
  Math.round((new Date(iso).getTime() - Date.now()) / day);
