import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { saveEntry } from '@/app/actions';

export default async function EditEntry({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error } = await searchParams;
  const userId = await requireUser();
  const result = await db.query('SELECT id,title,body FROM entries WHERE id=$1 AND user_id=$2', [id, userId]);
  if (!result.rowCount) notFound();
  const entry = result.rows[0];
  return <main className="editor-shell"><header className="topbar"><Link className="brand" href="/journal">stillword<span>.</span></Link><Link className="text-button" href="/journal">Back to journal</Link></header><section className="editor"><p className="eyebrow">Edit entry</p><h1>Stay with the thought.</h1>{error && <p className="error">{error}</p>}<form action={saveEntry} className="editor-form"><input type="hidden" name="id" value={entry.id}/><input name="title" className="title-input" defaultValue={entry.title} required maxLength={160}/><textarea name="body" defaultValue={entry.body} placeholder="Begin wherever you are…" rows={14}/><div className="editor-bottom"><span>Your entry is private.</span><button className="button primary">Save changes</button></div></form></section></main>;
}
