import { createClient } from '@supabase/supabase-js';

// The public browser key grants no access to progress without a signed-in user.
// Set both overrides together when running against a separate development project.
const url =
  import.meta.env.VITE_BRAINBUZZ_URL ||
  'https://zgqsuktsmlimtwntgrqz.supabase.co';
const publishable =
  import.meta.env.VITE_BRAINBUZZ_PUBLISHABLE_KEY ||
  'sb_publishable_EFbJO58j45BTmobMescoBQ_kYIllBOG';
export const supabase = createClient(url, publishable);
export function authErrorMessage(e: unknown) {
  const message = e instanceof Error ? e.message : 'Please try again.';
  if (/fetch|network|timeout/i.test(message))
    return 'Unable to reach Brain Buzz. Check your connection and try again.';
  if (/invalid login/i.test(message))
    return 'Check your email and password. Players from the old site need to join again.';
  if (/not confirmed/i.test(message))
    return 'Open your verification email first, then return here to sign in.';
  return message;
}
