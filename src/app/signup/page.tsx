import Link from 'next/link';
import { signUp } from '@/app/actions';
import { getUserId } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Signup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (await getUserId()) redirect('/journal');
  return <main className="auth-shell"><section className="auth-aside"><Link className="brand" href="/">stillword<span>.</span></Link><div className="aside-copy"><p className="eyebrow">A place to return to yourself</p><h1>Your words<br/>belong here.</h1><p>Start a journal that’s yours alone. Come back whenever you need.</p></div><div className="aside-foot">Small moments make a life.</div></section><section className="auth-main"><div className="auth-form-wrap"><p className="eyebrow">Begin here</p><h2>Create your account</h2><p className="form-intro">A private journal, ready when you are.</p>{error && <p className="error">{error}</p>}<form action={signUp} className="form"><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters"/></label><button className="button primary" type="submit">Create account</button></form><p className="switch-auth">Already have an account? <Link href="/login">Sign in</Link></p></div></section></main>;
}
