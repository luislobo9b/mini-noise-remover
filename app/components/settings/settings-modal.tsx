import { Settings } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/app/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { useThemeStore, type Theme } from '@/app/shell/theme-store'
import { useLanguageStore, type Language } from '@/app/shell/i18n-store'

const themes: { value: Theme; label: string; icon: typeof Settings }[] = [
  { value: 'light', label: 'theme.light', icon: Settings },
  { value: 'dark', label: 'theme.dark', icon: Settings },
  { value: 'system', label: 'theme.system', icon: Settings },
]

const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'language.en' },
  { value: 'pt-BR', label: 'language.ptBR' },
  { value: 'auto', label: 'language.auto' },
]

export function SettingsButton() {
  const { t } = useTranslation()
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)
  const language = useLanguageStore((s) => s.language)
  const setLanguage = useLanguageStore((s) => s.setLanguage)
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={t('settings.title')}
          className="flex h-10 w-11 items-center justify-center text-foreground/60 cursor-pointer transition-colors hover:bg-accent hover:text-foreground"
        >
          <Settings className="size-4" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('settings.title')}</DialogTitle>
          <DialogDescription>{t('settings.description')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">{t('settings.theme')}</label>
            <Select value={theme} onValueChange={(v) => setTheme(v as Theme)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('theme.placeholder')} />
              </SelectTrigger>
              <SelectContent>
                {themes.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    <span>{t(label)}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium">{t('settings.language')}</label>
            <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('language.placeholder')} />
              </SelectTrigger>
              <SelectContent>
                {languages.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    <span>{t(label)}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
