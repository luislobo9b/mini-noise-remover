'use client'

import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Separator } from '@/app/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/app/components/ui/tooltip'
import { HelpCircle } from 'lucide-react'

interface RangeNumberInputProps {
  label: string
  description?: string
  min: number
  max: number
  step: number
  value: number
  defaultValue: number
  suffix: string
  onChange: (value: number) => void
  disabled?: boolean
}

function RangeNumberInput({
  label,
  description,
  min,
  max,
  step,
  value,
  defaultValue,
  suffix,
  onChange,
  disabled,
}: RangeNumberInputProps) {
  const [numberValue, setNumberValue] = useState(defaultValue)

  const handleRangeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value)
      setNumberValue(val)
      onChange(val)
    },
    [onChange]
  )

  const handleNumberChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value)
      if (!isNaN(val) && val >= min && val <= max) {
        setNumberValue(val)
        onChange(val)
      }
    },
    [min, max, onChange]
  )

  const handleNumberBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const val = Number(e.target.value)
      if (isNaN(val)) {
        setNumberValue(value)
      } else if (val < min) {
        setNumberValue(min)
        onChange(min)
      } else if (val > max) {
        setNumberValue(max)
        onChange(max)
      }
    },
    [value, min, max, onChange]
  )

  return (
    <div className="flex w-full items-center gap-4">
      <Label className="w-48 shrink-0 text-sm flex items-center gap-1">
        {label}
        {description && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="size-3.5 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[200px] text-sm">{description}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </Label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleRangeChange}
        disabled={disabled}
        className="h-2 min-w-0 flex-1 bg-muted-foreground/30 rounded-lg appearance-none cursor-pointer accent-primary"
      />
      <Input
        type="number"
        value={numberValue}
        onChange={handleNumberChange}
        onBlur={handleNumberBlur}
        min={min}
        max={max}
        step={step}
        className="w-20 shrink-0 text-right"
        disabled={disabled}
      />
      <span className="min-w-[75px] shrink-0 text-right text-sm text-muted-foreground">
        {value}
        {suffix}
      </span>
    </div>
  )
}

interface DenoiseParams {
  vadThreshold: number
  vadGracePeriod: number
  retroactiveVadGracePeriod: number
}

interface ParameterInputsProps {
  params: DenoiseParams
  onParamsChange: (params: DenoiseParams) => void
  disabled: boolean
}

export function ParameterInputs({ params, onParamsChange, disabled }: ParameterInputsProps) {
  const { t } = useTranslation()
  return (
    <div className="space-y-3">
      <RangeNumberInput
          label={t('denoiser.params.vadThreshold.label')}
          description={t('denoiser.params.vadThreshold.description')}
          min={0}
          max={99}
          step={1}
          value={params.vadThreshold}
          defaultValue={49}
          suffix="%"
          onChange={(v) => onParamsChange({ ...params, vadThreshold: v })}
          disabled={disabled}
        />
        <Separator orientation="horizontal" className="w-full" />
        <RangeNumberInput
          label={t('denoiser.params.vadGracePeriod.label')}
          description={t('denoiser.params.vadGracePeriod.description')}
          min={0}
          max={1000}
          step={10}
          value={params.vadGracePeriod}
          defaultValue={500}
          suffix={` ${t('denoiser.params.suffix.ms')}`}
          onChange={(v) => onParamsChange({ ...params, vadGracePeriod: v })}
          disabled={disabled}
        />
        <Separator orientation="horizontal" className="w-full" />
        <RangeNumberInput
          label={t('denoiser.params.retroactiveVad.label')}
          description={t('denoiser.params.retroactiveVad.description')}
          min={0}
          max={200}
          step={10}
          value={params.retroactiveVadGracePeriod}
          defaultValue={0}
          suffix={` ${t('denoiser.params.suffix.ms')}`}
          onChange={(v) => onParamsChange({ ...params, retroactiveVadGracePeriod: v })}
          disabled={disabled}
        />
      </div>
  )
}
