🌐 [English](README.md)

# Mini Noise Remover 🎙️✨

> **Aplicativo desktop gratuito, leve e focado em supressão de ruído de áudio para Windows, macOS e Linux.**

![Vibe Code](docs/label-vibe-code.webp)

![1. first view dark and light](docs/screenshots/1.%20first%20view%20dark%20and%20light.webp)

---

## 📌 Visão Geral

O **Mini Noise Remover** é um aplicativo desktop gratuito e open-source desenvolvido para eliminar ruídos de fundo e chiados em arquivos de áudio e vídeo mantendo a clareza e naturalidade da voz humana.

Em muitos editores de vídeo populares, recursos de remoção de ruído são restritos a planos pagos. O **Mini Noise Remover** oferece uma ferramenta independente e gratuita para que criadores de conteúdo possam limpar seus arquivos de mídia antes de importá-los para o software de edição principal.

## 📸 Capturas de Tela

![2. basic mode](docs/screenshots/2.%20basic%20mode.webp)

![3. settings](docs/screenshots/3.%20settings.webp)

---

## ✨ Recursos Principais

- **🎙️ Supressão de Ruído Focado em Voz**: Remove chiados e ruídos de fundo sem abafar ou distorcer a fala.
- **🎚️ Controle de Intensidade e Tolerância**: Ajuste fino da intensidade da redução (0–99%, padrão em ~75–80%) e margens de milissegundos antes/depois da voz para evitar cortes na fala.
- **📂 Fila de Processamento em Lote**: Adicione múltiplos arquivos MP3, MP4 e outros formatos em uma lista rolável.
- **🖼️ Extração de Capas e Thumbnails**: Leitura automática de capas de MP3 (via `music-metadata`) e quadros de pré-visualização de vídeos MP4.
- **🎨 Interface sem Borda e Temas**: Barra de título customizada com botões de janela integrados e suporte aos modos Claro e Escuro.
- **🌐 Suporte Multilíngue (i18n)**: Suporte nativo aos idiomas Português e Inglês (`i18next` / `react-i18next`).
- **⚡ Progresso em Tempo Real**: Exibição de porcentagem concluída, tempo estimado restante e salvamento de arquivos não destrutivos.

---

## 🛠️ Tecnologias e Arquitetura

### Desktop e Runtime

- **Runtime / Desktop**: Electron 45, electron-vite 5, Vite 7, TypeScript 6.
- **Arquitetura**: Estrutura separada por processo (`lib/main`, `lib/preload`, `app`).

### Frontend e UI

- **Framework**: React 19.
- **Estilização**: Tailwind CSS 4 (`@tailwindcss/vite`, `tw-animate-css`).
- **Design System / UI**: Componentes modernos com `radix-ui`, `@base-ui/react`, `lucide-react`, `sonner` e `vaul`.

### Estado, Dados e Formulários

- **Gerenciamento de Estado**: Zustand.
- **Dados e Cache**: TanStack React Query.
- **Formulários**: React Hook Form com validação via Zod.
- **i18n**: `i18next` e `react-i18next`.

### Integração Nativa e Engine de Áudio

- **IPC Tipado**: `electron-conveyor` para IPC fortemente tipado, combinado com handlers customizados.
- **Engine de Áudio**: Baseada em `melt` (MLT Framework CLI) e filtros LADSPA / RNNoise empacotados em `resources/mlt` (inspirada na arquitetura de redução de ruído open-source do Kdenlive).
- **Metadados**: `music-metadata` para leitura de mídia e extração de capas.

### Build e Qualidade

- **Empacotamento**: `electron-builder` com alvo para Windows (instalador NSIS), macOS e Linux.
- **Qualidade de Código**: ESLint 9 + `typescript-eslint`, Prettier, `cross-env`, scripts npm com `package-lock.json`.

---

## 📁 Estrutura do Projeto

```text
mini-noise-remover/
├── app/                  # Frontend Renderer (React 19, Tailwind CSS 4, Radix/shadcn UI)
├── lib/
│   ├── main/             # Processo Principal Electron (IPC Handlers, Engine Manager)
│   └── preload/          # Scripts de Preload (bridges tipadas do electron-conveyor)
├── resources/
│   └── mlt/              # Binários MLT / Melt CLI e filtros LADSPA/RNNoise
├── docs/
│   └── screenshots/      # Capturas de tela do README
├── build/                # Assets de empacotamento (ícones, instaladores)
├── package.json
└── electron-builder.yml
```

---

## 🚀 Como Executar e Compilar

### Pré-requisitos

- Node.js (v20+ recomendado)
- `npm` ou `pnpm`

### Instalação e Desenvolvimento

1. **Clone o repositório:**

   ```bash
   git clone <repository-url>
   cd mini-noise-remover
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Execute em modo de desenvolvimento:**

   ```bash
   npm run dev
   ```

4. **Gere os executáveis de produção:**
   ```bash
   # Build para o SO atual
   npm run build

   # Build específico para Windows (NSIS)
   npm run build:win

   # Build específico para macOS
   npm run build:mac

   # Build específico para Linux
   npm run build:linux
   ```

---

## 📜 Licença e Agradecimentos

Este projeto é disponibilizado sob a licença [MIT](LICENSE).

Agradecimentos especiais aos projetos open-source **MLT Framework**, **Kdenlive** e **RNNoise/LADSPA**, cujos motores de processamento de áudio serviram de inspiração para a arquitetura nativa deste aplicativo.
