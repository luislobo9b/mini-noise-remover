🌐 [Português (Brasil)](README-PTBR.md)

# Mini Noise Remover 🎙️✨

> **Free, lightweight, and focused desktop audio noise suppression application for Windows, macOS, and Linux.**

![1. first view dark and light](docs/screenshots/1.%20first%20view%20dark%20and%20light.webp)

---

## 📌 Overview

**Mini Noise Remover** is a free open-source desktop application engineered to eliminate background hiss and ambient noise from audio and video files while preserving human voice clarity.

In many popular video editing applications, noise reduction features are locked behind paid subscriptions. **Mini Noise Remover** bridges this gap by providing a standalone, zero-cost desktop utility where creators can quickly clean their media files before importing them into their main editing software.

## 📸 Screenshots

![2. basic mode](docs/screenshots/2.%20basic%20mode.webp)

![3. settings](docs/screenshots/3.%20settings.webp)

---

## ✨ Key Features

- **🎙️ Voice-Preserving Noise Suppression**: Intelligently suppresses background noise and hiss from video and audio files without muffling speech.
- **🎚️ Customizable Intensity & Padding**: Adjust reduction levels (0–99%, default ~75–80%) and set advanced pre/post voice preservation padding (e.g., 500ms before/after voice detection to prevent word clipping).
- **📂 Batch File Queue**: Load multiple MP3, MP4, or audio/video files at once into a scrollable processing queue.
- **🖼️ Media Thumbnail Extraction**: Automatically extracts embedded album art for MP3s (via `music-metadata`) and video frame previews for MP4s.
- **🎨 Modern Frameless UI & Themes**: Custom frameless titlebar with integrated window controls, offering seamless Light and Dark mode toggles.
- **🌐 Multilingual Support (i18n)**: Native internationalization with English and Portuguese language support (`i18next` / `react-i18next`).
- **⚡ Real-Time Processing Feedback**: Live progress bar with exact percentage complete and estimated time remaining, producing non-destructive output files tagged with noise reduction metrics.

---

## 🛠️ Tech Stack & Architecture

### Desktop & Core Runtime

- **Runtime / Desktop**: Electron 45, electron-vite 5, Vite 7, TypeScript 6.
- **Architecture**: Separated process structure (`lib/main`, `lib/preload`, `app`).

### Frontend UI & Styling

- **Framework**: React 19.
- **Styling**: Tailwind CSS 4 (`@tailwindcss/vite`, `tw-animate-css`).
- **Design System / UI**: Modern components built with `radix-ui`, `@base-ui/react`, `lucide-react`, `sonner`, and `vaul`.

### State, Data & Forms

- **State Management**: Zustand.
- **Data Querying & Cache**: TanStack React Query.
- **Form Management**: React Hook Form with Zod validation.
- **i18n**: `i18next` and `react-i18next`.

### Native Integration & Audio Engine

- **Type-Safe IPC**: `electron-conveyor` for strongly-typed IPC combined with custom IPC handlers.
- **Audio Engine**: Powered by `melt` (MLT Framework CLI) and LADSPA / RNNoise binary filters bundled inside `resources/mlt` (inspired by Kdenlive's open-source noise reduction architecture).
- **Metadata Handling**: `music-metadata` for media parsing and cover art extraction.

### Build & Quality Tooling

- **Packaging**: `electron-builder` targeting Windows (NSIS installer), macOS, and Linux.
- **Code Quality**: ESLint 9 + `typescript-eslint`, Prettier, `cross-env`, npm scripts with `package-lock.json`.

---

## 📁 Project Structure

```text
mini-noise-remover/
├── app/                  # Frontend Renderer (React 19, Tailwind CSS 4, Radix/shadcn UI)
├── lib/
│   ├── main/             # Electron Main Process (IPC Handlers, Engine Manager)
│   └── preload/          # Electron Preload Scripts (electron-conveyor typed bridges)
├── resources/
│   └── mlt/              # Packaged MLT / Melt CLI binaries & LADSPA/RNNoise filters
├── docs/
│   └── screenshots/      # README screenshots
├── build/                # Packaging assets (icons, installers)
├── package.json
└── electron-builder.yml
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- `npm` or `pnpm`

### Installation & Development

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd mini-noise-remover
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run in Development Mode:**

   ```bash
   npm run dev
   ```

4. **Build Production Executables:**
   ```bash
   # Build for current OS
   npm run build

   # Build specifically for Windows (NSIS)
   npm run build:win

   # Build specifically for macOS
   npm run build:mac

   # Build specifically for Linux
   npm run build:linux
   ```

---

## 📜 License & Acknowledgements

This project is available under the [MIT](LICENSE) license.

Special thanks to the open-source **MLT Framework**, **Kdenlive**, and **RNNoise/LADSPA** projects, whose audio processing engines inspired this application's native architecture.
