/* Practitioner platform records (Miro: AC Workflow · 2 · Practitioner workflow). Money in cents, dates ISO. */

export type PractitionerRole = 'Coach' | 'Doctor' | 'Lifestyle';
export type Practitioner = {
  id: string;
  name: string;
  email: string;
  role: PractitionerRole;
  title: string;
};

export type Stage =
  | 'New intake'
  | 'Discovery call'
  | 'Tests'
  | 'Awaiting results'
  | 'Findings and plan'
  | 'Medical review'
  | 'Review call'
  | 'Coaching'
  | 'Not proceeding';

export type Answer = { section: string; question: string; answer: string };
export type Score = { label: string; value: number };

export type TestItem = { id: string; name: string; lab: string; price: number; turnaround: string };
export type InventoryItem = {
  id: string;
  name: string;
  form: 'Capsule' | 'Tablet' | 'Powder' | 'Drops' | 'Injection' | 'Cream';
  unit: string;
  packSize: number;
  price: number;
  kind: 'Supplement' | 'Compounded' | 'Peptide' | 'Scheduled';
};

export type PlanLine = {
  id: string;
  itemId: string;
  interventionWeeks: number;
  application: 'Every day' | 'Weekdays' | 'Alternate days' | 'Five days on, two off';
  timing: 'Morning' | 'Evening' | 'With meals' | 'Before bed' | 'Morning and evening';
  unitsPerDose: number;
  dosesPerDay: number;
};

export type Decision = 'Accepted' | 'Amend' | 'Rejected';
export type PlanVersion = {
  n: number;
  overview: string;
  lines: PlanLine[];
  submittedAt: string;
  decision?: Decision;
  reason?: string;
  decidedAt?: string;
};

export type Marker = {
  name: string;
  result: string;
  range: string;
  flag: 'Normal' | 'High' | 'Low';
};

export type Rx = {
  id: string;
  itemId: string;
  dose: string;
  instructions: string;
  at: string;
};

export type Session = {
  id: string;
  by: string;
  kind: 'Lifestyle' | 'Preventative medicine';
  at: string;
  status: 'Booked' | 'Done' | 'Missed';
  notes?: string;
};

export type Caspian = { id: string; at: string; by: string; scores: Score[]; summary: string };

export type Concern = {
  id: string;
  at: string;
  raisedBy: string;
  text: string;
  urgency: 'Routine' | 'Soon' | 'Urgent';
  status: 'Open' | 'Answered';
  response?: string;
  answeredAt?: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  sex: 'Female' | 'Male';
  age: number;
  intakeAt: string;
  goal: string;
  answers: Answer[];
  scores: Score[];
  prepNotes: string;
  discovery: {
    at?: string;
    outcome?: 'Proceed' | 'Not proceeding';
    termMonths?: 6 | 12 | 18;
    reason?: string;
  };
  tests: {
    ids: string[];
    status: 'Draft' | 'Awaiting the doctor' | 'Quoted' | 'Paid';
    quoteRef?: string;
    adminFallback?: boolean;
    sentAt?: string;
  };
  results: { status: 'Waiting' | 'Arrived'; arrivedAt?: string; file?: string; markers: Marker[] };
  plan: {
    versions: PlanVersion[];
    draft: { overview: string; lines: PlanLine[] };
    status: 'Draft' | 'With the doctor' | 'Returned' | 'Approved';
  };
  prescriptions: Rx[];
  reviewCall: {
    status: 'Locked' | 'To book' | 'Booked' | 'Done';
    at?: string;
    minutes?: 60 | 90;
    scriptDone?: boolean;
    consent?: boolean;
    recorded?: boolean;
    notes?: string;
  };
  sessions: Session[];
  caspian: Caspian[];
  concerns: Concern[];
  notes: { id: string; at: string; by: string; body: string }[];
  interventionsStarted?: string;
};

export type Activity = { id: string; at: string; who: string; text: string; clientId: string };

export type State = {
  version: number;
  me: string | null;
  practitioners: Practitioner[];
  clients: Client[];
  tests: TestItem[];
  inventory: InventoryItem[];
  busy: Record<string, string[]>;
  activity: Activity[];
  settings: {
    ngoieApprovesTests: boolean;
    callMinutes: 60 | 90;
    scriptBy: 'Doctor' | 'Coach' | 'Both';
  };
  read: string[];
};
