import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { useClinicStore } from '@/stores/clinic'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

interface Props {
  patientId: number
  doctorId: number
}

/**
 * SOAP-style evolution form (anamnese / exame físico / hipótese + CID / conduta).
 * The draft is persisted to the clinic store (localStorage) on every change so
 * an interrupted consultation isn't lost.
 */
export default function EvolutionForm({ patientId, doctorId }: Props) {
  const { t } = useTranslation()
  const getDraft = useClinicStore((s) => s.getEvolutionDraft)
  const setDraft = useClinicStore((s) => s.setEvolutionDraft)
  const clearDraft = useClinicStore((s) => s.clearEvolutionDraft)
  const addEvolution = useClinicStore((s) => s.addEvolution)
  const notify = useUiStore((s) => s.notifySuccess)
  const user = useAuthStore((s) => s.user)

  const draft = getDraft(patientId)

  const schema = Yup.object({
    anamnesis: Yup.string().required(t('evolution.errors.anamnesis')),
    hypothesis: Yup.string().required(t('evolution.errors.hypothesis')),
    conduct: Yup.string().required(t('evolution.errors.conduct')),
  })

  return (
    <Formik
      enableReinitialize
      initialValues={{
        anamnesis: draft.anamnesis,
        physicalExam: draft.physicalExam,
        hypothesis: draft.hypothesis,
        cid: draft.cid,
        conduct: draft.conduct,
      }}
      validationSchema={schema}
      onSubmit={(values, { resetForm, setSubmitting }) => {
        addEvolution({
          patientId,
          doctorId: doctorId || user?.id || 1,
          anamnesis: values.anamnesis,
          physicalExam: values.physicalExam,
          hypothesis: values.hypothesis,
          cid: values.cid || '—',
          conduct: values.conduct,
        })
        clearDraft(patientId)
        resetForm({ values: { anamnesis: '', physicalExam: '', hypothesis: '', cid: '', conduct: '' } })
        setSubmitting(false)
        notify(t('evolution.saved'))
      }}
    >
      {({ values }) => {
        // Persist the draft as the user types (cheap localStorage write).
        const sync = () =>
          setDraft(patientId, {
            anamnesis: values.anamnesis,
            physicalExam: values.physicalExam,
            hypothesis: values.hypothesis,
            cid: values.cid,
            conduct: values.conduct,
          })
        return (
          <Form className="space-y-4" onBlur={sync}>
            <TextAreaField
              name="anamnesis"
              label={t('evolution.anamnesis')}
              rows={3}
              placeholder={t('evolution.anamnesisPlaceholder')}
            />
            <TextAreaField
              name="physicalExam"
              label={t('evolution.physicalExam')}
              rows={3}
              placeholder={t('evolution.physicalExamPlaceholder')}
            />
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <TextField
                name="hypothesis"
                label={t('evolution.hypothesis')}
                placeholder={t('evolution.hypothesisPlaceholder')}
              />
              <TextField name="cid" label={t('evolution.cid')} placeholder="ex.: I10" />
            </div>
            <TextAreaField
              name="conduct"
              label={t('evolution.conduct')}
              rows={3}
              placeholder={t('evolution.conductPlaceholder')}
            />
            <div className="flex items-center justify-between border-t border-themed pt-4">
              <p className="text-xs text-muted">{t('evolution.draftHint')}</p>
              <button
                type="submit"
                className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="check" size={16} /> {t('evolution.save')}
              </button>
            </div>
          </Form>
        )
      }}
    </Formik>
  )
}
