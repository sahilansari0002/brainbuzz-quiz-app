import { useState } from 'react';
import { supabase, authErrorMessage } from '../lib/supabase';

export default function PasswordReset({ done }: { done: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <main className="buzz min-h-screen grid place-items-center p-5">
      <form
        className="quizbox"
        onSubmit={async (e) => {
          e.preventDefault();
          const password = String(
            new FormData(e.currentTarget).get('password'),
          );
          setBusy(true);
          try {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            done();
          } catch (e) {
            setError(authErrorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2>Choose a new password</h2>
        <label>
          New password
          <input
            className="input-field"
            type="password"
            autoComplete="new-password"
            name="password"
            minLength={8}
            required
          />
        </label>
        <p role="alert">{error}</p>
        <button disabled={busy} className="advance">
          Save password
        </button>
      </form>
    </main>
  );
}
