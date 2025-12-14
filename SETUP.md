# Guia de Configuração - NoteFlow AI

## Pré-requisitos

Antes de começar, você precisa ter instalado:

### 1. Node.js (v18 ou superior)

**Ubuntu/Debian:**
```bash
# Usando NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verificar instalação:**
```bash
node --version  # Deve mostrar v18.x ou superior
npm --version   # Deve mostrar 9.x ou superior
```

## Instalação e Execução

### 1. Instalar Dependências

```bash
cd /home/pablo/Projetos/noteflow-ai
npm install
```

Isso vai instalar todas as dependências necessárias (~500MB).

### 2. Executar em Modo Desenvolvimento

```bash
npm run dev
```

Isso irá:
- Compilar o main process (Electron)
- Iniciar o dev server do React (porta 3000)
- Abrir a janela do Electron com hot reload ativado

### 3. Build para Produção

```bash
# Build completo
npm run build

# Executar a versão de produção
npm start
```

### 4. Criar Instaladores

**Linux (.deb):**
```bash
npm run package:linux
```
Resultado: `dist-packages/noteflow-ai_1.0.0_amd64.deb`

**Windows (.exe):**
```bash
npm run package:win
```
Resultado: `dist-packages/NoteFlow AI Setup 1.0.0.exe`

## Estrutura do Projeto

```
noteflow-ai/
├── src/
│   ├── main/              # Electron Main Process (Node.js)
│   │   ├── index.ts       # Entry point
│   │   ├── ipc/           # IPC handlers (comunicação main ↔ renderer)
│   │   └── services/      # Serviços (FileManager, LLM, Config, etc)
│   │
│   ├── renderer/          # React Frontend
│   │   ├── App.tsx        # Componente principal
│   │   ├── components/    # Componentes React
│   │   ├── store/         # Redux Toolkit
│   │   └── styles/        # CSS e temas
│   │
│   ├── preload/           # IPC Bridge seguro
│   │   └── index.ts       # Expõe API para o renderer
│   │
│   └── shared/            # Tipos TypeScript compartilhados
│       ├── types/         # Interfaces e tipos
│       └── constants/     # Constantes (canais IPC, etc)
│
├── config/                # Configurações de build
│   ├── webpack.main.config.js      # Build do main process
│   ├── webpack.renderer.config.js  # Build do renderer
│   └── electron-builder.json       # Config dos instaladores
│
└── resources/             # Recursos (ícones, etc)
```

## Desenvolvimento

### Scripts Disponíveis

- `npm run dev` - Desenvolvimento com hot reload
- `npm run build` - Build de produção
- `npm start` - Executar versão de produção
- `npm run package:linux` - Criar instalador .deb
- `npm run package:win` - Criar instalador .exe
- `npm test` - Executar testes (quando implementados)
- `npm run lint` - Verificar código

### Hot Reload

Durante o desenvolvimento (`npm run dev`):
- Mudanças no **renderer** (React): Hot reload automático
- Mudanças no **main process**: Requer restart do Electron (Ctrl+R)

### Debugging

O DevTools do Chrome está disponível automaticamente em modo desenvolvimento.

## Próximos Passos

Agora que a estrutura base está criada, os próximos passos são:

1. **Fase 2:** Implementar sistema de arquivos
2. **Fase 3:** Integrar CodeMirror 6
3. **Fase 4:** Configuração e settings
4. **Fase 5:** Integração com LLMs
5. **Fase 6:** Onboarding
6. **Fase 7:** Processamento automático de notas

Consulte o plano completo em `/home/pablo/.claude/plans/warm-dancing-quasar.md`

## Troubleshooting

### Erro: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Erro: "Port 3000 already in use"
```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9
```

### Erro de permissão no Linux
```bash
sudo chown -R $USER:$USER node_modules
```
