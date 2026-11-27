import { useTranslation } from 'react-i18next'
import type { Doctor } from '@/data/types'
import { getSpecialty } from '@/data/specialties'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

interface Props {
  doctor: Doctor
  showBio?: boolean
}

export default function DoctorCard({ doctor, showBio = true }: Props) {
  const { t } = useTranslation()
  const sp = getSpecialty(doctor.specialtyId)
  return (
    <div className="surface-card flex flex-col rounded-2xl border p-6 text-center">
      <div className="mx-auto">
        <Avatar src={doctor.photo} name={doctor.name} size="xl" />
      </div>
      <h3 className="mt-4 font-semibold text-heading">{doctor.name}</h3>
      <p
        className="mt-1 inline-flex items-center justify-center gap-1.5 text-sm font-medium"
        style={{ color: sp.color }}
      >
        <IconBase name={sp.icon} size={15} />
        {t(`specialties.items.${sp.nameKey}.name`)}
      </p>
      <p className="mt-1 text-xs text-muted">{doctor.crm}</p>
      {showBio && <p className="mt-3 text-sm text-muted">{doctor.bio}</p>}
    </div>
  )
}
