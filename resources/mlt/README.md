# MLT binários (portable)

Esta pasta deve conter os binários do MLT compilados para Windows, para que o app funcione sem exigir instalação no sistema do usuário (modo portable, igual ao Kdenlive).

Estrutura esperada:

```
resources/mlt/
├── bin/
│   ├── melt.exe          # binário principal do melt
│   └── *.dll             # dependências do MLT (libmlt-*.dll, etc.)
├── lib/
│   └── ladspa/
│       └── librnnoise.so # plugin LADSPA rnnoise (ID 9354877)
└── share/
    └── mlt/
        └── profiles/     # profiles do MLT (opcional)
```

Como obter:

- Baixe um build portável do MLT para Windows ou compile via MSYS2 (veja `packaging/kdenlive-msys2.sh` no repositório do Kdenlive)
- Copie `melt.exe` e as DLLs para `resources/mlt/bin/`
- Copie o plugin `librnnoise` (ladspa) para `resources/mlt/lib/ladspa/`

Se não encontrar os binários prontos, instale o MLT no sistema (winget/chocolatey) e o app usará o `melt` do PATH como fallback.
