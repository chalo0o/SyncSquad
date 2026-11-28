// Dummy data only. Nothing here comes from a server, database or API.

export type Member = 'Ichlasul' | 'Raditya' | 'Faiz' | 'Reisyal';

export const MEMBERS: Member[] = ['Ichlasul', 'Raditya', 'Faiz', 'Reisyal'];

/** The signed-in person in this prototype (mock identity). */
export const CURRENT_USER: Member = 'Ichlasul';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Grid rows: 08:00 to 20:00 inclusive (start hour of each one-hour slot). */
export const HOURS: number[] = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

export function formatHour(h: number): string {
  return `${String(h).padStart(2, '0')}:00`;
}

/* ------------------------------------------------------- room / step 1 (mock) */

export const ROOM_NAME = 'Jagang Mas? HIHUUU';

/** Fake campus identity used by the mock sign-in. Nothing is authenticated. */
export const CAMPUS_EMAIL = 'ichlasul.amal@student.campus.ac.id';

export type TeamMember = { short: Member; name: string; role: string };

/** Dummy roster with jobdesk roles from the proposal. */
export const TEAM: TeamMember[] = [
  { short: 'Ichlasul', name: 'Ichlasul Amal', role: 'Frontend & UI/UX' },
  { short: 'Raditya', name: 'Raditya', role: 'Team Lead & Backend/Data' },
  { short: 'Faiz', name: 'Faiz', role: 'Backend & Data' },
  { short: 'Reisyal', name: 'Reisyal', role: 'Infrastructure/Auth/Security' },
];

/** Local, fake invite code. No room is created anywhere. */
export function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `SS-${out}`;
}

/* ---------------------------------------------------------------- schedule */

type Interval = { member: Member; day: number; from: number; to: number };

/** Classes, labs and part-time work — invented for the demo. `to` is exclusive. */
const INTERVALS: Interval[] = [
  // Ichlasul
  { member: 'Ichlasul', day: 0, from: 8, to: 11 },
  { member: 'Ichlasul', day: 0, from: 13, to: 15 },
  { member: 'Ichlasul', day: 1, from: 10, to: 12 },
  { member: 'Ichlasul', day: 2, from: 8, to: 11 },
  { member: 'Ichlasul', day: 3, from: 14, to: 16 },
  { member: 'Ichlasul', day: 4, from: 9, to: 12 },
  { member: 'Ichlasul', day: 5, from: 10, to: 12 },
  // Raditya
  { member: 'Raditya', day: 0, from: 9, to: 11 },
  { member: 'Raditya', day: 1, from: 8, to: 10 },
  { member: 'Raditya', day: 1, from: 14, to: 16 },
  { member: 'Raditya', day: 2, from: 13, to: 15 },
  { member: 'Raditya', day: 3, from: 10, to: 12 },
  { member: 'Raditya', day: 4, from: 8, to: 10 },
  { member: 'Raditya', day: 5, from: 14, to: 16 },
  // Faiz
  { member: 'Faiz', day: 0, from: 14, to: 16 },
  { member: 'Faiz', day: 1, from: 12, to: 14 },
  { member: 'Faiz', day: 2, from: 8, to: 11 },
  { member: 'Faiz', day: 2, from: 16, to: 18 },
  { member: 'Faiz', day: 3, from: 13, to: 15 },
  { member: 'Faiz', day: 4, from: 16, to: 18 },
  { member: 'Faiz', day: 6, from: 9, to: 11 },
  // Reisyal
  { member: 'Reisyal', day: 1, from: 13, to: 16 },
  { member: 'Reisyal', day: 2, from: 9, to: 12 },
  { member: 'Reisyal', day: 3, from: 8, to: 10 },
  { member: 'Reisyal', day: 3, from: 16, to: 18 },
  { member: 'Reisyal', day: 4, from: 10, to: 13 },
  { member: 'Reisyal', day: 5, from: 9, to: 11 },
  { member: 'Reisyal', day: 6, from: 10, to: 12 },
];

export function cellKey(member: Member, day: number, hour: number): string {
  return `${member}|${day}|${hour}`;
}

/** Flat list of "member|day|hour" keys for the seed schedule. */
export function initialBusyKeys(): string[] {
  const keys: string[] = [];
  for (const iv of INTERVALS) {
    for (let h = iv.from; h < iv.to; h += 1) {
      keys.push(cellKey(iv.member, iv.day, h));
    }
  }
  return keys;
}

/* ------------------------------------------------------------------- tasks */

export type TaskStatus = 'todo' | 'claimed' | 'proof' | 'done';

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To Do',
  claimed: 'Claimed',
  proof: 'Proof submitted',
  done: 'Done',
};

export type Task = {
  id: string;
  title: string;
  hours: number; // always under 2h in this prototype
  deadline: string; // display string, dummy
  owner: Member | null;
  status: TaskStatus;
  proofUrl: string; // mock link, never uploaded anywhere
};

export const SEED_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Sketch the timetable grid layout',
    hours: 1.5,
    deadline: 'Wed 22:00',
    owner: null,
    status: 'todo',
    proofUrl: '',
  },
  {
    id: 't2',
    title: 'Write the dummy schedule dataset',
    hours: 1,
    deadline: 'Wed 22:00',
    owner: null,
    status: 'todo',
    proofUrl: '',
  },
  {
    id: 't3',
    title: 'Build the four task-board columns',
    hours: 2,
    deadline: 'Thu 20:00',
    owner: 'Raditya',
    status: 'claimed',
    proofUrl: '',
  },
  {
    id: 't4',
    title: 'Draft the contribution summary table',
    hours: 1,
    deadline: 'Thu 20:00',
    owner: 'Faiz',
    status: 'claimed',
    proofUrl: '',
  },
  {
    id: 't5',
    title: 'Screenshot the grid on a small screen',
    hours: 0.5,
    deadline: 'Fri 18:00',
    owner: 'Reisyal',
    status: 'proof',
    proofUrl: 'https://example.com/proof/grid-mobile.png',
  },
  {
    id: 't6',
    title: 'Proofread the prototype notes',
    hours: 1,
    deadline: 'Fri 18:00',
    owner: 'Ichlasul',
    status: 'done',
    proofUrl: 'https://example.com/proof/notes-review.png',
  },
];

/** Placeholder proof link used when a member submits without typing one. */
export function mockProofUrl(id: string): string {
  return `https://example.com/proof/${id}-evidence.png`;
}

/* ------------------------------------------------------- shared demo state */

/** Room created/joined in the mock Step 1 flow (held in App state). */
export type RoomInfo = { code: string; method: 'joined' | 'created' };

/** A picked meeting slot: day index + start hour. */
export type SlotRef = { day: number; hour: number };

/**
 * Fake verification URL for Summary. Placeholder host only (example.com),
 * with the current room code baked in so the flow reads as connected.
 */
export function mockVerifyUrl(roomCode: string | null): string {
  const room = encodeURIComponent(roomCode ?? 'no-room');
  return `https://example.com/syncsquad/verify/${room}/jagang-mas-hihuuu?batch=week-3`;
}
