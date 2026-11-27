import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  APPOINTMENTS,
  DOCTORS,
  EVOLUTIONS,
  EXAMS,
  PATIENTS,
  PRESCRIPTIONS,
} from '@/data/mock'
import { SPECIALTIES } from '@/data/specialties'
import type {
  Appointment,
  AppointmentStatus,
  Doctor,
  Evolution,
  Exam,
  ExamStatus,
  Patient,
  Prescription,
  PrescriptionDrug,
  Specialty,
} from '@/data/types'

/** Draft of an in-progress evolution, persisted per patient. */
export interface EvolutionDraft {
  anamnesis: string
  physicalExam: string
  hypothesis: string
  cid: string
  conduct: string
}

const EMPTY_DRAFT: EvolutionDraft = { anamnesis: '', physicalExam: '', hypothesis: '', cid: '', conduct: '' }

/** Persisted patient-list filters. */
export interface PatientFilterState {
  sex: string
  insurance: string
  withAllergies: boolean
}

interface ClinicState {
  patients: Patient[]
  doctors: Doctor[]
  specialties: Specialty[]
  appointments: Appointment[]
  records: Evolution[]
  prescriptions: Prescription[]
  exams: Exam[]

  // persisted UI state
  patientFilters: PatientFilterState
  /** evolution drafts keyed by patientId */
  evolutionDrafts: Record<number, EvolutionDraft>

  // Evolutions / prontuário
  addEvolution: (e: Omit<Evolution, 'id' | 'date'>) => Evolution
  setEvolutionDraft: (patientId: number, draft: Partial<EvolutionDraft>) => void
  clearEvolutionDraft: (patientId: number) => void
  getEvolutionDraft: (patientId: number) => EvolutionDraft

  // Prescriptions
  addPrescription: (p: { patientId: number; doctorId: number; drugs: PrescriptionDrug[]; notes: string }) => Prescription

  // Exams
  addExam: (e: { patientId: number; doctorId: number; name: string; category: string }) => Exam
  setExamStatus: (id: number, status: ExamStatus, result?: string, attachment?: string) => void

  // Appointments
  setAppointmentStatus: (id: number, status: AppointmentStatus) => void

  // Filters
  setPatientFilters: (patch: Partial<PatientFilterState>) => void

  reset: () => void
}

let seq = 5000
const nextId = () => ++seq

export const useClinicStore = create<ClinicState>()(
  persist(
    (set, get) => ({
      patients: PATIENTS,
      doctors: DOCTORS,
      specialties: SPECIALTIES,
      appointments: APPOINTMENTS,
      records: EVOLUTIONS,
      prescriptions: PRESCRIPTIONS,
      exams: EXAMS,

      patientFilters: { sex: '', insurance: '', withAllergies: false },
      evolutionDrafts: {},

      addEvolution(e) {
        const id = nextId()
        const evolution: Evolution = { ...e, id, date: new Date().toISOString() }
        set({ records: [evolution, ...get().records] })
        return evolution
      },
      setEvolutionDraft(patientId, draft) {
        const current = get().evolutionDrafts[patientId] ?? EMPTY_DRAFT
        set({ evolutionDrafts: { ...get().evolutionDrafts, [patientId]: { ...current, ...draft } } })
      },
      clearEvolutionDraft(patientId) {
        const next = { ...get().evolutionDrafts }
        delete next[patientId]
        set({ evolutionDrafts: next })
      },
      getEvolutionDraft(patientId) {
        return get().evolutionDrafts[patientId] ?? EMPTY_DRAFT
      },

      addPrescription(p) {
        const id = nextId()
        const prescription: Prescription = { ...p, id, date: new Date().toISOString() }
        set({ prescriptions: [prescription, ...get().prescriptions] })
        return prescription
      },

      addExam(e) {
        const id = nextId()
        const exam: Exam = { ...e, id, date: new Date().toISOString(), status: 'requested', result: '', attachment: '' }
        set({ exams: [exam, ...get().exams] })
        return exam
      },
      setExamStatus(id, status, result = '', attachment = '') {
        set({
          exams: get().exams.map((e) =>
            e.id === id
              ? {
                  ...e,
                  status,
                  result: status === 'result' ? result || e.result : e.result,
                  attachment: status === 'result' ? attachment || e.attachment : e.attachment,
                }
              : e
          ),
        })
      },

      setAppointmentStatus(id, status) {
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, status } : a)) })
      },

      setPatientFilters(patch) {
        set({ patientFilters: { ...get().patientFilters, ...patch } })
      },

      reset() {
        set({
          patients: PATIENTS,
          doctors: DOCTORS,
          specialties: SPECIALTIES,
          appointments: APPOINTMENTS,
          records: EVOLUTIONS,
          prescriptions: PRESCRIPTIONS,
          exams: EXAMS,
          patientFilters: { sex: '', insurance: '', withAllergies: false },
          evolutionDrafts: {},
        })
      },
    }),
    {
      name: 'cl-clinic',
      // Persist mutable clinical data + drafts + filters.
      partialize: (s) => ({
        appointments: s.appointments,
        records: s.records,
        prescriptions: s.prescriptions,
        exams: s.exams,
        patientFilters: s.patientFilters,
        evolutionDrafts: s.evolutionDrafts,
      }),
    }
  )
)
