import { create } from 'zustand'
import type { StudyRecord, StudyRecordInput } from '@/types'
import * as api from '@/storage/mockApi'

interface RecordsState {
  records: StudyRecord[]
  loading: boolean
  error?: string
  fetch: () => Promise<void>
  create: (input: StudyRecordInput) => Promise<StudyRecord>
  remove: (id: string) => Promise<void>
}

export const useRecordsStore = create<RecordsState>((set) => ({
  records: [],
  loading: false,
  fetch: async () => {
    set({ loading: true, error: undefined })
    try {
      set({ records: await api.listRecords(), loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
    }
  },
  create: async (input) => {
    const record = await api.createRecord(input)
    set((state) => ({ records: [...state.records, record] }))
    return record
  },
  remove: async (id) => {
    await api.deleteRecord(id)
    set((state) => ({ records: state.records.filter((record) => record.id !== id) }))
  },
}))
