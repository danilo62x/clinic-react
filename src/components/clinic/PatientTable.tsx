import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import type { Patient } from '@/data/types'
import { age } from '@/lib/format'
import DataTable from '@/components/ui/DataTable'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import AllergyTag from './AllergyTag'

interface Props {
  patients: Patient[]
  pageSize?: number
}

export default function PatientTable({ patients, pageSize = 8 }: Props) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const columns = useMemo<ColumnDef<Patient, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('patients.columns.name'),
        cell: ({ row }) => {
          const p = row.original
          return (
            <button
              type="button"
              onClick={() => navigate(`/app/prontuario/${p.id}`)}
              className="flex items-center gap-3 text-left"
            >
              <Avatar src={p.photo} name={p.name} size="sm" />
              <div>
                <p className="font-medium text-heading hover:text-brand-600">{p.name}</p>
                <p className="text-xs text-muted">{p.email}</p>
              </div>
            </button>
          )
        },
      },
      {
        id: 'age',
        header: t('patients.columns.age'),
        accessorFn: (p) => age(p.birthdate),
        cell: ({ row }) => (
          <span className="text-muted">
            {t('patients.ageYears', { count: age(row.original.birthdate) })} · {t(`patients.sexes.${row.original.sex}`)}
          </span>
        ),
      },
      {
        accessorKey: 'insurance',
        header: t('patients.columns.insurance'),
        cell: ({ row }) => <span className="text-muted">{row.original.insurance}</span>,
      },
      {
        accessorKey: 'bloodType',
        header: t('patients.columns.bloodType'),
        cell: ({ row }) => (
          <Badge color="error" variant="soft" icon="droplet">
            {row.original.bloodType}
          </Badge>
        ),
      },
      {
        id: 'allergies',
        header: t('patients.columns.allergies'),
        cell: ({ row }) =>
          row.original.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {row.original.allergies.slice(0, 2).map((a) => (
                <AllergyTag key={a} label={a} />
              ))}
              {row.original.allergies.length > 2 && (
                <span className="text-xs text-muted">+{row.original.allergies.length - 2}</span>
              )}
            </div>
          ) : (
            <span className="text-xs text-muted">—</span>
          ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate(`/app/prontuario/${row.original.id}`)}
              className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
              aria-label={t('patients.openRecord')}
            >
              <IconBase name="clipboard" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, navigate]
  )

  return <DataTable columns={columns} data={patients} pageSize={pageSize} />
}
