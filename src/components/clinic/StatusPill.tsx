import { useTranslation } from 'react-i18next'
import type { AppointmentStatus, AppointmentType, ExamStatus } from '@/data/types'
import Badge from '@/components/ui/Badge'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const APPT_COLOR: Record<AppointmentStatus, Color> = {
  scheduled: 'brand',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'error',
}

const EXAM_COLOR: Record<ExamStatus, Color> = {
  requested: 'warning',
  collected: 'brand',
  result: 'success',
}

export function AppointmentStatusPill({ status }: { status: AppointmentStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={APPT_COLOR[status]} dot>
      {t(`appointments.statuses.${status}`)}
    </Badge>
  )
}

export function AppointmentTypePill({ type }: { type: AppointmentType }) {
  const { t } = useTranslation()
  return (
    <Badge color={type === 'telemedicine' ? 'brand' : 'gray'} icon={type === 'telemedicine' ? 'video' : 'home'}>
      {t(`appointments.types.${type}`)}
    </Badge>
  )
}

export function ExamStatusPill({ status }: { status: ExamStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={EXAM_COLOR[status]} dot>
      {t(`exams.statuses.${status}`)}
    </Badge>
  )
}
