import { create } from 'zustand';
import api from '../api/axiosInstance';
 
// Helper to apply theme classes directly to <html> root
const updateRootTheme = (mode, accent) => {
  const root = document.documentElement;
 
  let isDark = false;
  if (mode === 'system') {
    isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  } else if (mode === 'dark') {
    isDark = true;
  }
 
  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
 
  root.classList.remove('accent-indigo', 'accent-violet', 'accent-emerald', 'accent-ocean');
  if (accent && accent !== 'indigo') {
    root.classList.add(`accent-${accent}`);
  }
};
 
const storedTheme = JSON.parse(sessionStorage.getItem('app_theme') || JSON.stringify({
  mode: 'light',
  accent: 'indigo',
}));
 
updateRootTheme(storedTheme.mode, storedTheme.accent);
 
// Extracts a readable error message from an axios error, falling back to a generic one
const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;
 
export const useAppStore = create((set, get) => ({
  // ---------- Auth / User State ----------
  user: null,
  authLoading: true, // true while we check for an existing session on app load
  authError: null,
 
  // Called once when the app mounts - checks if a token exists and is still valid
  initAuth: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      set({ authLoading: false });
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, authLoading: false });
    } catch (err) {
      localStorage.removeItem('auth_token');
      set({ user: null, authLoading: false });
    }
  },
 
  signup: async ({ name, email, password }) => {
    set({ authError: null });
    try {
      const { data } = await api.post('/auth/signup', { name, email, password });
      localStorage.setItem('auth_token', data.token);
      set({ user: data.user });
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Signup failed. Please try again.');
      set({ authError: message });
      return { success: false, message };
    }
  },
 
  login: async ({ email, password }) => {
    set({ authError: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('auth_token', data.token);
      set({ user: data.user });
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Login failed. Please check your credentials.');
      set({ authError: message });
      return { success: false, message };
    }
  },
 
  // credential is the ID token Google's Identity Services library hands us
  // after a successful sign-in - verified server-side before we trust it.
  loginWithGoogle: async (credential) => {
    set({ authError: null });
    try {
      const { data } = await api.post('/auth/google', { credential });
      localStorage.setItem('auth_token', data.token);
      set({ user: data.user });
      return { success: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Google sign-in failed. Please try again.');
      set({ authError: message });
      return { success: false, message };
    }
  },
 
  // Local-only profile field updates (name/university/major display).
  // NOTE: there's no backend PATCH /api/auth/me endpoint yet, so this only
  // updates what's shown in this session - it won't persist across a reload
  // or a fresh login. Wire this to a real endpoint when one exists.
  updateProfileLocal: (updates) => set((state) => ({
    user: state.user ? { ...state.user, ...updates } : state.user,
  })),
 
  logout: () => {
    localStorage.removeItem('auth_token');
    set({ user: null, notes: [], quizzes: [], flashcardDecks: [] });
  },
 
  // Locally sync credits after a generation response tells us the new balance
  setCredits: (credits) => set((state) => ({
    user: state.user ? { ...state.user, credits } : state.user,
  })),
 
  // Used right after a successful purchase - the backend response includes
  // both the new credit balance and the updated subscription plan, so we
  // apply both immediately instead of waiting for a page refresh.
  applyPurchase: (credits, subscriptionPlan) => set((state) => ({
    user: state.user ? { ...state.user, credits, subscriptionPlan } : state.user,
  })),
 
  topUpCredits: (amount = 25) => set((state) => {
    if (!state.user) return state;
    return { user: { ...state.user, credits: state.user.credits + amount } };
  }),
 
  // ---------- Notes State ----------
  notes: [],
  notesLoading: false,
 
  fetchNotes: async () => {
    set({ notesLoading: true });
    try {
      const { data } = await api.get('/notes');
      set({ notes: data.notes, notesLoading: false });
    } catch (err) {
      console.error('Failed to fetch notes:', getErrorMessage(err));
      set({ notesLoading: false });
    }
  },
 
  // Calls the real Gemini-backed generation endpoint. Returns { success, note?, message? }
  generateNote: async ({ subject, topic, courseClass, mode, difficulty }) => {
    try {
      const { data } = await api.post('/notes/generate', { subject, topic, courseClass, mode, difficulty });
      set((state) => ({ notes: [data.note, ...state.notes] }));
      get().setCredits(data.creditsRemaining);
      return { success: true, note: data.note };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, 'Note generation failed. Please try again.') };
    }
  },
 
  deleteNote: async (id) => {
    const prevNotes = get().notes;
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })); // optimistic
    try {
      await api.delete(`/notes/${id}`);
    } catch (err) {
      set({ notes: prevNotes }); // revert on failure
      console.error('Failed to delete note:', getErrorMessage(err));
    }
  },
 
  // ---------- Quizzes State ----------
  quizzes: [],
  quizzesLoading: false,
 
  fetchQuizzes: async () => {
    set({ quizzesLoading: true });
    try {
      const { data } = await api.get('/quiz');
      set({ quizzes: data.quizzes, quizzesLoading: false });
    } catch (err) {
      console.error('Failed to fetch quizzes:', getErrorMessage(err));
      set({ quizzesLoading: false });
    }
  },
 
  generateQuiz: async ({ topic, difficulty, numQuestions, noteId }) => {
    try {
      const { data } = await api.post('/quiz/generate', { topic, difficulty, numQuestions, noteId });
      set((state) => ({ quizzes: [data.quiz, ...state.quizzes] }));
      get().setCredits(data.creditsRemaining);
      return { success: true, quiz: data.quiz };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, 'Quiz generation failed. Please try again.') };
    }
  },
 
  submitQuiz: async (quizId, answers) => {
    try {
      const { data } = await api.post(`/quiz/${quizId}/submit`, { answers });
      set((state) => ({
        quizzes: state.quizzes.map((q) => (q.id === quizId ? data.quiz : q)),
      }));
      return { success: true, quiz: data.quiz };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, 'Failed to submit quiz.') };
    }
  },
 
  deleteQuiz: async (id) => {
    const prevQuizzes = get().quizzes;
    set((state) => ({ quizzes: state.quizzes.filter((q) => q.id !== id) })); // optimistic
    try {
      await api.delete(`/quiz/${id}`);
    } catch (err) {
      set({ quizzes: prevQuizzes }); // revert on failure
      console.error('Failed to delete quiz:', getErrorMessage(err));
    }
  },
 
  // ---------- Flashcards State ----------
  flashcardDecks: [],
  decksLoading: false,
 
  fetchDecks: async () => {
    set({ decksLoading: true });
    try {
      const { data } = await api.get('/flashcards');
      set({ flashcardDecks: data.decks, decksLoading: false });
    } catch (err) {
      console.error('Failed to fetch flashcard decks:', getErrorMessage(err));
      set({ decksLoading: false });
    }
  },
 
  generateDeck: async ({ topic, numCards, noteId }) => {
    try {
      const { data } = await api.post('/flashcards/generate', { topic, numCards, noteId });
      set((state) => ({ flashcardDecks: [data.deck, ...state.flashcardDecks] }));
      get().setCredits(data.creditsRemaining);
      return { success: true, deck: data.deck };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, 'Flashcard generation failed. Please try again.') };
    }
  },
 
  updateCardStatus: async (deckId, cardId, newStatus) => {
    // optimistic update
    set((state) => ({
      flashcardDecks: state.flashcardDecks.map((deck) => {
        if (deck.id !== deckId) return deck;
        return { ...deck, cards: deck.cards.map((c) => (c.id === cardId ? { ...c, status: newStatus } : c)) };
      }),
    }));
    try {
      await api.patch(`/flashcards/${deckId}/cards/${cardId}`, { status: newStatus });
    } catch (err) {
      console.error('Failed to update card status:', getErrorMessage(err));
    }
  },
 
  deleteDeck: async (id) => {
    const prevDecks = get().flashcardDecks;
    set((state) => ({ flashcardDecks: state.flashcardDecks.filter((d) => d.id !== id) })); // optimistic
    try {
      await api.delete(`/flashcards/${id}`);
    } catch (err) {
      set({ flashcardDecks: prevDecks }); // revert on failure
      console.error('Failed to delete deck:', getErrorMessage(err));
    }
  },
 
  // Wipes all notes/quizzes/decks for the current user, both on the backend
  // and locally. Returns { success, message? } so the caller can show an error.
  clearAllHistory: async () => {
    try {
      await api.delete('/history/clear-all');
      set({ notes: [], quizzes: [], flashcardDecks: [] });
      return { success: true };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, 'Failed to clear history. Please try again.') };
    }
  },
 
  // ---------- Theme System State ----------
  theme: storedTheme,
  setThemeMode: (mode) => set((state) => {
    const nextTheme = { ...state.theme, mode };
    sessionStorage.setItem('app_theme', JSON.stringify(nextTheme));
    updateRootTheme(nextTheme.mode, nextTheme.accent);
    return { theme: nextTheme };
  }),
  setThemeAccent: (accent) => set((state) => {
    const nextTheme = { ...state.theme, accent };
    sessionStorage.setItem('app_theme', JSON.stringify(nextTheme));
    updateRootTheme(nextTheme.mode, nextTheme.accent);
    return { theme: nextTheme };
  }),
}));
 