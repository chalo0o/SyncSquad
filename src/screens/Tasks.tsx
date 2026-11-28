import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  CURRENT_USER,
  DAYS,
  MEMBERS,
  STATUS_LABEL,
  formatHour,
  mockProofUrl,
  type SlotRef,
  type Task,
  type TaskStatus,
} from '../data';

const COLUMNS: TaskStatus[] = ['todo', 'claimed', 'proof', 'done'];

type Props = {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  picked: SlotRef | null;
  onToast: (msg: string) => void;
};

export default function Tasks({ tasks, setTasks, picked, onToast }: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TaskStatus | null>(null);

  const update = (id: string, patch: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const claim = (task: Task) => {
    update(task.id, { owner: CURRENT_USER, status: 'claimed' });
    onToast(`Claimed “${task.title}”`);
  };

  const submitProof = (task: Task) => {
    update(task.id, {
      status: 'proof',
      proofUrl: task.proofUrl.trim() || mockProofUrl(task.id),
    });
    onToast(`Proof submitted — ${task.title}`);
  };

  const markDone = (task: Task) => {
    update(task.id, { status: 'done' });
    onToast(`Marked done — ${task.title}`);
  };

  const sendBack = (task: Task) => {
    update(task.id, { status: 'claimed' });
    onToast(`Sent back to Claimed — ${task.title}`);
  };

  /** Drag a card onto another column to change its status. */
  const moveTask = (id: string, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const patch: Partial<Task> = { status };
        if (status === 'todo') patch.owner = null;
        if (status === 'claimed' && !t.owner) patch.owner = CURRENT_USER;
        if (status === 'proof') patch.proofUrl = t.proofUrl.trim() || mockProofUrl(t.id);
        return { ...t, ...patch };
      }),
    );
    onToast(`Moved to ${STATUS_LABEL[status]} — ${task.title}`);
  };

  const totalHours = tasks.reduce((sum, t) => sum + t.hours, 0);

  return (
    <section className="screen">
      <div className="screen-head">
        <h2>Micro-task board</h2>
        <p className="muted">
          Assignment: <strong>Week 3 prototype</strong> · {tasks.length} dummy tasks ·{' '}
          {totalHours}h total, every task under 2h. Changes stay in this browser tab only.
        </p>
        <p className="slot-context" role="status">
          {picked ? (
            <>
              <span className="picker-label">Meeting slot</span>
              <span className="slot-context-value">
                {DAYS[picked.day]} {formatHour(picked.hour)}–{formatHour(picked.hour + 1)}
              </span>
              <span className="tag tag-ok">picked on Schedule</span>
            </>
          ) : (
            <>
              <span className="picker-label">Meeting slot</span>
              <span className="slot-context-value muted">no slot picked yet</span>
              <span className="muted small">choose one on the Schedule tab</span>
            </>
          )}
        </p>
      </div>

      <div className="board">
        {COLUMNS.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <section
              className={`column${overCol === status ? ' is-dragover' : ''}`}
              data-status={status}
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setOverCol(status);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                setOverCol((prev) => (prev === status ? null : prev));
              }}
              onDrop={(e) => {
                e.preventDefault();
                setOverCol(null);
                const id = e.dataTransfer.getData('text/plain');
                if (id) moveTask(id, status);
              }}
            >
              <header className="column-head">
                <span className="column-title">{STATUS_LABEL[status]}</span>
                <span className="column-count">{columnTasks.length}</span>
              </header>

              {columnTasks.length === 0 && (
                <p className="empty">Nothing here yet.</p>
              )}

              {columnTasks.map((task) => (
                <article
                  className={`card${dragId === task.id ? ' is-dragging' : ''}`}
                  key={task.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', task.id);
                    e.dataTransfer.effectAllowed = 'move';
                    setDragId(task.id);
                  }}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverCol(null);
                  }}
                >
                  <div className="card-top">
                    <h3>{task.title}</h3>
                    <span className="hours">{task.hours}h</span>
                  </div>

                  <dl className="meta">
                    <div>
                      <dt>Owner</dt>
                      <dd>{task.owner ?? 'unassigned'}</dd>
                    </div>
                    <div>
                      <dt>Deadline</dt>
                      <dd>{task.deadline}</dd>
                    </div>
                  </dl>

                  <label className="field">
                    <span>Proof link (mock)</span>
                    <input
                      type="url"
                      inputMode="url"
                      placeholder="https://example.com/proof/…"
                      value={task.proofUrl}
                      disabled={task.status === 'done'}
                      onChange={(e) => update(task.id, { proofUrl: e.target.value })}
                    />
                  </label>

                  <div className="card-actions">
                    {task.status === 'todo' && (
                      <button type="button" className="btn btn-primary" onClick={() => claim(task)}>
                        Claim task
                      </button>
                    )}
                    {task.status === 'claimed' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => submitProof(task)}
                        >
                          Submit proof
                        </button>
                        <span className="muted small">
                          {task.owner === CURRENT_USER
                            ? 'claimed by you'
                            : `claimed by ${task.owner} (demo)`}
                        </span>
                      </>
                    )}
                    {task.status === 'proof' && (
                      <>
                        <button type="button" className="btn btn-primary" onClick={() => markDone(task)}>
                          Mark done
                        </button>
                        <button type="button" className="btn" onClick={() => sendBack(task)}>
                          Send back
                        </button>
                      </>
                    )}
                    {task.status === 'done' && (
                      <span className="muted small">
                        proof recorded: {task.proofUrl.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      <div className="note">
        <strong>Prototype limits:</strong> claiming, proof links and status changes are local
        React state. Drag a card between columns to change its status — the buttons do the same
        thing and stay available for keyboard users. There is no upload, no login and no server —
        proof files are never sent anywhere. {MEMBERS.length} members are shown with dummy names.
      </div>
    </section>
  );
}
