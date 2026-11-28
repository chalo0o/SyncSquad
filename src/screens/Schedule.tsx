import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import {
  DAYS,
  HOURS,
  MEMBERS,
  cellKey,
  formatHour,
  type Member,
  type SlotRef,
} from '../data';

type Props = {
  busy: Set<string>;
  setBusy: Dispatch<SetStateAction<Set<string>>>;
  template: string[] | null;
  setTemplate: Dispatch<SetStateAction<string[] | null>>;
  picked: SlotRef | null;
  setPicked: Dispatch<SetStateAction<SlotRef | null>>;
  onToast: (msg: string) => void;
};

export default function Schedule(props: Props) {
  const { busy, setBusy, template, setTemplate, picked, setPicked, onToast } = props;

  const [activeMember, setActiveMember] = useState<Member>('Ichlasul');
  const [showShared, setShowShared] = useState(true);
  const [activeCell, setActiveCell] = useState<SlotRef | null>({ day: 2, hour: 14 });
  const [draggingMember, setDraggingMember] = useState<Member | null>(null);

  const isBusy = (member: Member, day: number, hour: number) =>
    busy.has(cellKey(member, day, hour));

  const freeForAll = (day: number, hour: number) =>
    MEMBERS.every((m) => !isBusy(m, day, hour));

  const busyCount = (member: Member) => {
    let n = 0;
    for (const key of busy) if (key.startsWith(`${member}|`)) n += 1;
    return n;
  };

  const toggleBusy = (day: number, hour: number) => {
    const key = cellKey(activeMember, day, hour);
    setBusy((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  /** Drag a member chip onto a cell: mark that member busy there. */
  const dropMember = (member: Member, day: number, hour: number) => {
    const key = cellKey(member, day, hour);
    const slot = `${DAYS[day]} ${formatHour(hour)}–${formatHour(hour + 1)}`;
    if (busy.has(key)) {
      onToast(`${member} is already busy at ${slot}`);
      return;
    }
    setBusy((prev) => new Set(prev).add(key));
    onToast(`${member} marked busy — ${slot}`);
  };

  const freeSlotCount = useMemo(() => {
    let n = 0;
    for (const d of DAYS.keys()) for (const h of HOURS) if (freeForAll(d, h)) n += 1;
    return n;
  }, [busy]);

  const pickedConflicts = picked
    ? MEMBERS.filter((m) => isBusy(m, picked.day, picked.hour))
    : [];

  return (
    <section className="screen">
      <div className="screen-head">
        <h2>Weekly schedule</h2>
        <p className="muted">
          Slots 08:00–20:00, Monday to Sunday. Four team members, one one-hour row each.
        </p>
      </div>

      <div className="members" role="radiogroup" aria-label="Member whose busy slots you edit">
        {MEMBERS.map((m, i) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={activeMember === m}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', m);
              e.dataTransfer.effectAllowed = 'copy';
              setDraggingMember(m);
            }}
            onDragEnd={() => setDraggingMember(null)}
            className={`chip m-${i}${activeMember === m ? ' is-active' : ''}${
              draggingMember === m ? ' is-dragging' : ''
            }`}
            onClick={() => setActiveMember(m)}
          >
            <span className="chip-dot" aria-hidden="true" />
            {m}
            <span className="chip-count">{busyCount(m)}h busy</span>
          </button>
        ))}
      </div>
      <p className="hint">
        Tap a member, then tap a cell to mark that hour busy — or drag a member chip onto a cell.
      </p>

      <div className="grid-scroll">
        <div
          className="grid"
          style={{ gridTemplateColumns: `58px repeat(${DAYS.length}, minmax(54px, 1fr))` }}
        >
          <div className="cell corner" aria-hidden="true" />
          {DAYS.map((d) => (
            <div key={d} className="cell head">
              {d}
            </div>
          ))}

          {HOURS.map((hour) => (
            <HourRow
              key={hour}
              hour={hour}
              days={DAYS}
              activeMember={activeMember}
              showShared={showShared}
              activeCell={activeCell}
              picked={picked}
              isBusy={isBusy}
              freeForAll={freeForAll}
              onPick={(day) => {
                const ref = { day, hour };
                setActiveCell(ref);
                toggleBusy(day, hour);
              }}
              onDropMember={dropMember}
            />
          ))}
        </div>
      </div>

      <ul className="legend" aria-label="Grid legend">
        {MEMBERS.map((m, i) => (
          <li key={m} className={`m-${i}`}>
            <span className="swatch" aria-hidden="true" />
            {m}
          </li>
        ))}
        <li className="legend-sep" aria-hidden="true" />
        <li className="legend-free">
          <span className="swatch swatch-free" aria-hidden="true" />
          free for all 4
        </li>
        <li className="legend-busy">
          <span className="swatch swatch-busy" aria-hidden="true" />
          someone busy
        </li>
      </ul>

      <div className="controls">
        <label className="switch">
          <input
            type="checkbox"
            checked={showShared}
            onChange={(e) => setShowShared(e.target.checked)}
          />
          <span>Show shared free slots</span>
        </label>
        <p className="stats">
          {freeSlotCount} of {DAYS.length * HOURS.length} slots are free for all four members.
        </p>
      </div>

      <div className="controls">
        <button
          type="button"
          className="btn btn-primary"
          aria-describedby="template-status"
          onClick={() => {
            setTemplate([...busy]);
            onToast('Template saved for this week (local only)');
          }}
        >
          Save as weekly template
        </button>
        <span className="tag">prototype action</span>
        <p className="stats" id="template-status" role="status">
          {template
            ? `Template saved for this week (local only) — ${template.length} busy slots kept in this tab.`
            : 'Saves the current busy grid as a reusable weekly template. Not stored anywhere yet.'}
        </p>
      </div>

      <div className="note">
        <strong>How matching works:</strong> a slot is shared only when none of the four busy
        lists contain that hour — a deterministic intersection of busy intervals, the same
        computation every time. No prediction and no AI involved. Everything on this screen is
        dummy data held in browser memory.
      </div>

      <div className="picker">
        <div className="picker-body">
          <p className="picker-label">Selected slot</p>
          {activeCell ? (
            <p className="picker-value">
              {DAYS[activeCell.day]} {formatHour(activeCell.hour)}–
              {formatHour(activeCell.hour + 1)}
              {freeForAll(activeCell.day, activeCell.hour) ? (
                <span className="tag tag-ok">free for all 4</span>
              ) : (
                <span className="tag tag-warn">
                  busy:{' '}
                  {MEMBERS.filter((m) => isBusy(m, activeCell.day, activeCell.hour)).join(', ')}
                </span>
              )}
            </p>
          ) : (
            <p className="picker-value muted">No cell selected yet.</p>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!activeCell}
          onClick={() => {
            setPicked(activeCell);
            if (activeCell) {
              onToast(
                `Slot picked — ${DAYS[activeCell.day]} ${formatHour(
                  activeCell.hour,
                )}–${formatHour(activeCell.hour + 1)}`,
              );
            }
          }}
        >
          Pick this slot
        </button>
      </div>

      <div className="picked" role="status">
        {picked ? (
          <>
            <span className="tag tag-ok">Confirmed</span>
            <span>
              {DAYS[picked.day]} {formatHour(picked.hour)}–{formatHour(picked.hour + 1)}
              {pickedConflicts.length === 0
                ? ' — clear for all 4 members (dummy confirmation).'
                : ` — ${pickedConflicts.join(', ')} marked busy here (dummy confirmation).`}
            </span>
          </>
        ) : (
          <span className="muted">Nothing confirmed yet. Pick a slot to record it here.</span>
        )}
      </div>
    </section>
  );
}

type RowProps = {
  hour: number;
  days: string[];
  activeMember: Member;
  showShared: boolean;
  activeCell: SlotRef | null;
  picked: SlotRef | null;
  isBusy: (m: Member, d: number, h: number) => boolean;
  freeForAll: (d: number, h: number) => boolean;
  onPick: (day: number) => void;
  onDropMember: (m: Member, day: number, hour: number) => void;
};

function HourRow(props: RowProps) {
  const {
    hour,
    days,
    activeMember,
    showShared,
    activeCell,
    picked,
    isBusy,
    freeForAll,
    onPick,
    onDropMember,
  } = props;

  const major = hour % 4 === 0;
  const [dragOverDay, setDragOverDay] = useState<number | null>(null);

  return (
    <>
      <div className={`cell time${major ? ' is-major' : ''}`}>{formatHour(hour)}</div>
      {days.map((_d, day) => {
        const free = freeForAll(day, hour);
        const isActive = activeCell?.day === day && activeCell?.hour === hour;
        const isPicked = picked?.day === day && picked?.hour === hour;
        const classes = ['cell', 'slot'];
        if (major) classes.push('is-major');
        if (showShared) classes.push(free ? 'is-free' : 'is-busy');
        if (showShared && isActive) classes.push('is-active');
        if (isPicked) classes.push('is-picked');
        if (dragOverDay === day) classes.push('is-dragover');

        const busyMembers = MEMBERS.filter((m) => isBusy(m, day, hour));

        return (
          <button
            key={day}
            type="button"
            className={classes.join(' ')}
            aria-pressed={isBusy(activeMember, day, hour)}
            aria-label={`${days[day]} ${formatHour(hour)}, ${
              busyMembers.length ? `busy: ${busyMembers.join(', ')}` : 'free for everyone'
            }. Toggle ${activeMember}.`}
            onClick={() => onPick(day)}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              setDragOverDay(day);
            }}
            onDragLeave={() => setDragOverDay((prev) => (prev === day ? null : prev))}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverDay(null);
              const member = e.dataTransfer.getData('text/plain') as Member;
              if (MEMBERS.includes(member)) onDropMember(member, day, hour);
            }}
          >
            <span className="marks" aria-hidden="true">
              {MEMBERS.map((m, i) => (
                <i key={m} className={`m-${i}${isBusy(m, day, hour) ? ' on' : ''}`} />
              ))}
            </span>
          </button>
        );
      })}
    </>
  );
}
