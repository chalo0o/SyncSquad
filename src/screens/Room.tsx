import { useState, type FormEvent } from 'react';
import { CAMPUS_EMAIL, ROOM_NAME, TEAM, generateRoomCode, type RoomInfo } from '../data';

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  signedIn: string | null;
  room: RoomInfo | null;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
  onJoin: (code: string) => void;
  onCreate: (code: string) => void;
  onLeaveRoom: () => void;
  onContinue: () => void;
  onToast: (msg: string) => void;
};

export default function Room(props: Props) {
  const {
    signedIn,
    room,
    onSignIn,
    onSignOut,
    onJoin,
    onCreate,
    onLeaveRoom,
    onContinue,
    onToast,
  } = props;

  const [email, setEmail] = useState(CAMPUS_EMAIL);
  const [emailError, setEmailError] = useState('');
  const [invite, setInvite] = useState('');
  const [roomError, setRoomError] = useState('');

  const signIn = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_OK.test(value)) {
      setEmailError('Enter a campus email address, for example name@campus.ac.id.');
      return;
    }
    setEmailError('');
    onSignIn(value);
    onToast('Signed in — Ichlasul Amal (mock)');
  };

  const signOut = () => {
    onSignOut();
    onLeaveRoom();
    setInvite('');
    setRoomError('');
    onToast('Signed out of the mock session');
  };

  const joinRoom = (event: FormEvent) => {
    event.preventDefault();
    const value = invite.trim().toUpperCase();
    if (value.length < 4) {
      setRoomError('Enter the invite code shared by your team (any 4+ characters work here).');
      return;
    }
    setRoomError('');
    onJoin(value);
  };

  const createRoom = () => {
    setRoomError('');
    onCreate(generateRoomCode());
  };

  // Stepper reads the shared state held in App.
  const step = !signedIn ? 1 : !room ? 2 : 3;
  const stepClass = (n: number) =>
    step === n ? 'step is-current' : step > n ? 'step is-done' : 'step';
  const stepGlyph = (n: number) => (step > n ? '✓' : String(n));
  const stepStatus = (n: number) => (step === n ? ' (current step)' : step > n ? ' (done)' : '');

  return (
    <section className="screen">
      <div className="screen-head">
        <h2>Room</h2>
        <p className="muted">
          Step 1 of the journey — sign in with a campus account, then create or join a team room.
        </p>
      </div>

      <ol className="steps" aria-label="Join progress">
        <li className={stepClass(1)}>
          <span className="step-n" aria-hidden="true">
            {stepGlyph(1)}
          </span>{' '}
          Sign in
          <span className="sr-only">{stepStatus(1)}</span>
        </li>
        <li className={stepClass(2)}>
          <span className="step-n" aria-hidden="true">
            {stepGlyph(2)}
          </span>{' '}
          Join or create a room
          <span className="sr-only">{stepStatus(2)}</span>
        </li>
        <li className={stepClass(3)}>
          <span className="step-n" aria-hidden="true">
            {stepGlyph(3)}
          </span>{' '}
          Open the schedule
          <span className="sr-only">{stepStatus(3)}</span>
        </li>
      </ol>

      <div className="steps-track" aria-hidden="true">
        <span className="steps-bar" style={{ width: `${(step / 3) * 100}%` }} />
      </div>

      {!signedIn && (
        <form className="panel" onSubmit={signIn} noValidate>
          <p className="panel-title">Campus sign-in</p>
          <label className="field">
            <span>Campus email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@campus.ac.id"
              value={email}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? 'email-error' : 'email-hint'}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {emailError && (
            <p className="field-error" id="email-error" role="alert">
              {emailError}
            </p>
          )}
          <div className="panel-actions">
            <button type="submit" className="btn btn-primary">
              Continue
            </button>
          </div>
          <p className="muted small" id="email-hint">
            Mock sign-in — no password, no campus SSO, no request leaves this page. The address is
            kept in this tab only.
          </p>
        </form>
      )}

      {signedIn && (
        <div className="panel">
          <p className="panel-title">Signed in</p>
          <p className="identity">
            <strong>Ichlasul Amal</strong>
            <span className="identity-mail">{signedIn}</span>
          </p>
          <p className="panel-tags">
            <span className="tag tag-ok">mock sign-in</span>
            <button type="button" className="link-btn" onClick={signOut}>
              Sign out
            </button>
          </p>
          <p className="muted small">
            Mock identity — the demo always signs you in as the project owner, whatever address is
            entered. No account was looked up.
          </p>
        </div>
      )}

      {signedIn && !room && (
        <form className="panel" onSubmit={joinRoom} noValidate>
          <p className="panel-title">Join or create a team room</p>
          <label className="field">
            <span>Invite code</span>
            <input
              type="text"
              name="invite"
              autoComplete="off"
              placeholder="SS-7K2Q"
              value={invite}
              aria-invalid={roomError ? true : undefined}
              aria-describedby={roomError ? 'room-error' : undefined}
              onChange={(e) => setInvite(e.target.value)}
            />
          </label>
          {roomError && (
            <p className="field-error" id="room-error" role="alert">
              {roomError}
            </p>
          )}
          <div className="panel-actions">
            <button type="submit" className="btn btn-primary">
              Join room
            </button>
            <button type="button" className="btn" onClick={createRoom}>
              Create room
            </button>
          </div>
          <p className="muted small">
            Creating generates a fake code locally. Joining accepts any code of four characters or
            more — no room is created on a server.
          </p>
        </form>
      )}

      {signedIn && room && (
        <div className="panel panel-room">
          <div className="room-head">
            <div>
              <p className="panel-title">Team room</p>
              <p className="room-name">{ROOM_NAME}</p>
            </div>
            <span className="tag tag-ok">
              {room.method === 'created' ? 'created' : 'joined'}
            </span>
          </div>

          <p className="room-code">
            <span className="picker-label">Invite code</span>
            <code>{room.code}</code>
          </p>

          <p className="picker-label members-label">Members (4)</p>
          <ul className="member-list">
            {TEAM.map((m, i) => (
              <li key={m.short} className={`m-${i}`}>
                <span className="member-name">
                  {m.name}
                  {m.short === 'Ichlasul' && <span className="tag tag-ok">you</span>}
                </span>
                <span className="member-role">{m.role}</span>
              </li>
            ))}
          </ul>

          <div className="panel-actions">
            <button type="button" className="btn btn-primary" onClick={onContinue}>
              Continue to schedule
            </button>
          </div>
          <p className="muted small">
            Names, roles and the code are dummy data held in this tab. Joining, signing in and room
            creation are not wired to any backend.
          </p>
        </div>
      )}

      <div className="note">
        <strong>Prototype limits:</strong> Step 1 (sign in and join) is mocked for review. Real
        campus authentication and room storage belong to Firebase Auth on a teammate’s scope and are
        intentionally not implemented here.
      </div>
    </section>
  );
}
