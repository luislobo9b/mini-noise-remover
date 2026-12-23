import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

export type Language = 'en' | 'pt-BR' | 'auto'

const resources = {
  en: {
    translation: {
      // Common / settings
      settings: {
        title: 'Settings',
        description: 'Customize the appearance of the app.',
        theme: 'Theme',
        language: 'Language',
      },
      theme: {
        light: 'Light',
        dark: 'Dark',
        system: 'System',
        placeholder: 'Select theme',
      },
      language: {
        en: 'English',
        ptBR: 'Portuguese (Brazil)',
        auto: 'Automatic',
        placeholder: 'Select language',
      },

      // Titlebar / window chrome
      app: {
        name: 'Mini Noise Remover',
      },
      window: {
        minimize: 'Minimize',
        maximize: 'Maximize',
        close: 'Close',
      },

      // Menu
      menu: {
        file: 'File',
        closeWindow: 'Close Window',
        edit: 'Edit',
        undo: 'Undo',
        redo: 'Redo',
        cut: 'Cut',
        copy: 'Copy',
        paste: 'Paste',
        selectAll: 'Select All',
        view: 'View',
        reload: 'Reload',
        toggleDevTools: 'Toggle DevTools',
        zoomIn: 'Zoom In',
        zoomOut: 'Zoom Out',
        actualSize: 'Actual Size',
        toggleFullscreen: 'Toggle Fullscreen',
      },

      // Denoiser
      denoiser: {
        title: 'Remove noise',
        meltMissing:
          'The melt binary (MLT) was not found on the system. Install MLT and the LADSPA librnnoise plugin (ID 9354877) before removing noise. See the checklist in PLANO_ELECTRON_MLT.md.',
        status: {
          select: 'Select a file to start',
          noFiles: 'No file selected.',
          oneFile: 'File selected. Click to remove noise.',
          manyFiles: '{{count}} file(s) selected. Click to remove noise.',
          processing: 'Removing noise...',
          processingFile: 'Removing noise {{current}} of {{total}}...',
          cancelled: 'Canceled by user.',
          canceling: 'Canceling...',
          completed: 'Completed: {{count}} file(s)',
          failed: 'Failed to remove noise',
          error: 'Error: {{msg}}',
        },
        drop: {
          dragActive1: 'Drop files here',
          dragActive2: 'Drop to remove noise',
          inactive: 'Click or drag an audio or video item',
          unsupported: 'Unsupported format. Use: mp4, mp3, wav, mov, avi, mkv.',
          remove: 'Remove {{name}}',
        },
        process: {
          cancel: 'Cancel',
          removeNoise: 'Remove noise',
          openFolder: 'Open file folder',
          openFile: 'Open file',
        },
        tabs: {
          basic: 'Basic',
          advanced: 'Advanced',
        },
        params: {
          noiseReduction: {
            label: 'Reduce noise',
            levels: {
              none: 'No reduction',
              light: 'Light reduction',
              moderate: 'Moderate reduction',
              medium: 'Medium reduction',
              aggressive: 'Aggressive reduction',
            },
            info: {
              small: 'Small reductions cause little loss of information.',
              medium: 'Medium reductions are ideal when seeking balance between voice and background.',
              aggressive:
                'Aggressive reductions may slightly compromise the audio. Compare with medium reduction to choose the best option.',
              sameAsAdvanced: 'This is exactly the same value as the VAD Threshold in advanced mode.',
              maxClamp: 'The maximum value is 99%; setting 100% will send 99%.',
            },
          },
          vadThreshold: {
            label: 'VAD Threshold (%)',
            description: 'Minimum probability to consider a sound as voice.',
          },
          vadGracePeriod: {
            label: 'VAD Grace Period (ms)',
            description: 'Additional audio kept after voice stops being detected.',
          },
          retroactiveVad: {
            label: 'Retroactive VAD (ms)',
            description: 'Amount of audio before detection recovered to preserve the start of words.',
          },
          suffix: {
            ms: 'ms',
          },
        },
      },

      // Close confirmation dialog
      dialog: {
        close: {
          title: 'Processes in progress',
          description: 'There are processes in progress. Do you really want to cancel them and close the app?',
          stay: 'Continue in app',
          exit: 'Exit, canceling process',
        },
      },

      // Welcome
      welcome: {
        title: 'Mini Noise Remover starter kit!',
        subtitle:
          '{{tagline}}. The window, titlebar, menu, theming, and a fully typed bridge between processes are already working. Everything past that is yours.',
        disposable:
          'This screen is the one part meant to be thrown away. Delete app/components/welcome and the <Welcome /> line in app.tsx for an empty window.',
        docs: 'Documentation',
        demo: {
          title: 'See the whole thing running',
          intro:
            'The same shell you are looking at, with a page per primitive. Each one is a working feature rather than a snippet.',
          howTo: 'How to get there',
          step1:
            'Close this window, then stop the dev server with Ctrl + C in the terminal running it. Switching branches underneath a running build leaves it half rebuilt.',
          step2: 'Run these three commands. The demo branch carries extra dependencies, hence the install.',
          back: 'Nothing is lost by looking. Everything on this branch is on that one too, and git switch main brings you back the same way.',
          demoBranch: 'demo branch',
          copyCommands: 'Copy commands',
        },
        pages: {
          streaming: { label: 'Streaming', blurb: 'Live model replies, token by token' },
          folderAnalyzer: { label: 'Folder analyzer', blurb: 'Native dialog, then a streamed scan' },
          systemMonitor: { label: 'System monitor', blurb: 'Live CPU, polled from main' },
          sharedState: { label: 'Shared state', blurb: 'One store, mirrored across windows' },
          middleware: { label: 'Middleware', blurb: 'Guarded calls, typed errors' },
          ghostCursors: { label: 'Ghost cursors', blurb: 'Pointer presence between windows' },
        },
        stack: {
          overview: {
            label: 'Overview',
            tagline: 'A starting point, not a framework',
          },
          electron: {
            label: 'Electron',
            tagline: 'Chromium and Node.js in a single runtime',
            body: [
              'Electron pairs a Chromium renderer with a Node.js main process, so the interface is ordinary web code while the parts that need the machine keep full system access.',
              'The split matters: the renderer here runs sandboxed, and anything touching the filesystem, the native menu, or the window itself crosses a deliberate boundary to reach the main process.',
            ],
            highlights: [
              {
                title: 'Web technologies',
                description: 'Build the interface with the DOM, CSS, and the tools you know',
              },
              { title: 'One codebase', description: 'The same source ships to macOS, Windows, and Linux' },
              {
                title: 'Real system access',
                description: 'Files, menus, notifications, and windows, from the main process',
              },
            ],
          },
          react: {
            label: 'React',
            tagline: 'Interfaces composed from small pieces',
            body: [
              'React describes the interface as a function of state. You write what each state should look like, and the library works out what to change on screen.',
              'Components keep related markup, behaviour, and styling together, which is what makes a screen like this one liftable in a single folder.',
            ],
            highlights: [
              { title: 'Component model', description: 'Encapsulated pieces that own their state and compose freely' },
              { title: 'Declarative', description: 'Describe the result you want; React reconciles the difference' },
              { title: 'Deep ecosystem', description: 'Routing, data fetching, and animation are a package away' },
            ],
          },
          typescript: {
            label: 'TypeScript',
            tagline: 'Mistakes surface before the app runs',
            body: [
              'Types are what let a desktop app of any size stay approachable. Renaming a handler or changing a payload turns into a list of compiler errors rather than a runtime surprise.',
              'It pays off most at the process boundary, where a typo in a channel name would otherwise fail silently at runtime with nothing to catch it.',
            ],
            highlights: [
              { title: 'Caught at build', description: 'npm run typecheck fails before a broken build ships' },
              { title: 'Editor knows the shape', description: 'Completion and rename work across process boundaries' },
              { title: 'Inference first', description: 'Most types are derived, not written by hand' },
            ],
          },
          vite: {
            label: 'Vite',
            tagline: 'Instant reloads, in both processes',
            body: [
              'electron-vite extends Vite across the whole app: main, preload, and renderer each get their own build, configured in one file.',
              'In development the renderer hot-reloads in place, and editing main-process code restarts it automatically. In production everything is bundled and tree-shaken.',
            ],
            highlights: [
              {
                title: 'Hot module replacement',
                description: 'Interface edits appear without losing the current state',
              },
              {
                title: 'Three targets, one config',
                description: 'Main, preload, and renderer built from a single file',
              },
              { title: 'Optimised output', description: 'Assets and native dependencies handled for packaging' },
            ],
          },
          conveyor: {
            label: 'Conveyor',
            tagline: 'Typed IPC and live state across every window',
            body: [
              'Define a feature once in the main process and the renderer infers its entire client from that one type. No hand-written client, no channel strings, no query keys. Adding a call is a single edit, and a typo is a compile error rather than a runtime surprise.',
              'Five primitives cover the surface: queries read, commands write, streams push chunks as they are produced, events push from main, and stores keep state live in every window at once. Anything arriving from the renderer is validated first, because a member that takes input has to declare its schema.',
            ],
            highlights: [
              {
                title: 'Inferred, not written',
                description: 'The renderer imports one router type and gets the whole client',
              },
              {
                title: 'Hooks, auto-keyed',
                description: 'useQuery, useMutation, useStream and useEvent, keyed by call path',
              },
              {
                title: 'State across windows',
                description: 'Main owns it, every window mirrors it live, and it can persist',
              },
              {
                title: 'Guards that narrow',
                description: 'Middleware on reusable bases, narrowing context for everything below',
              },
              {
                title: 'Typed failures',
                description: 'Errors cross with a stable code, so you branch on code not strings',
              },
              {
                title: 'Testable without Electron',
                description: 'createCaller runs procedures in process, middleware included',
              },
            ],
          },
          tailwind: {
            label: 'Tailwind',
            tagline: 'Styling that stays next to the markup',
            body: [
              'Utility classes keep a component readable in one place: you see the structure and its styling together, without tracing a class name to a stylesheet somewhere else.',
              'The palette here is a set of CSS custom properties, so light and dark themes are the same markup reading different token values.',
            ],
            highlights: [
              { title: 'Design tokens', description: 'Colors defined once and themed through custom properties' },
              { title: 'No dead CSS', description: 'Only the classes actually used reach the bundle' },
              { title: 'Consistent by default', description: 'Shared spacing and type scales across every screen' },
            ],
          },
          shadcn: {
            label: 'shadcn/ui',
            tagline: 'Components you own, not ones you import',
            body: [
              'The components under app/components/ui are copied into the project rather than installed from a package. There is no wrapper to fight and no upstream release to wait on: if a button needs a different focus ring, you edit the button.',
              'They are built on Radix primitives, so keyboard handling, focus management, and screen-reader semantics are already correct in the parts that are easy to get wrong.',
            ],
            highlights: [
              { title: 'Yours to edit', description: 'Source lives in the repo, so changes are ordinary edits' },
              { title: 'Accessible underneath', description: 'Radix handles focus, keyboard, and ARIA semantics' },
              { title: 'Add only what you need', description: 'Pull in further components one at a time with the CLI' },
            ],
          },
          builder: {
            label: 'electron-builder',
            tagline: 'From source to installers people can run',
            body: [
              'Building the app is only half of shipping it. electron-builder turns the bundled output into real installers: a .dmg for macOS, an NSIS installer for Windows, and AppImage or .deb for Linux.',
              'The configuration lives in electron-builder.yml and is already filled in, so the first release is a command rather than a research project.',
            ],
            highlights: [
              { title: 'Three platforms', description: 'Separate scripts for macOS, Windows, and Linux targets' },
              { title: 'Configured already', description: 'electron-builder.yml ships with sane defaults to adjust' },
              {
                title: 'Unpacked builds too',
                description: 'build:unpack produces a runnable directory for quick checks',
              },
            ],
          },
        },
      },
      // Tips
      tips: {
        demoBranch: 'Switch to the demo branch to try every primitive conveyor provides.',
        altKey: 'Press {{key}} to show or hide the menu bar.',
        devTools: 'The View menu has Toggle DevTools, and zoom controls for the whole window.',
        themeToggle: 'The light and dark toggle sits at the right of the titlebar, and the choice sticks.',
        ipc: 'Add your own IPC in conveyor/modules, then register it in router.ts.',
      },
    },
  },
  'pt-BR': {
    translation: {
      // Common / settings
      settings: {
        title: 'Configurações',
        description: 'Personalize a aparência do app.',
        theme: 'Tema',
        language: 'Idioma',
      },
      theme: {
        light: 'Claro',
        dark: 'Escuro',
        system: 'Sistema',
        placeholder: 'Selecionar tema',
      },
      language: {
        en: 'Inglês',
        ptBR: 'Português (Brasil)',
        auto: 'Automático',
        placeholder: 'Selecionar idioma',
      },

      // Titlebar / window chrome
      app: {
        name: 'Mini Noise Remover',
      },
      window: {
        minimize: 'Minimizar',
        maximize: 'Maximizar',
        close: 'Fechar',
      },

      // Menu
      menu: {
        file: 'Arquivo',
        closeWindow: 'Fechar janela',
        edit: 'Editar',
        undo: 'Desfazer',
        redo: 'Refazer',
        cut: 'Recortar',
        copy: 'Copiar',
        paste: 'Colar',
        selectAll: 'Selecionar tudo',
        view: 'Exibir',
        reload: 'Recarregar',
        toggleDevTools: 'Alternar Ferramentas do Desenvolvedor',
        zoomIn: 'Ampliar',
        zoomOut: 'Reduzir',
        actualSize: 'Tamanho real',
        toggleFullscreen: 'Alternar tela cheia',
      },

      // Denoiser
      denoiser: {
        title: 'Remover ruído',
        meltMissing:
          'O binário melt (MLT) não foi encontrado no sistema. Instale o MLT e o plugin LADSPA librnnoise (ID 9354877) antes de remover ruído. Consulte o checklist do PLANO_ELECTRON_MLT.md.',
        status: {
          select: 'Selecione um arquivo para começar',
          noFiles: 'Nenhum arquivo selecionado.',
          oneFile: 'Arquivo selecionado. Clique para remover ruído.',
          manyFiles: '{{count}} arquivo(s) selecionado(s). Clique para remover ruído.',
          processing: 'Removendo ruído...',
          processingFile: 'Removendo ruído {{current}} de {{total}}...',
          cancelled: 'Cancelado pelo usuário.',
          canceling: 'Cancelando...',
          completed: 'Concluído: {{count}} arquivo(s)',
          failed: 'Falha ao remover ruído',
          error: 'Erro: {{msg}}',
        },
        drop: {
          dragActive1: 'Solte os arquivos aqui',
          dragActive2: 'Largue para remover ruído',
          inactive: 'Clique ou arraste um item de áudio ou vídeo',
          unsupported: 'Formato não suportado. Use: mp4, mp3, wav, mov, avi, mkv.',
          remove: 'Remover {{name}}',
        },
        process: {
          cancel: 'Cancelar',
          removeNoise: 'Remover ruído',
          openFolder: 'Abrir pasta do arquivo',
          openFile: 'Abrir arquivo',
        },
        tabs: {
          basic: 'Básico',
          advanced: 'Avançado',
        },
        params: {
          noiseReduction: {
            label: 'Reduzir ruído',
            levels: {
              none: 'Nenhuma redução',
              light: 'Redução leve',
              moderate: 'Redução moderada',
              medium: 'Redução média',
              aggressive: 'Redução agressiva',
            },
            info: {
              small: 'Reduções pequenas causam pouca perda de informação.',
              medium: 'Reduções médias são ideais quando você busca equilíbrio entre a voz e o fundo.',
              aggressive:
                'Reduções agressivas podem comprometer um pouco o áudio. Compare com a redução média para escolher a melhor opção.',
              sameAsAdvanced: 'É exatamente o mesmo valor do VAD Threshold do modo avançado.',
              maxClamp: 'O valor máximo é 99%; colocando 100%, o valor enviado será 99%.',
            },
          },
          vadThreshold: {
            label: 'VAD Threshold (%)',
            description: 'Probabilidade mínima para considerar um som como voz.',
          },
          vadGracePeriod: {
            label: 'VAD Grace Period (ms)',
            description: 'Tempo adicional de áudio mantido após a voz deixar de ser detectada.',
          },
          retroactiveVad: {
            label: 'Retroactive VAD (ms)',
            description: 'Quantidade de áudio anterior à detecção recuperada para preservar o início das palavras.',
          },
          suffix: {
            ms: 'ms',
          },
        },
      },

      // Close confirmation dialog
      dialog: {
        close: {
          title: 'Processos em andamento',
          description: 'Existem processos em andamento. Deseja mesmo cancelá-los e fechar o aplicativo?',
          stay: 'Continuar no aplicativo',
          exit: 'Sair, cancelando o processo',
        },
      },

      // Welcome
      welcome: {
        title: 'starter kit do Mini Noise Remover!',
        subtitle:
          '{{tagline}}. A janela, a barra de título, o menu, a tematização e uma ponte totalmente tipada entre processos já estão funcionando. Tudo o que vier depois é seu.',
        disposable:
          'Esta tela é a única parte pensada para ser descartada. Delete app/components/welcome e a linha <Welcome /> em app.tsx para ter uma janela vazia.',
        docs: 'Documentação',
        demo: {
          title: 'Veja tudo funcionando',
          intro:
            'A mesma shell que você está vendo, com uma página por primitivo. Cada uma é um recurso funcional, não um trecho de código.',
          howTo: 'Como chegar lá',
          step1:
            'Feche esta janela e pare o servidor de desenvolvimento com Ctrl + C no terminal onde ele está rodando. Trocar de branch embaixo de um build em execução deixa ele pela metade.',
          step2: 'Execute estes três comandos. O branch demo tem dependências extras, daí a instalação.',
          back: 'Não se perde nada ao olhar. Tudo que está neste branch está naquele também, e git switch main traz você de volta do mesmo jeito.',
          demoBranch: 'branch demo',
          copyCommands: 'Copiar comandos',
        },
        pages: {
          streaming: { label: 'Streaming', blurb: 'Respostas ao vivo do modelo, token por token' },
          folderAnalyzer: { label: 'Analisador de pasta', blurb: 'Dialog nativo, depois um escaneamento streamado' },
          systemMonitor: { label: 'Monitor do sistema', blurb: 'CPU ao vivo, consultado a partir do main' },
          sharedState: { label: 'Estado compartilhado', blurb: 'Uma store, espelhada entre janelas' },
          middleware: { label: 'Middleware', blurb: 'Chamadas protegidas, erros tipados' },
          ghostCursors: { label: 'Cursores fantasma', blurb: 'Presença do ponteiro entre janelas' },
        },
        stack: {
          overview: {
            label: 'Visão geral',
            tagline: 'Um ponto de partida, não um framework',
          },
          electron: {
            label: 'Electron',
            tagline: 'Chromium e Node.js em um único runtime',
            body: [
              'O Electron combina um renderizador Chromium com um processo principal Node.js, então a interface é código web comum enquanto as partes que precisam da máquina têm acesso total ao sistema.',
              'A divisão importa: o renderizador aqui é executado em sandbox, e qualquer coisa que toque no sistema de arquivos, no menu nativo ou na janela em si cruza um limite deliberado para alcançar o processo principal.',
            ],
            highlights: [
              {
                title: 'Tecnologias web',
                description: 'Construa a interface com o DOM, CSS e as ferramentas que você conhece',
              },
              {
                title: 'Uma base de código',
                description: 'O mesmo código-fonte é enviado para macOS, Windows e Linux',
              },
              {
                title: 'Acesso real ao sistema',
                description: 'Arquivos, menus, notificações e janelas, a partir do processo principal',
              },
            ],
          },
          react: {
            label: 'React',
            tagline: 'Interfaces compostas de partes pequenas',
            body: [
              'O React descreve a interface como uma função de estado. Você escreve como cada estado deve ficar, e a biblioteca descobre o que mudar na tela.',
              'Componentes mantêm marcação, comportamento e estilo relacionados em um só lugar, o que torna uma tela como esta removível em uma única pasta.',
            ],
            highlights: [
              {
                title: 'Modelo de componentes',
                description: 'Peças encapsuladas que possuem seu estado e se compõem livremente',
              },
              {
                title: 'Declarativo',
                description: 'Descreva o resultado que você quer; o React reconcilia a diferença',
              },
              {
                title: 'Ecossistema amplo',
                description: 'Roteamento, busca de dados e animação estão a um pacote de distância',
              },
            ],
          },
          typescript: {
            label: 'TypeScript',
            tagline: 'Erros aparecem antes de rodar o app',
            body: [
              'Tipos são o que permitem que um app desktop de qualquer tamanho permaneça acessível. Renomear um handler ou mudar um payload vira uma lista de erros do compilador em vez de uma surpresa em tempo de execução.',
              'Compensa mais no limite entre processos, onde um erro de digitação no nome de um canal falharia silenciosamente em tempo de execução sem nada para pegá-lo.',
            ],
            highlights: [
              {
                title: 'Pego no build',
                description: 'O npm run typecheck falha antes de um build quebrado ser enviado',
              },
              {
                title: 'O editor conhece a forma',
                description: 'Conclusão e renomeação funcionam através dos limites entre processos',
              },
              { title: 'Inferência primeiro', description: 'A maioria dos tipos é derivada, não escrita à mão' },
            ],
          },
          vite: {
            label: 'Vite',
            tagline: 'Recargas instantâneas, em ambos os processos',
            body: [
              'O electron-vite estende o Vite para todo o app: main, preload e renderer cada um tem seu próprio build, configurado em um único arquivo.',
              'Em desenvolvimento o renderizador recarrega no lugar, e editar código do processo principal reinicia automaticamente. Em produção tudo é empacotado e tree-shaken.',
            ],
            highlights: [
              {
                title: 'Substituição de módulo a quente',
                description: 'Edições na interface aparecem sem perder o estado atual',
              },
              {
                title: 'Três alvos, uma configuração',
                description: 'Main, preload e renderer construídos a partir de um único arquivo',
              },
              { title: 'Saída otimizada', description: 'Ativos e dependências nativas tratados para empacotamento' },
            ],
          },
          conveyor: {
            label: 'Conveyor',
            tagline: 'IPC tipado e estado ao vivo em cada janela',
            body: [
              'Defina um recurso uma vez no processo principal e o renderer infere todo o cliente a partir desse único tipo. Sem cliente escrito à mão, sem strings de canal, sem chaves de query. Adicionar uma chamada é uma única edição, e um erro de digitação é um erro de compilação em vez de uma surpresa em tempo de execução.',
              'Cinco primitivos cobrem a superfície: queries leem, comandos escrevem, streams empurram pedaços à medida que são produzidos, eventos empurram do main, e stores mantêm o estado ao vivo em cada janela de uma vez. Qualquer coisa que chegue do renderer é validada primeiro, porque um membro que recebe entrada precisa declarar seu esquema.',
            ],
            highlights: [
              {
                title: 'Inferido, não escrito',
                description: 'O renderer importa um tipo de router e recebe o cliente inteiro',
              },
              {
                title: 'Hooks com chave automática',
                description: 'useQuery, useMutation, useStream e useEvent, chaveados pelo caminho da chamada',
              },
              {
                title: 'Estado entre janelas',
                description: 'O main é dono, toda janela espelha ao vivo, e pode persistir',
              },
              {
                title: 'Guardas que estreitam',
                description: 'Middleware em bases reutilizáveis, estreitando o contexto para tudo abaixo',
              },
              {
                title: 'Falhas tipadas',
                description: 'Erros cruzam com um código estável, então você ramifica por código não por strings',
              },
              {
                title: 'Testável sem Electron',
                description: 'createCaller executa procedimentos in-process, middleware incluído',
              },
            ],
          },
          tailwind: {
            label: 'Tailwind',
            tagline: 'Estilização que fica ao lado da marcação',
            body: [
              'Classes utilitárias mantêm um componente legível em um só lugar: você vê a estrutura e seu estilismo juntos, sem rastrear um nome de classe até uma folha de estilos em outro lugar.',
              'A paleta aqui é um conjunto de propriedades CSS customizadas, então temas claro e escuro são a mesma marcação lendo valores de token diferentes.',
            ],
            highlights: [
              {
                title: 'Tokens de design',
                description: 'Cores definidas uma vez e tematizadas através de propriedades customizadas',
              },
              { title: 'Sem CSS morto', description: 'Apenas as classes realmente usadas chegam ao bundle' },
              {
                title: 'Consistente por padrão',
                description: 'Escala de espaçamento e tipografia compartilhada em cada tela',
              },
            ],
          },
          shadcn: {
            label: 'shadcn/ui',
            tagline: 'Componentes que você possui, não que importa',
            body: [
              'Os componentes em app/components/ui são copiados para o projeto em vez de instalados de um pacote. Não há um wrapper para brigar e nenhum lançamento upstream para esperar: se um botão precisa de um anel de foco diferente, você edita o botão.',
              'Eles são construídos sobre primitivos Radix, então tratamento de teclado, gerenciamento de foco e semântica para leitores de tela já estão corretos nas partes fáceis de errar.',
            ],
            highlights: [
              {
                title: 'Seu para editar',
                description: 'O código-fonte vive no repositório, então mudanças são edições comuns',
              },
              { title: 'Acessível por baixo', description: 'O Radix gerencia foco, teclado e semântica ARIA' },
              {
                title: 'Adicione apenas o que precisa',
                description: 'Puxe componentes adicionais um por um com a CLI',
              },
            ],
          },
          builder: {
            label: 'electron-builder',
            tagline: 'Do código-fonte aos instaladores que as pessoas podem rodar',
            body: [
              'Construir o app é só metade de distribuí-lo. O electron-builder transforma a saída empacotada em instaladores reais: um .dmg para macOS, um instalador NSIS para Windows, e AppImage ou .deb para Linux.',
              'A configuração vive em electron-builder.yml e já está preenchida, então o primeiro lançamento é um comando em vez de um projeto de pesquisa.',
            ],
            highlights: [
              { title: 'Três plataformas', description: 'Scripts separados para alvos macOS, Windows e Linux' },
              {
                title: 'Configurado já',
                description: 'O electron-builder.yml envia com padrões razoáveis para ajustar',
              },
              {
                title: 'Builds desempacotados também',
                description: 'O build:unpack produz um diretório executável para verificações rápidas',
              },
            ],
          },
        },
      },
      // Tips
      tips: {
        demoBranch: 'Mude para o branch demo para testar todos os primitivos do conveyor.',
        altKey: 'Pressione {{key}} para mostrar ou ocultar a barra de menus.',
        devTools: 'O menu Exibir tem Alternar Ferramentas do Desenvolvedor e controles de zoom da janela inteira.',
        themeToggle: 'O alternador claro/escuro fica à direita da barra de título, e a escolha é mantida.',
        ipc: 'Adicione seu próprio IPC em conveyor/modules e registre-o em router.ts.',
      },
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
