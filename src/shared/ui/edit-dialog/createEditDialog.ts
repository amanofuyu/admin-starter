import { useAsyncAction } from '@/shared/composables/useAsyncAction'

export interface EditableForm<TValue> {
  validate(): Promise<TValue>
}

export interface CreateEditDialogOptions<TValue, TResult> {
  form: EditableForm<TValue>
  onSubmit(value: TValue): Promise<TResult>
}

export function createEditDialog<TValue, TResult>(options: CreateEditDialogOptions<TValue, TResult>) {
  const action = useAsyncAction(async () => {
    const value = await options.form.validate()

    return options.onSubmit(value)
  })

  return {
    loading: action.loading,
    submit: action.run,
    canClose: () => !action.loading.value,
    cancel: () => ({ status: 'cancelled' as const }),
  }
}
