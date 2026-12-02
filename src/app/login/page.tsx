import Link from 'next/link';
import { signIn } from '@/app/actions';
import { getUserId } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (await getUserId()) redirect('/journal');
  return <main className="auth-shell"><section className="auth-aside"><Link className="brand" href="/">stillword<span>.</span></Link><div className="aside-copy"><p className="eyebrow">A place to return to yourself</p><h1>Make room<br/>for your thoughts.</h1><p>Your private space to write, reflect, and remember.</p></div><div className="aside-foot">A journal is a conversation with yourself.</div></section><section className="auth-main"><div className="auth-form-wrap"><p className="eyebrow">Welcome back</p><h2>Sign in to your journal</h2><p className="form-intro">Pick up where your thoughts left off.</p>{error && <p className="error">{error}</p>}<form action={signIn} className="form"><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" autoComplete="current-password" required placeholder="Your password"/></label><button className="button primary" type="submit">Sign in</button></form><p className="switch-auth">New to Stillword? <Link href="/signup">Create an account</Link></p></div></section></main>;
}
