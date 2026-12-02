import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { saveEntry } from '@/app/actions';

export default async function NewEntry({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  await requireUser();
  return <main className="editor-shell"><header className="topbar"><Link className="brand" href="/journal">stillword<span>.</span></Link><Link className="text-button" href="/journal">Back to journal</Link></header><section className="editor"><p className="eyebrow">A new page</p><h1>What’s on your mind?</h1>{error && <p className="error">{error}</p>}<form action={saveEntry} className="editor-form"><input name="title" className="title-input" placeholder="Give this entry a title" required maxLength={160}/><textarea name="body" placeholder="Begin wherever you are…" rows={14}/><div className="editor-bottom"><span>Your entry is private.</span><button className="button primary">Save entry</button></div></form></section></main>;
}
