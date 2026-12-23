'use client'

import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Separator } from '@/app/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/app/components/ui/tooltip'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { HelpCircle } from 'lucide-react'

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

type Mode = 'basic' | 'advanced'

// Basic "Reduzir ruído" (0-100%) maps directly to VAD Threshold (0-99%).
// Slider allows 100, but the value sent to the CLI is clamped to 99.
function noiseReductionToVadThreshold(value: number): number {
  return Math.min(99, Math.round(value))
}

function vadThresholdToNoiseReduction(value: number): number {
  return Math.round(Math.max(0, Math.min(100, value)))
}

const LEVEL_ROWS: { range: string; key: string }[] = [
  { range: '0%', key: 'none' },
  { range: '1% a 20%', key: 'light' },
  { range: '21% a 49%', key: 'moderate' },
  { range: '50% a 75%', key: 'medium' },
  { range: '76% a 100%', key: 'aggressive' },
]

function noiseReductionLevel(value: number, t: (key: string) => string): string {
  if (value === 0) return t('denoiser.params.noiseReduction.levels.none')
  if (value <= 20) return t('denoiser.params.noiseReduction.levels.light')
  if (value <= 49) return t('denoiser.params.noiseReduction.levels.moderate')
  if (value <= 75) return t('denoiser.params.noiseReduction.levels.medium')
  return t('denoiser.params.noiseReduction.levels.aggressive')
}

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
      <Label className="w-48 shrink-0 flex items-center gap-1">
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
        className="h-[0.125rem] min-w-0 flex-1 bg-muted-foreground/30 rounded-lg appearance-none cursor-pointer accent-primary"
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

export function ParameterInputs({ params, onParamsChange, disabled }: ParameterInputsProps) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<Mode>('basic')
  const [noiseReduction, setNoiseReduction] = useState(() => vadThresholdToNoiseReduction(params.vadThreshold))
  const [vadThreshold, setVadThreshold] = useState(params.vadThreshold)
  const [vadGracePeriod, setVadGracePeriod] = useState(params.vadGracePeriod)
  const [retroactiveVadGracePeriod, setRetroactiveVadGracePeriod] = useState(params.retroactiveVadGracePeriod)

  const handleNoiseReductionChange = useCallback(
    (value: number) => {
      setNoiseReduction(value)
      onParamsChange({
        vadThreshold: Math.min(99, noiseReductionToVadThreshold(value)),
        vadGracePeriod: 500,
        retroactiveVadGracePeriod: 0,
      })
    },
    [onParamsChange]
  )

  const handleModeChange = useCallback(
    (next: Mode) => {
      setMode(next)
      if (next === 'basic') {
        onParamsChange({
          vadThreshold: Math.min(99, noiseReductionToVadThreshold(noiseReduction)),
          vadGracePeriod: 500,
          retroactiveVadGracePeriod: 0,
        })
      } else {
        onParamsChange({
          vadThreshold: Math.min(99, vadThreshold),
          vadGracePeriod,
          retroactiveVadGracePeriod,
        })
      }
    },
    [noiseReduction, vadThreshold, vadGracePeriod, retroactiveVadGracePeriod, onParamsChange]
  )

  return (
    <div className="space-y-3">
      <Tabs value={mode} onValueChange={handleModeChange}>
        <TabsList>
          <TabsTrigger value="basic" className="cursor-pointer">
            {t('denoiser.tabs.basic')}
          </TabsTrigger>
          <TabsTrigger value="advanced" className="cursor-pointer">
            {t('denoiser.tabs.advanced')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="basic" className="space-y-3">
          <div className="flex w-full items-center gap-4 h-9">
            <Label className="w-48 shrink-0 flex items-center gap-1">
              {t('denoiser.params.noiseReduction.label')}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="size-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[500px] text-sm text-left">
                    <div className="space-y-2">
                      {LEVEL_ROWS.map((row) => (
                        <div key={row.key} className="flex justify-between text-xs">
                          <span>{row.range}</span>
                          <span>{t(`denoiser.params.noiseReduction.levels.${row.key}`)}</span>
                        </div>
                      ))}
                      <Separator orientation="horizontal" className="w-full mb-1" />
                      <div className="space-y-1 text-xs leading-relaxed">
                        <p>
                          {t('denoiser.params.noiseReduction.info.small')}{' '}
                          {t('denoiser.params.noiseReduction.info.medium')}{' '}
                          {t('denoiser.params.noiseReduction.info.aggressive')}
                        </p>
                        <p>
                          {t('denoiser.params.noiseReduction.info.sameAsAdvanced')}{' '}
                          {t('denoiser.params.noiseReduction.info.maxClamp')}
                        </p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={noiseReduction}
              onChange={(e) => handleNoiseReductionChange(Number(e.target.value))}
              disabled={disabled}
              className="h-[0.125rem] min-w-0 flex-1 bg-muted-foreground/30 rounded-full appearance-none cursor-pointer accent-primary"
            />
            <span className="min-w-[200px] shrink-0 text-right text-sm text-muted-foreground">
              {noiseReduction}% — {noiseReductionLevel(noiseReduction, t)}
            </span>
          </div>
        </TabsContent>
        <TabsContent value="advanced" className="space-y-3">
          <RangeNumberInput
            label={t('denoiser.params.vadThreshold.label')}
            description={t('denoiser.params.vadThreshold.description')}
            min={0}
            max={99}
            step={1}
            value={vadThreshold}
            defaultValue={vadThreshold}
            suffix="%"
            onChange={(v) => {
              setVadThreshold(v)
              onParamsChange({
                vadThreshold: Math.min(99, v),
                vadGracePeriod,
                retroactiveVadGracePeriod,
              })
            }}
            disabled={disabled}
          />
          <Separator orientation="horizontal" className="w-full" />
          <RangeNumberInput
            label={t('denoiser.params.vadGracePeriod.label')}
            description={t('denoiser.params.vadGracePeriod.description')}
            min={0}
            max={1000}
            step={10}
            value={vadGracePeriod}
            defaultValue={vadGracePeriod}
            suffix={` ${t('denoiser.params.suffix.ms')}`}
            onChange={(v) => {
              setVadGracePeriod(v)
              onParamsChange({
                vadThreshold: Math.min(99, mode === 'basic' ? noiseReductionToVadThreshold(noiseReduction) : vadThreshold),
                vadGracePeriod: v,
                retroactiveVadGracePeriod,
              })
            }}
            disabled={disabled}
          />
          <Separator orientation="horizontal" className="w-full" />
          <RangeNumberInput
            label={t('denoiser.params.retroactiveVad.label')}
            description={t('denoiser.params.retroactiveVad.description')}
            min={0}
            max={200}
            step={10}
            value={retroactiveVadGracePeriod}
            defaultValue={retroactiveVadGracePeriod}
            suffix={` ${t('denoiser.params.suffix.ms')}`}
            onChange={(v) => {
              setRetroactiveVadGracePeriod(v)
              onParamsChange({
                vadThreshold: Math.min(99, mode === 'basic' ? noiseReductionToVadThreshold(noiseReduction) : vadThreshold),
                vadGracePeriod,
                retroactiveVadGracePeriod: v,
              })
            }}
            disabled={disabled}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
