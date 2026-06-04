import type { CascaderOption, FormItemRule, SelectOption } from 'naive-ui'
import type { Component } from 'vue'

export type SchemaFormValue = Record<string, unknown>

export interface FieldOption {
  label: string
  value: string | number
}

export type SchemaFormItem =
  | BaseSchemaFormItem<'input' | 'textarea' | 'password'>
  | (BaseSchemaFormItem<'number'> & {
    min?: number
    max?: number
    precision?: number
  })
  | (BaseSchemaFormItem<'select'> & {
    options: SelectOption[]
    multiple?: boolean
    filterable?: boolean
  })
  | BaseSchemaFormItem<'date' | 'datetime'>
  | (BaseSchemaFormItem<'radio' | 'checkbox'> & {
    options: FieldOption[]
  })
  | (BaseSchemaFormItem<'cascader'> & {
    options: CascaderOption[]
    multiple?: boolean
  })
  | (BaseSchemaFormItem<'custom'> & {
    component: Component
    componentProps?: Record<string, unknown>
  })

interface BaseSchemaFormItem<TType extends string> {
  type: TType
  path: string
  label: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  rule?: FormItemRule
  span?: number
}
