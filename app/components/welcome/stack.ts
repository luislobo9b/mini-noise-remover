import { AppWindow, Atom, Blocks, Braces, Cable, Package, Palette, Sparkles, Zap, type LucideIcon } from 'lucide-react'

/** One entry in the welcome tour: what a piece of the stack is, and what it buys you here. */
export interface StackEntry {
  id: string
  /** i18n key for the entry label shown in the sidebar and panel heading. */
  label: string
  icon: LucideIcon
  /** The project's own brand colour, used to tint its chip and icon. Conveyor borrows the app's. */
  color: string
  /** i18n key for the entry tagline. */
  tagline: string
  /** i18n keys for the body paragraphs. */
  body: string[]
  /** i18n keys for the highlight cards. */
  highlights: { title: string; description: string }[]
  docs: string
  /** Renders through the landing hero instead of the standard panel. Exactly one entry sets it. */
  hero?: boolean
  /** Leaves this entry out of the landing page's chip row. It still gets its sidebar row and panel. */
  hideChip?: boolean
}

export const STACK: StackEntry[] = [
  {
    id: 'overview',
    color: '#1f83ea',
    label: 'welcome.stack.overview.label',
    icon: Sparkles,
    hero: true,
    tagline: 'welcome.stack.overview.tagline',
    body: [],
    highlights: [],
    docs: 'https://github.com/guasam/mini-noise-remover',
  },
  {
    id: 'electron',
    color: '#47848f',
    label: 'welcome.stack.electron.label',
    icon: AppWindow,
    tagline: 'welcome.stack.electron.tagline',
    body: ['welcome.stack.electron.body.0', 'welcome.stack.electron.body.1'],
    highlights: [
      {
        title: 'welcome.stack.electron.highlights.webTechnologies.title',
        description: 'welcome.stack.electron.highlights.webTechnologies.description',
      },
      {
        title: 'welcome.stack.electron.highlights.oneCodebase.title',
        description: 'welcome.stack.electron.highlights.oneCodebase.description',
      },
      {
        title: 'welcome.stack.electron.highlights.realSystemAccess.title',
        description: 'welcome.stack.electron.highlights.realSystemAccess.description',
      },
    ],
    docs: 'https://www.electronjs.org/docs/latest',
  },
  {
    id: 'react',
    color: '#61dafb',
    label: 'welcome.stack.react.label',
    icon: Atom,
    tagline: 'welcome.stack.react.tagline',
    body: ['welcome.stack.react.body.0', 'welcome.stack.react.body.1'],
    highlights: [
      {
        title: 'welcome.stack.react.highlights.componentModel.title',
        description: 'welcome.stack.react.highlights.componentModel.description',
      },
      {
        title: 'welcome.stack.react.highlights.declarative.title',
        description: 'welcome.stack.react.highlights.declarative.description',
      },
      {
        title: 'welcome.stack.react.highlights.deepEcosystem.title',
        description: 'welcome.stack.react.highlights.deepEcosystem.description',
      },
    ],
    docs: 'https://react.dev',
  },
  {
    id: 'typescript',
    color: '#3178c6',
    label: 'welcome.stack.typescript.label',
    icon: Braces,
    tagline: 'welcome.stack.typescript.tagline',
    body: ['welcome.stack.typescript.body.0', 'welcome.stack.typescript.body.1'],
    highlights: [
      {
        title: 'welcome.stack.typescript.highlights.caughtAtBuild.title',
        description: 'welcome.stack.typescript.highlights.caughtAtBuild.description',
      },
      {
        title: 'welcome.stack.typescript.highlights.editorKnows.title',
        description: 'welcome.stack.typescript.highlights.editorKnows.description',
      },
      {
        title: 'welcome.stack.typescript.highlights.inferenceFirst.title',
        description: 'welcome.stack.typescript.highlights.inferenceFirst.description',
      },
    ],
    docs: 'https://www.typescriptlang.org/docs/',
  },
  {
    id: 'vite',
    color: '#646cff',
    label: 'welcome.stack.vite.label',
    icon: Zap,
    tagline: 'welcome.stack.vite.tagline',
    body: ['welcome.stack.vite.body.0', 'welcome.stack.vite.body.1'],
    highlights: [
      {
        title: 'welcome.stack.vite.highlights.hmr.title',
        description: 'welcome.stack.vite.highlights.hmr.description',
      },
      {
        title: 'welcome.stack.vite.highlights.threeTargets.title',
        description: 'welcome.stack.vite.highlights.threeTargets.description',
      },
      {
        title: 'welcome.stack.vite.highlights.optimisedOutput.title',
        description: 'welcome.stack.vite.highlights.optimisedOutput.description',
      },
    ],
    docs: 'https://electron-vite.org',
  },
  {
    id: 'conveyor',
    color: '#1f83ea',
    label: 'welcome.stack.conveyor.label',
    icon: Cable,
    tagline: 'welcome.stack.conveyor.tagline',
    body: ['welcome.stack.conveyor.body.0', 'welcome.stack.conveyor.body.1'],
    highlights: [
      {
        title: 'welcome.stack.conveyor.highlights.inferred.title',
        description: 'welcome.stack.conveyor.highlights.inferred.description',
      },
      {
        title: 'welcome.stack.conveyor.highlights.hooks.title',
        description: 'welcome.stack.conveyor.highlights.hooks.description',
      },
      {
        title: 'welcome.stack.conveyor.highlights.stateAcrossWindows.title',
        description: 'welcome.stack.conveyor.highlights.stateAcrossWindows.description',
      },
      {
        title: 'welcome.stack.conveyor.highlights.guards.title',
        description: 'welcome.stack.conveyor.highlights.guards.description',
      },
      {
        title: 'welcome.stack.conveyor.highlights.typedFailures.title',
        description: 'welcome.stack.conveyor.highlights.typedFailures.description',
      },
      {
        title: 'welcome.stack.conveyor.highlights.testable.title',
        description: 'welcome.stack.conveyor.highlights.testable.description',
      },
    ],
    docs: 'https://github.com/guasam/mini-noise-remover',
  },
  {
    id: 'tailwind',
    color: '#38bdf8',
    label: 'welcome.stack.tailwind.label',
    icon: Palette,
    tagline: 'welcome.stack.tailwind.tagline',
    body: ['welcome.stack.tailwind.body.0', 'welcome.stack.tailwind.body.1'],
    highlights: [
      {
        title: 'welcome.stack.tailwind.highlights.designTokens.title',
        description: 'welcome.stack.tailwind.highlights.designTokens.description',
      },
      {
        title: 'welcome.stack.tailwind.highlights.noDeadCss.title',
        description: 'welcome.stack.tailwind.highlights.noDeadCss.description',
      },
      {
        title: 'welcome.stack.tailwind.highlights.consistent.title',
        description: 'welcome.stack.tailwind.highlights.consistent.description',
      },
    ],
    docs: 'https://tailwindcss.com/docs',
  },
  {
    id: 'shadcn',
    color: '#8b8b93',
    label: 'welcome.stack.shadcn.label',
    hideChip: true,
    icon: Blocks,
    tagline: 'welcome.stack.shadcn.tagline',
    body: ['welcome.stack.shadcn.body.0', 'welcome.stack.shadcn.body.1'],
    highlights: [
      {
        title: 'welcome.stack.shadcn.highlights.yours.title',
        description: 'welcome.stack.shadcn.highlights.yours.description',
      },
      {
        title: 'welcome.stack.shadcn.highlights.accessible.title',
        description: 'welcome.stack.shadcn.highlights.accessible.description',
      },
      {
        title: 'welcome.stack.shadcn.highlights.addOnly.title',
        description: 'welcome.stack.shadcn.highlights.addOnly.description',
      },
    ],
    docs: 'https://ui.shadcn.com/docs',
  },
  {
    id: 'builder',
    color: '#4f9d69',
    label: 'welcome.stack.builder.label',
    hideChip: true,
    icon: Package,
    tagline: 'welcome.stack.builder.tagline',
    body: ['welcome.stack.builder.body.0', 'welcome.stack.builder.body.1'],
    highlights: [
      {
        title: 'welcome.stack.builder.highlights.threePlatforms.title',
        description: 'welcome.stack.builder.highlights.threePlatforms.description',
      },
      {
        title: 'welcome.stack.builder.highlights.configured.title',
        description: 'welcome.stack.builder.highlights.configured.description',
      },
      {
        title: 'welcome.stack.builder.highlights.unpacked.title',
        description: 'welcome.stack.builder.highlights.unpacked.description',
      },
    ],
    docs: 'https://www.electron.build',
  },
]
