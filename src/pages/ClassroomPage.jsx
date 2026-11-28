import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileText, GraduationCap, Loader2 } from 'lucide-react';
import api from '../api/axiosInstance';
import { useAppStore } from '../store/useAppStore';
import { NoteResults } from './NoteResults';

const SCOPES = [
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.announcements.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
].join(' ');

const MAX_CHARS = 20000;
const KEY = 'classroom_token_v2';
const readSaved = () => {
  try { const o = JSON.parse(sessionStorage.getItem(KEY)); return o && o.exp > Date.now() ? o.t : null; } catch { return null; }
};
const saveToken = (t) => {
  try { sessionStorage.setItem(KEY, JSON.stringify({ t, exp: Date.now() + 50 * 60 * 1000 })); } catch { /* ignore */ }
};
const clearToken = () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } };
const errMsg = (e, fallback) => e?.response?.data?.message || e?.message || fallback;
const bodyOf = (i) => String(i.text || '').replace(/\[Attachment:[^\]]*\]\n?/g, '').trim();
const keyOf = (cid, i) => cid + ':' + i.id;

// Google's popup must open straight from a click, so callers invoke this before any await.
const getToken = (force = false) => new Promise((resolve, reject) => {
  const saved = force ? null : readSaved();
  if (saved) return resolve(saved);
  const oauth = window.google?.accounts?.oauth2;
  if (!oauth) return reject(new Error('Google has not loaded yet - refresh the page and try again.'));
  oauth.initTokenClient({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    scope: SCOPES,
    callback: (r) => {
      if (r.error || !r.access_token) return reject(new Error('Google permission was not granted.'));
      saveToken(r.access_token);
      resolve(r.access_token);
    },
    error_callback: () => reject(new Error('Google sign-in was closed before it finished.')),
  }).requestAccessToken({ prompt: '' });
});

const pill = 'px-4 py-2 rounded-full text-xs font-bold border transition-all disabled:opacity-50';
const linkBtn = 'text-[11px] font-bold text-primary hover:underline disabled:opacity-50';

export const ClassroomPage = () => {
  const { fetchNotes, setCredits } = useAppStore();
  const [topic, setTopic] = useState('');
  const [token, setToken] = useState(readSaved);
  const [courses, setCourses] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(new Set());
  const [contents, setContents] = useState({});
  const [postSel, setPostSel] = useState(new Set());
  const [fileSel, setFileSel] = useState(new Set());
  const [focused, setFocused] = useState(false);
  const [noteId, setNoteId] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null);
  const skipRef = useRef(false);
  const noteRef = useRef(null);
  const busy = Boolean(status);
  const picked = postSel.size + fileSel.size;

  const itemsOf = (cid) => contents[cid] || [];
  const selectedIn = (cid) => itemsOf(cid).some((i) => postSel.has(keyOf(cid, i)) || (i.files || []).some((f) => fileSel.has(f.id)));
  const shownCourses = focused ? courses.filter((c) => selectedIn(c.id)) : courses;

  const fail = (err, fallback) => {
    const msg = errMsg(err, fallback);
    if (/expired|reconnect/i.test(msg)) {
      clearToken();
      setToken(null);
      setError('Google access expired - click Connect Google Classroom again.');
    } else {
      setError(msg);
    }
  };

  const loadCourses = async (t) => {
    setStatus('Loading your classes...');
    try {
      const { data } = await api.post('/classroom/courses', { accessToken: t });
      setCourses(data.courses);
      setLoaded(true);
    } catch (err) {
      fail(err, 'Could not load your classes.');
    } finally {
      setStatus('');
    }
  };

  useEffect(() => { if (token) loadCourses(token); }, []); // eslint-disable-line
  useEffect(() => { if (noteId && noteRef.current?.scrollIntoView) noteRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [noteId]);

  const connect = async () => {
    if (busy) return;
    setError(null);
    try {
      const t = await getToken(true);
      setToken(t);
      await loadCourses(t);
    } catch (err) {
      setError(errMsg(err, 'Could not connect to Google.'));
    }
  };

  const toggleCourse = async (c) => {
    if (busy) return;
    if (focused) { setFocused(false); return; }
    setError(null);
    if (open.has(c.id)) {
      setOpen((p) => { const n = new Set(p); n.delete(c.id); return n; });
      return;
    }
    setOpen((p) => new Set(p).add(c.id));
    if (contents[c.id]) return;
    setStatus('Loading posts and files...');
    try {
      const { data } = await api.post('/classroom/content', { accessToken: token, courseId: c.id });
      setContents((p) => ({ ...p, [c.id]: data.items.filter((i) => bodyOf(i).length > 20 || (i.files || []).length) }));
      if (data.failed?.length) setError('Could not read: ' + data.failed.join(', ') + ' (permission not granted, or nothing posted).');
    } catch (err) {
      setOpen((p) => { const n = new Set(p); n.delete(c.id); return n; });
      fail(err, 'Could not load this class.');
    } finally {
      setStatus('');
    }
  };

  const flip = (set, setter, id) => {
    skipRef.current = false;
    const next = new Set(set);
    if (next.has(id)) next.delete(id); else next.add(id);
    setter(next);
  };
  const selectAllIn = (cid) => {
    skipRef.current = false;
    setPostSel((p) => { const n = new Set(p); itemsOf(cid).filter((i) => bodyOf(i).length > 20).forEach((i) => n.add(keyOf(cid, i))); return n; });
    setFileSel((p) => { const n = new Set(p); itemsOf(cid).forEach((i) => (i.files || []).forEach((f) => n.add(f.id))); return n; });
  };
  const clearAll = () => { skipRef.current = false; setPostSel(new Set()); setFileSel(new Set()); setFocused(false); };

  // Build the source text from exactly what the student ticked (across all classes)
  const fromSelection = async (tk, t) => {
    if (fileSel.size > 10) throw new Error('Please tick at most 10 files at a time.');
    const chosen = [];
    for (const c of courses) {
      for (const i of itemsOf(c.id)) {
        const files = (i.files || []).filter((f) => fileSel.has(f.id));
        if (postSel.has(keyOf(c.id, i)) || files.length) chosen.push({ c, i, files });
      }
    }
    const allFiles = chosen.flatMap((x) => x.files);
    const ids = [...new Set(allFiles.map((f) => f.id))];
    const read = {};
    const unread = [];
    if (ids.length) {
      setStatus('Reading your files...');
      const { data: ex } = await api.post('/classroom/extract', {
        accessToken: tk, fileIds: ids, topic: t, budget: Math.max(2500, Math.floor(15000 / ids.length)),
      });
      for (const x of ex.files) {
        if (x.text) read[x.id] = x;
        else unread.push((allFiles.find((f) => f.id === x.id)?.title || 'a file') + ' (' + x.error + ')');
      }
    }
    const warnings = [];
    if (unread.length) warnings.push('Could not read: ' + unread.join('; ') + '.');
    const notTicked = chosen
      .filter((x) => postSel.has(keyOf(x.c.id, x.i)))
      .flatMap((x) => (x.i.files || []).filter((f) => !fileSel.has(f.id)).map((f) => f.title));
    if (notTicked.length) warnings.push('Not ticked: ' + notTicked.join(', ') + ' (attached to a post you ticked - tick the file to include what is inside it).');
    if (warnings.length && !skipRef.current) {
      skipRef.current = true;
      const e = new Error(warnings.join(' ') + ' Press the arrow again to continue anyway.');
      e.code = 'UNREAD';
      throw e;
    }
    const parts = [];
    for (const { c, i, files } of chosen) {
      if (postSel.has(keyOf(c.id, i))) parts.push({ head: '### [' + c.name + '] ' + i.type + ': ' + i.title, text: bodyOf(i) });
      for (const f of files) {
        if (read[f.id]) parts.push({ head: '### [' + c.name + '] File: ' + (read[f.id].title || f.title), text: read[f.id].text });
      }
    }
    if (parts.map((p) => p.text).join('').trim().length < 150) {
      throw new Error('There is almost no readable text in what you ticked. Tick other posts or files.');
    }
    const names = [...new Set(chosen.map((x) => x.c.name))];
    return { subject: names.join(' / ').slice(0, 60), sourceContent: parts.map((p) => p.head + '\n' + p.text).join('\n\n').slice(0, MAX_CHARS) };
  };

  const submit = async (e) => {
    e.preventDefault();
    const t = topic.trim();
    if (busy || !t) return;
    setError(null);
    try {
      setStatus('Connecting to Google Classroom...');
      const tk = await getToken();
      setToken(tk);
      let found;
      if (picked > 0) {
        found = await fromSelection(tk, t);
      } else {
        setStatus('Searching all your classes for this topic...');
        found = (await api.post('/classroom/gather', { accessToken: tk, topic: t })).data;
        if (found.skipped?.length && !skipRef.current) {
          skipRef.current = true;
          const e = new Error('Could not read: ' + found.skipped.join('; ') + '. Press the arrow again to continue with the text only.');
          e.code = 'UNREAD';
          throw e;
        }
      }
      setStatus('Writing your notes...');
      // Same fields the normal "Generate Notes" page sends, plus the classroom source text
      const { data } = await api.post('/notes/generate', {
        subject: found.subject,
        topic: t,
        courseClass: found.subject,
        mode: 'Detailed',
        difficulty: 'Standard',
        sourceContent: found.sourceContent,
      });
      if (data.creditsRemaining !== undefined) setCredits(data.creditsRemaining);
      await fetchNotes();
      const made = data.note || data;
      let id = made.id || made._id;
      if (!id) {
        const list = useAppStore.getState().notes || [];
        id = (list.find((n) => n.topic === t) || {}).id;
      }
      skipRef.current = false;
      setNoteId(id || null);
      if (picked > 0) setFocused(true);
    } catch (err) {
      if (err.code === 'UNREAD') setError(err.message); else fail(err, 'Something went wrong. Please try again.');
    } finally {
      setStatus('');
    }
  };

  const renderItem = (cid, i) => {
    const pk = keyOf(cid, i);
    const body = bodyOf(i);
    const hasBody = body.length > 20;
    const postOn = postSel.has(pk);
    const files = (i.files || []).filter((f) => !focused || fileSel.has(f.id));
    if (focused && !postOn && files.length === 0) return null;
    return (
      <div key={pk} className="p-3 rounded-2xl border border-outline-variant/40 space-y-2">
        <label className={`flex items-start gap-3 ${hasBody && (!focused || postOn) ? 'cursor-pointer' : ''}`}>
          {hasBody && (!focused || postOn) ? (
            <input type="checkbox" checked={postOn} onChange={() => flip(postSel, setPostSel, pk)} className="mt-1 accent-primary" />
          ) : (
            <span className="w-4 shrink-0" />
          )}
          <div className="text-xs min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">{i.type}</span>
            <p className="font-bold text-on-surface truncate">{i.title}</p>
            {hasBody && (!focused || postOn) && <p className="text-on-surface-variant line-clamp-2">{body.slice(0, 160)}</p>}
          </div>
        </label>
        {files.map((f) => (
          <label key={f.id} className="flex items-center gap-3 ml-7 p-2 rounded-xl hover:bg-surface-container-low cursor-pointer">
            <input type="checkbox" checked={fileSel.has(f.id)} onChange={() => flip(fileSel, setFileSel, f.id)} className="accent-primary" />
            <FileText className="w-4 h-4 text-primary shrink-0" />
            <span className="text-xs font-bold text-on-surface truncate">{f.title}</span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto pt-12 sm:pt-20 pb-20 space-y-5">
      <div className="max-w-3xl mx-auto space-y-5">
        <form
          onSubmit={submit}
          className="flex items-center gap-3 bg-surface-container-lowest p-3 pl-5 rounded-4xl border border-outline-variant/40 shadow-sm focus-within:border-primary transition-all"
        >
          <GraduationCap className="w-5 h-5 text-primary shrink-0" />
          <input
            value={topic}
            onChange={(e) => { skipRef.current = false; setTopic(e.target.value); }}
            disabled={busy}
            autoFocus
            maxLength={200}
            placeholder="Type a topic, e.g. Transport layer"
            className="flex-1 min-w-0 h-11 bg-transparent text-sm font-medium text-on-surface outline-none placeholder:text-on-surface-variant"
          />
          <button
            type="submit"
            disabled={busy || !topic.trim()}
            aria-label="Generate notes"
            className="w-11 h-11 shrink-0 rounded-2xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center shadow-md shadow-primary/20 transition-all disabled:opacity-50"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 px-1">
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className={`${pill} inline-flex items-center gap-2 ${
              token ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30' : 'bg-primary text-white border-primary shadow-md shadow-primary/20'
            }`}
          >
            {token ? <Check className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
            {token ? 'Google Classroom connected' : 'Connect Google Classroom'}
          </button>
          {token && <span className="text-[11px] text-on-surface-variant">Click it to reconnect.</span>}
        </div>

        {(status || error) && (
          <p className={`px-1 text-xs font-bold ${error && !status ? 'text-rose-600' : 'text-on-surface-variant'}`}>{status || error}</p>
        )}

        {token && loaded && courses.length === 0 && (
          <p className="px-1 text-xs text-on-surface-variant">No active classes found on this Google account.</p>
        )}

        {token && courses.length > 0 && (
          <div className="space-y-2">
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              {focused ? 'Your selection' : 'Your classes - open one or more'}
            </p>
            <div className="flex flex-wrap gap-2">
              {shownCourses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={busy}
                  onClick={() => toggleCourse(c)}
                  className={`${pill} ${
                    focused || open.has(c.id) ? 'bg-primary text-white border-primary' : 'bg-surface-container-low text-on-surface border-outline-variant/40 hover:border-primary/50'
                  }`}
                >
                  {c.name}{c.section ? ` - ${c.section}` : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {token && courses.length > 0 && (picked > 0 || open.size > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-bold text-on-surface-variant">
              {picked ? `${picked} selected` : 'Tick posts or files below - or tick nothing and I will search all your classes for your topic.'}
            </span>
            {picked > 0 && (
              <div className="flex gap-4">
                {focused ? (
                  <button type="button" onClick={() => setFocused(false)} className={linkBtn}>Edit selection</button>
                ) : (
                  <button type="button" onClick={() => setFocused(true)} className={linkBtn}>Done - hide the rest</button>
                )}
                <button type="button" onClick={clearAll} className={linkBtn}>Clear</button>
              </div>
            )}
          </div>
        )}

        {shownCourses.filter((c) => focused || open.has(c.id)).map((c) => (
          <section key={c.id} className="bg-surface-container-lowest p-5 rounded-4xl border border-outline-variant/40 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-on-surface truncate">{c.name}</h3>
              {!focused && contents[c.id] && (
                <button type="button" onClick={() => selectAllIn(c.id)} disabled={busy} className={linkBtn}>Select all</button>
              )}
            </div>
            {!busy && contents[c.id] && contents[c.id].length === 0 && (
              <p className="text-xs text-on-surface-variant">Nothing readable has been posted in this class yet.</p>
            )}
            <div className="space-y-2 max-h-[28rem] overflow-y-auto pr-1">
              {itemsOf(c.id).map((i) => renderItem(c.id, i))}
            </div>
          </section>
        ))}
      </div>

      {noteId && (
        <div ref={noteRef}>
          <NoteResults noteId={noteId} />
        </div>
      )}
    </div>
  );
};
