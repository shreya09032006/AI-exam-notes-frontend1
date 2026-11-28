import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, Sparkles } from 'lucide-react';
import api from '../api/axiosInstance';
import { useAppStore } from '../store/useAppStore';

const SCOPES = [
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.announcements.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
].join(' ');
const MAX_CHARS = 20000;
const errMsg = (e, fallback) => e?.response?.data?.message || e?.message || fallback;

const inputCls =
  'w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none';
const btnCls =
  'px-6 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md shadow-primary/20 flex items-center gap-2 transition-all disabled:opacity-50';

const KEY = 'classroom_token_v2';
const readSaved = () => { try { const o = JSON.parse(sessionStorage.getItem(KEY)); return o && o.exp > Date.now() ? o.t : null; } catch { return null; } };
const saveToken = (t) => { try { sessionStorage.setItem(KEY, JSON.stringify({ t, exp: Date.now() + 50 * 60 * 1000 })); } catch {} };

export const ClassroomPage = () => {
  const navigate = useNavigate();
  const { fetchNotes, setCredits } = useAppStore();
  const [token, setToken] = useState(readSaved);
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState(null);
  const [items, setItems] = useState([]);
  const [picked, setPicked] = useState(new Set());
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const skipRef = useRef(false);

  const run = async (fn) => {
    setError(null);
    setBusy(true);
    try { await fn(); } catch (e) { setError(errMsg(e, 'Something went wrong. Please try again.')); }
    finally { setBusy(false); }
  };

  const loadCourses = (t) => run(async () => {
    const { data } = await api.post('/classroom/courses', { accessToken: t });
    setCourses(data.courses);
  });

  useEffect(() => { if (token) loadCourses(token); }, []); // eslint-disable-line

  const connect = () => {
    const oauth = window.google?.accounts?.oauth2;
    if (!oauth) return setError('Google script has not loaded yet - refresh the page and try again.');
    oauth.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: SCOPES,
      callback: (resp) => {
        if (resp.error || !resp.access_token) return setError('Google permission was not granted.');
        setToken(resp.access_token);
        saveToken(resp.access_token);
        loadCourses(resp.access_token);
      },
    }).requestAccessToken({ prompt: '' });
  };

  const pickCourse = (c) => run(async () => {
    setCourse(c);
    setSubject(c.name);
    setItems([]);
    skipRef.current = false;
    const { data } = await api.post('/classroom/content', { accessToken: token, courseId: c.id });
    setItems(data.items);
    setPicked(new Set(data.items.map((i) => i.id)));
    if (data.failed?.length) setError(`Could not read: ${data.failed.join(', ')} (permission not granted or none posted).`);
  });

  const toggle = (id) => setPicked((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const source = items.filter((i) => picked.has(i.id)).map((i) => `### ${i.type}: ${i.title}\n${i.text}`).join('\n\n');
  const tooLong = source.length > MAX_CHARS;
  const canGenerate = !busy && topic.trim() && subject.trim() && picked.size > 0;

  const generate = () => run(async () => {
    const chosen = items.filter((i) => picked.has(i.id));
    const allFiles = chosen.flatMap((i) => i.files || []);
    const ids = [...new Set(allFiles.map((x) => x.id))];
    const read = {};
    const unread = [];
    if (ids.length) {
      const { data: ex } = await api.post('/classroom/extract', { accessToken: token, fileIds: ids });
      for (const x of ex.files) {
        if (x.text) read[x.id] = x;
        else unread.push((allFiles.find((a) => a.id === x.id)?.title || 'a file') + ' (' + x.error + ')');
      }
    }
    if (unread.length && !skipRef.current) {
      skipRef.current = true;
      throw new Error('Could not read: ' + unread.join('; ') + '. Click Generate again to continue without them.');
    }
    const finalSource = chosen.map((i) => {
      const parts = (i.files || []).filter((x) => read[x.id]).map((x) => '#### File: ' + (read[x.id].title || x.title) + '\n' + read[x.id].text);
      return ['### ' + i.type + ': ' + i.title + '\n' + i.text, ...parts].join('\n\n');
    }).join('\n\n').slice(0, MAX_CHARS);
    const readable = finalSource.replace(/\[Attachment:[^\]]*\]/g, '').replace(/#+ [^\n]*\n/g, '').trim();
    if (readable.length < 200) {
      throw new Error('There is almost no readable text in the selected posts (they only hold file names, or the files could not be read). Pick other posts.');
    }
    const { data } = await api.post('/notes/generate', {
      subject, topic, courseClass: course.name, mode: 'Detailed', difficulty: 'Standard',
      includeCharts: true, includeDiagrams: true, sourceContent: finalSource,
    });
    setCredits(data.creditsRemaining);
    await fetchNotes();
    navigate('/library');
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Google Classroom</span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">Generate notes from your classroom</h1>
        <p className="text-xs text-on-surface-variant font-medium">
          Reads the announcements, materials and assignment text you can see in Classroom. Files attached to posts
          (PDFs, Docs) are listed by name only - their contents are not read.
        </p>
      </div>

      {error && (
        <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">{error}</div>
      )}

      {!token ? (
        <button onClick={connect} className={btnCls}>
          <GraduationCap className="w-4 h-4" /> <span>Connect Google Classroom</span>
        </button>
      ) : (
        <div className="space-y-6">
          <div className="bg-surface-container-lowest p-6 rounded-4xl border border-outline-variant/40 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-on-surface">1. Pick a class</h2>
              <button onClick={connect} className="text-[11px] font-bold text-primary hover:underline">Reconnect Google</button>
            </div>
            {busy && !courses.length && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  key={c.id}
                  onClick={() => pickCourse(c)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                    course?.id === c.id
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-container-low text-on-surface border-outline-variant/40 hover:border-primary/50'
                  }`}
                >
                  {c.name}{c.section ? ` - ${c.section}` : ''}
                </button>
              ))}
              {!busy && courses.length === 0 && <p className="text-xs text-on-surface-variant">No active classes found on this Google account.</p>}
            </div>
          </div>

          {course && (
            <div className="bg-surface-container-lowest p-6 rounded-4xl border border-outline-variant/40 shadow-sm space-y-4">
              <h2 className="font-display text-base font-bold text-on-surface">2. Choose what to study from</h2>
              {busy && !items.length && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
              {!busy && items.length === 0 && (
                <p className="text-xs text-on-surface-variant">No text posts found in this class (posts that only attach files have nothing readable).</p>
              )}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {items.map((i) => (
                  <label key={i.id} className="flex items-start gap-3 p-3 rounded-2xl border border-outline-variant/40 hover:bg-surface-container-low cursor-pointer">
                    <input type="checkbox" checked={picked.has(i.id)} onChange={() => toggle(i.id)} className="mt-1 accent-primary" />
                    <div className="text-xs min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">{i.type}</span>
                      <p className="font-bold text-on-surface truncate">{i.title}</p>
                      <p className="text-on-surface-variant line-clamp-2">{i.text.slice(0, 160)}</p>
                    </div>
                  </label>
                ))}
              </div>

              {items.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-outline-variant/30">
                  <h2 className="font-display text-base font-bold text-on-surface">3. Generate</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
                    <input className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic, e.g. Unit 3 - Transport layer" />
                  </div>
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className={`text-[11px] font-bold ${tooLong ? 'text-rose-600' : 'text-on-surface-variant'}`}>
                      {source.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters selected{tooLong ? ' - the extra will be trimmed' : ''}
                    </span>
                    <button onClick={generate} disabled={!canGenerate} className={btnCls}>
                      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>Generate Notes (1 Credit)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
