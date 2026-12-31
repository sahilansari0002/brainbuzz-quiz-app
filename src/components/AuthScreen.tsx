import { useState } from 'react';
import SignUp from './SignUp';
import SignIn from './SignIn';
import QuickPlay from './QuickPlay';
export default function AuthScreen({
  onAuthSuccess,
}: {
  onAuthSuccess: () => void;
}) {
  const [mode, setMode] = useState(() => {
    const page = window.location.pathname.split('/')[1];
    if (['login','sign-in','signin'].includes(page)) return 'Sign in';
    if (['signup','join','register'].includes(page)) return 'Join';
    return 'Quick play';
  });
  return (
    <div className="arcade">
      <section className="pitch">
        <div className="buddy" aria-hidden="true">
          <i />
          <i />
          <span />
        </div>
        <h2>
          Think fast.
          <br />
          <em>Stay curious.</em>
        </h2>
        <p>
          Try five questions without an account. Sign in to unlock levels and
          track your progress.
        </p>
      </section>
      <div className="console">
        <nav aria-label="Play or access your account">
          {['Quick play', 'Sign in', 'Join'].map((label) => (
            <button
              aria-pressed={mode === label}
              key={label}
              onClick={() => setMode(label)}
            >
              {label}
            </button>
          ))}
        </nav>
        {mode !== 'Quick play' && (
          <p className="px-3 mb-4 text-sm">
            New account system. If you played on the previous site, select Join
            to register again.
          </p>
        )}
        <div hidden={mode !== 'Quick play'}>
          <QuickPlay />
        </div>
        {mode === 'Join' && (
          <SignUp
            onSuccess={onAuthSuccess}
            onSwitchToSignIn={() => setMode('Sign in')}
          />
        )}
        {mode === 'Sign in' && (
          <SignIn
            onSuccess={onAuthSuccess}
            onSwitchToSignUp={() => setMode('Join')}
          />
        )}
      </div>
    </div>
  );
}
