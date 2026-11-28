import { useState } from 'react';
import Room from './screens/Room';
import Schedule from './screens/Schedule';
import Tasks from './screens/Tasks';
import Summary from './screens/Summary';
import { ToastViewport, useToasts } from './toasts';
import {
  SEED_TASKS,
  initialBusyKeys,
  type RoomInfo,
  type SlotRef,
  type Task,
} from './data';

type TabId = 'room' | 'schedule' | 'tasks' | 'summary';

const TABS: { id: TabId; label: string }[] = [
  { id: 'room', label: 'Room' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'summary', label: 'Summary' },
];

/**
 * Shared demo state for one connected flow:
 * Room (sign in + join) -> Schedule (busy grid + picked slot) -> Tasks
 * (shared task list) -> Summary (counts + context). Local React state only.
 */
export default function App() {
  const [tab, setTab] = useState<TabId>('room');
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const { toasts, push } = useToasts();

  // Room
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomInfo | null>(null);

  // Schedule
  const [busy, setBusy] = useState<Set<string>>(() => new Set(initialBusyKeys()));
  const [template, setTemplate] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<SlotRef | null>(null);

  const resetDemo = () => {
    setTab('room');
    setTasks(SEED_TASKS);
    setSignedIn(null);
    setRoom(null);
    setBusy(new Set(initialBusyKeys()));
    setTemplate(null);
    setPicked(null);
    push('Demo reset — back to Room');
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              SS
            </span>
            <div>
              <h1>SyncSquad</h1>
              <p className="brand-sub">Group Schedule Matcher and Contribution Tracker</p>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="badge" title="This build runs on local dummy data only.">
              Prototype — dummy data
            </span>
            <button
              type="button"
              className="link-btn reset-btn"
              onClick={resetDemo}
              aria-label="Reset demo: clear all local state and return to the Room tab"
            >
              Reset demo
            </button>
          </div>
        </div>

        <nav className="tabs" aria-label="Screens">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'tab is-active' : 'tab'}
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        <div className="screen-wrap" key={tab}>
          {tab === 'room' && (
            <Room
              signedIn={signedIn}
              room={room}
              onSignIn={setSignedIn}
              onSignOut={() => setSignedIn(null)}
              onJoin={(code) => {
                setRoom({ code, method: 'joined' });
                push(`Room joined — code ${code}`);
              }}
              onCreate={(code) => {
                setRoom({ code, method: 'created' });
                push(`Room created — code ${code}`);
              }}
              onLeaveRoom={() => setRoom(null)}
              onContinue={() => setTab('schedule')}
              onToast={push}
            />
          )}
          {tab === 'schedule' && (
            <Schedule
              busy={busy}
              setBusy={setBusy}
              template={template}
              setTemplate={setTemplate}
              picked={picked}
              setPicked={setPicked}
              onToast={push}
            />
          )}
          {tab === 'tasks' && (
            <Tasks tasks={tasks} setTasks={setTasks} picked={picked} onToast={push} />
          )}
          {tab === 'summary' && (
            <Summary tasks={tasks} room={room} picked={picked} signedIn={signedIn} />
          )}
        </div>
      </main>

      <footer className="footer">
        <p>
          Case 1 — Smarter Campus and Learning · Team “Jagang Mas? HIHUUU” · STACK 2026 semifinal.
        </p>
        <p className="muted">
          UI prototype in React + Vite + TypeScript with dummy data. The declared product is Flutter
          Web + Firebase and is not built here; nothing is saved to a server.
        </p>
      </footer>

      <ToastViewport toasts={toasts} />
    </div>
  );
}
