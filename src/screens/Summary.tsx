import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DAYS,
  MEMBERS,
  formatHour,
  mockVerifyUrl,
  type Member,
  type RoomInfo,
  type SlotRef,
  type Task,
} from '../data';

type Row = {
  member: Member;
  claimed: number;
  proof: number;
  done: number;
  hours: number;
};

function computeRows(tasks: Task[]): Row[] {
  return MEMBERS.map((member) => {
    const owned = tasks.filter((t) => t.owner === member);
    return {
      member,
      claimed: owned.length,
      proof: owned.filter((t) => t.status === 'proof' || t.status === 'done').length,
      done: owned.filter((t) => t.status === 'done').length,
      hours: owned.filter((t) => t.status === 'done').reduce((s, t) => s + t.hours, 0),
    };
  });
}

type Props = {
  tasks: Task[];
  room: RoomInfo | null;
  picked: SlotRef | null;
  signedIn: string | null;
};

export default function Summary({ tasks, room, picked, signedIn }: Props) {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const rows = useMemo(() => computeRows(tasks), [tasks]);
  const verifyUrl = mockVerifyUrl(room?.code ?? null);

  const totals = rows.reduce(
    (acc, r) => ({
      claimed: acc.claimed + r.claimed,
      proof: acc.proof + r.proof,
      done: acc.done + r.done,
      hours: acc.hours + r.hours,
    }),
    { claimed: 0, proof: 0, done: 0, hours: 0 },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    window.setTimeout(() => setCopied('idle'), 2500);
  };

  return (
    <section className="screen">
      <div className="screen-head">
        <h2>Contribution summary</h2>
        <p className="muted">
          One page for <strong>Week 3 prototype</strong>. Counts are computed from the shared dummy
          tasks — they change as soon as you use the Tasks screen.
        </p>
        <ul className="context-row" aria-label="Current demo context">
          <li>
            <span className="picker-label">Room</span>
            <span className="context-value">{room ? room.code : 'not joined yet'}</span>
          </li>
          <li>
            <span className="picker-label">Meeting slot</span>
            <span className="context-value">
              {picked
                ? `${DAYS[picked.day]} ${formatHour(picked.hour)}–${formatHour(picked.hour + 1)}`
                : 'not picked yet'}
            </span>
          </li>
          <li>
            <span className="picker-label">Viewing as</span>
            <span className="context-value">
              Ichlasul Amal{signedIn ? ` · ${signedIn}` : ' · not signed in'}
            </span>
          </li>
        </ul>
      </div>

      <div className="stats-row">
        <Stat label="Claimed" value={totals.claimed} />
        <Stat label="Proof submitted" value={totals.proof} />
        <Stat label="Done" value={totals.done} />
        <Stat label="Hours logged" value={totals.hours} />
      </div>

      <div className="table-wrap">
        <table className="table">
          <caption className="muted">Per-member contribution (dummy data)</caption>
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col" className="num">Claimed</th>
              <th scope="col" className="num">Proof</th>
              <th scope="col" className="num">Done</th>
              <th scope="col" className="num">Hours</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.member}>
                <th scope="row">
                  {r.member}
                  {r.member === 'Ichlasul' && <span className="tag tag-ok">you</span>}
                </th>
                <td className="num">{r.claimed}</td>
                <td className="num">{r.proof}</td>
                <td className="num">{r.done}</td>
                <td className="num">{r.hours}h</td>
              </tr>
            ))}
            <tr className="total-row">
              <th scope="row">Total</th>
              <td className="num">{totals.claimed}</td>
              <td className="num">{totals.proof}</td>
              <td className="num">{totals.done}</td>
              <td className="num">{totals.hours}h</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="verify">
        <div>
          <p className="picker-label">Verification link</p>
          <p className="verify-url">{verifyUrl}</p>
          <p className="muted small">
            Placeholder URL on example.com with this room’s code in it. The real verification
            service is a teammate’s scope and is not wired up here.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={copy}>
          Copy verification link
        </button>
        <p className="copy-state" role="status">
          {copied === 'ok' && 'Copied to clipboard (mock link).'}
          {copied === 'fail' && 'Clipboard blocked by the browser — select the URL manually.'}
        </p>
      </div>

      <div className="note">
        <strong>Prototype — dummy data:</strong> these numbers come from local React state, not
        from Firebase or any backend. Room, meeting slot and identity above come from the other
        tabs of this same demo. The contribution-summary API is still in development by another
        teammate; treat this screen as a layout review, not a finished feature.
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  const display = useCountUp(value);
  const [pulse, setPulse] = useState(false);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 650);
    return () => window.clearTimeout(timer);
  }, [value]);

  return (
    <div className={`stat${pulse ? ' is-changed' : ''}`}>
      <span className={`stat-value${pulse ? ' is-pulse' : ''}`}>{display}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/** Eased count-up so Summary numbers visibly react when a task changes. */
function useCountUp(value: number, ms = 500): number {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    if (fromRef.current === value) return;
    const from = fromRef.current;
    const to = value;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = Math.round(from + (to - from) * eased);
      fromRef.current = current;
      setDisplay(current);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);

  return display;
}
