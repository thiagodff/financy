import { useId, type ComponentProps, type ReactNode, type Ref } from "react"
import type { LucideIcon } from "lucide-react"

import { Input as InputPrimitive } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type FieldProps = {
  label: string
  helper?: ReactNode
  error?: boolean | ReactNode
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  rightAction?: ReactNode
  leftAdornment?: ReactNode
  className?: string
}

type TextInputProps = FieldProps &
  Omit<ComponentProps<"input">, "children" | "className"> & {
    variant?: "text"
  }

type SelectInputProps = FieldProps & {
  variant: "select"
  options: { label: string; value: string; disabled?: boolean }[]
  id?: string
  name?: string
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | null) => void
  disabled?: boolean
  required?: boolean
  placeholder?: string
  ref?: Ref<HTMLButtonElement>
  "aria-describedby"?: string
}

export type InputProps = TextInputProps | SelectInputProps

export function Input({
  label,
  helper,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  rightAction,
  leftAdornment,
  className,
  ...props
}: InputProps) {
  const generatedId = useId()
  const { id = generatedId, disabled, ref } = props
  const message = typeof error === "boolean" ? helper : error || helper
  const descriptionId = message ? `${id}-description` : undefined
  const describedBy =
    [props["aria-describedby"], descriptionId].filter(Boolean).join(" ") ||
    undefined
  const invalid =
    Boolean(error) ||
    (props.variant !== "select" &&
      Boolean(props["aria-invalid"] && props["aria-invalid"] !== "false"))
  const iconClass = "size-4 shrink-0"

  return (
    <div
      data-slot="field"
      data-invalid={invalid || undefined}
      className={cn("group/field flex w-full flex-col gap-2", className)}
    >
      <Label
        htmlFor={id}
        className="text-sm leading-5 font-medium text-gray-700 group-focus-within/field:text-brand-base group-data-[invalid=true]/field:text-danger"
      >
        {label}
      </Label>
      {props.variant === "select" ? (
        <Select
          items={props.options}
          value={props.value}
          defaultValue={props.defaultValue}
          onValueChange={props.onValueChange}
          name={props.name}
          disabled={disabled}
          required={props.required}
        >
          <SelectTrigger
            id={id}
            ref={ref as Ref<HTMLButtonElement>}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
          >
            {LeftIcon && (
              <LeftIcon
                aria-hidden
                className={cn(
                  iconClass,
                  "text-gray-800 group-data-[invalid=true]/field:text-danger"
                )}
              />
            )}
            <SelectValue placeholder={props.placeholder} />
          </SelectTrigger>
          <SelectContent
            align="start"
            alignItemWithTrigger={false}
            sideOffset={8}
          >
            {props.options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <TextControl
          {...props}
          id={id}
          describedBy={describedBy}
          invalid={invalid}
          LeftIcon={LeftIcon}
          RightIcon={RightIcon}
          rightAction={rightAction}
          leftAdornment={leftAdornment}
        />
      )}
      {message && (
        <p id={descriptionId} className="text-xs leading-4 text-gray-500">
          {message}
        </p>
      )}
    </div>
  )
}

function TextControl({
  describedBy,
  invalid,
  LeftIcon,
  RightIcon,
  rightAction,
  leftAdornment,
  disabled,
  placeholder,
  variant,
  ...props
}: Omit<TextInputProps, keyof FieldProps> & {
  describedBy?: string
  invalid: boolean
  LeftIcon?: LucideIcon
  RightIcon?: LucideIcon
  rightAction?: ReactNode
  leftAdornment?: ReactNode
}) {
  return (
    <div
      data-slot="input-control"
      data-variant={variant ?? "text"}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      className="flex h-12 w-full items-center gap-3 rounded-lg border border-gray-300 bg-white px-[13px] text-gray-800 focus-within:text-brand-base has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-base/30 has-[input:placeholder-shown]:not-focus-within:not-data-[invalid=true]:text-gray-400 data-[disabled=true]:text-black data-[disabled=true]:opacity-50 data-[invalid=true]:text-danger"
    >
      {LeftIcon && <LeftIcon aria-hidden className="size-4 shrink-0" />}
      {leftAdornment}
      <InputPrimitive
        {...props}
        disabled={disabled}
        placeholder={placeholder ?? " "}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="caret-brand-base"
      />
      {rightAction ??
        (RightIcon && <RightIcon aria-hidden className="size-4 shrink-0" />)}
    </div>
  )
}
