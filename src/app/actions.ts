'use server';

import { db } from '@/lib/db';
import { createSession, destroySession, requireUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function signUp(form: FormData) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!email.includes('@') || password.length < 8) redirect('/signup?error=Enter+a+valid+email+and+password+with+at+least+8+characters');
  const hash = await bcrypt.hash(password, 12);
  try {
    const result = await db.query('INSERT INTO users(email,password_hash) VALUES($1,$2) RETURNING id', [email, hash]);
    await createSession(result.rows[0].id); 
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
      redirect('/signup?error=An+account+with+that+email+already+exists');
    }
    throw error;
  }
  redirect('/journal');
}

export async function signIn(form: FormData) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const result = await db.query('SELECT id,password_hash FROM users WHERE email=$1', [email]);
  if (!result.rowCount || !(await bcrypt.compare(password, result.rows[0].password_hash))) redirect('/login?error=Email+or+password+is+incorrect');
  await createSession(result.rows[0].id);
  redirect('/journal');
}

export async function signOut() { await destroySession(); redirect('/login'); }

export async function saveEntry(form: FormData) {
  const userId = await requireUser();
  const title = String(form.get('title') ?? '').trim();
  const body = String(form.get('body') ?? '').trim();
  const id = String(form.get('id') ?? '');
  if (!title) redirect(id ? `/entries/${id}/edit?error=Add+a+title+before+saving` : '/entries/new?error=Add+a+title+before+saving');
  if (id) await db.query('UPDATE entries SET title=$1, body=$2, updated_at=NOW() WHERE id=$3 AND user_id=$4', [title, body, id, userId]);
  else await db.query('INSERT INTO entries(user_id,title,body) VALUES($1,$2,$3)', [userId, title, body]);
  revalidatePath('/journal');
  redirect('/journal');
}

export async function deleteEntry(form: FormData) {
  const userId = await requireUser();
  await db.query('DELETE FROM entries WHERE id=$1 AND user_id=$2', [String(form.get('id') ?? ''), userId]);
  revalidatePath('/journal');
  redirect('/journal');
}
