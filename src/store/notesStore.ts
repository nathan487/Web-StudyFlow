import { create } from 'zustand'
import type { Note, NoteInput } from '@/types'
import * as api from '@/storage/mockApi'

interface NotesState {
  notes: Note[]
  loading: boolean
  error?: string
  fetch: () => Promise<void>
  create: (input: NoteInput) => Promise<Note>
  update: (id: string, patch: Partial<NoteInput>) => Promise<Note>
  remove: (id: string) => Promise<void>
}

export const useNotesStore = create<NotesState>((set) => ({
  notes: [],
  loading: false,
  fetch: async () => {
    set({ loading: true, error: undefined })
    try {
      set({ notes: await api.listNotes(), loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
    }
  },
  create: async (input) => {
    const note = await api.createNote(input)
    set((state) => ({ notes: [note, ...state.notes] }))
    return note
  },
  update: async (id, patch) => {
    const note = await api.updateNote(id, patch)
    set((state) => ({ notes: [note, ...state.notes.filter((item) => item.id !== id)] }))
    return note
  },
  remove: async (id) => {
    await api.deleteNote(id)
    set((state) => ({ notes: state.notes.filter((note) => note.id !== id) }))
  },
}))
