// Local storage utilities for persisting wellness data

export interface MoodEntry {
  id: string;
  mood: 'happy' | 'sad' | 'anxious' | 'calm' | 'excited' | 'stressed';
  date: string;
  note?: string;
}

export interface FocusSession {
  id: string;
  duration: number;
  completed: boolean;
  date: string;
  type: 'focus' | 'break';
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  date: string;
}

export const storage = {
  // Mood tracking
  getMoodEntries: (): MoodEntry[] => {
    const entries = localStorage.getItem('mindful-mood-entries');
    return entries ? JSON.parse(entries) : [];
  },

  saveMoodEntry: (entry: MoodEntry) => {
    const entries = storage.getMoodEntries();
    entries.push(entry);
    localStorage.setItem('mindful-mood-entries', JSON.stringify(entries));
  },

  // Focus sessions
  getFocusSessions: (): FocusSession[] => {
    const sessions = localStorage.getItem('mindful-focus-sessions');
    return sessions ? JSON.parse(sessions) : [];
  },

  saveFocusSession: (session: FocusSession) => {
    const sessions = storage.getFocusSessions();
    sessions.push(session);
    localStorage.setItem('mindful-focus-sessions', JSON.stringify(sessions));
  },

  // Study notes
  getStudyNotes: (): StudyNote[] => {
    const notes = localStorage.getItem('mindful-study-notes');
    return notes ? JSON.parse(notes) : [];
  },

  saveStudyNote: (note: StudyNote) => {
    const notes = storage.getStudyNotes();
    const existingIndex = notes.findIndex(n => n.id === note.id);
    if (existingIndex >= 0) {
      notes[existingIndex] = note;
    } else {
      notes.push(note);
    }
    localStorage.setItem('mindful-study-notes', JSON.stringify(notes));
  },

  deleteStudyNote: (id: string) => {
    const notes = storage.getStudyNotes();
    const filtered = notes.filter(n => n.id !== id);
    localStorage.setItem('mindful-study-notes', JSON.stringify(filtered));
  }
};