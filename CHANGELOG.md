# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2025-01-15

### ✨ Adicionado

#### Editor e Interface
- Editor de Markdown baseado em CodeMirror 6 com syntax highlighting
- Barra de ferramentas com formatação (Bold, Italic, Headers, Listas, Links, Código)
- Auto-save com debounce de 2 segundos
- Painel de metadados para edição de frontmatter YAML
- Suporte a temas Dark e Light
- Layout responsivo com 4 painéis (Sidebar, Editor, Metadata, AI Panel)

#### Sistema de Arquivos
- Explorador de arquivos em árvore hierárquica
- FileWatcher com chokidar para detectar mudanças externas
- Menu de contexto para operações de arquivo (criar, deletar, renomear, mover)
- Suporte para arquivos Markdown com frontmatter YAML
- Parser de Markdown com gray-matter

#### Inteligência Artificial
- Integração com OpenAI (GPT-4, GPT-3.5 Turbo)
- Integração com Anthropic (Claude 3.5 Sonnet, Claude 3 Opus)
- Integração com OpenRouter (múltiplos modelos)
- AutoOrganizer para processamento automático de notas
- Sugestões de organização em pastas
- Categorização automática
- Extração de tarefas com prioridades
- Sugestões de links entre notas relacionadas
- Fila de processamento com 1 nota por vez
- AIPanel para exibir e gerenciar sugestões
- Botão "🤖 AI" na barra de ferramentas

#### Onboarding
- Wizard de 4 etapas para configuração inicial
- Seleção de diretório de notas
- Descrição de preferências de organização em linguagem natural
- Configuração de LLM com teste de conexão
- Geração automática de prompt de organização via IA
- Preview e edição do prompt gerado

#### Configuração
- ConfigManager com electron-store
- Criptografia AES-256-CBC para API keys
- Settings Modal com 4 abas (General, LLM, Prompts, Backup)
- Configuração de tema (Dark/Light)
- Configuração de diretório de notas
- Seleção de provedor LLM e API key
- Edição de prompts personalizados (4 tipos)
- Teste de conexão com LLM

#### Busca e Filtros
- Busca full-text em títulos, tags e conteúdo
- Classificação por relevância (score)
- Opções de case-sensitive e whole-word
- SearchBar com debounce de 300ms
- FilterPanel com filtros por tags, categoria e data
- Filtros aplicados em tempo real na árvore de arquivos
- Exibição de contexto nos resultados de busca

#### Backup e Export
- Export de notas para arquivo ZIP
- Import de notas de arquivo ZIP
- Criação de backups automáticos com timestamp
- Listagem de backups disponíveis
- Interface BackupSettings no modal de configurações

#### Segurança
- Context isolation habilitado
- Node integration desabilitado
- IPC bridge seguro via contextBridge
- Criptografia de API keys com chave específica da máquina
- Validação de paths para evitar directory traversal

#### Testes e Qualidade
- Configuração completa do Jest com ts-jest
- Setup de testes com mocks do Electron
- Testes unitários para SearchService
- Testes unitários para ConfigManager
- Cobertura de testes configurada (threshold 50%)
- ErrorBoundary para captura de erros React
- UI de erro amigável com detalhes e ações

#### Performance e Otimizações
- React.memo em componentes de alto re-render (FileNode, SuggestionCard)
- useCallback e useMemo para otimizar hooks
- Code splitting no webpack (React, CodeMirror, vendors)
- Minificação com Terser para bundles de produção
- Content hashing para cache busting
- Remoção de console.log em produção
- Source maps para debugging
- Bundle analysis e performance targets

#### Animações e UX
- Biblioteca de animações CSS (fadeIn, slideIn, scaleIn, etc.)
- Loading spinner com 3 tamanhos (small, normal, large)
- Skeleton loading com shimmer effect
- Transições suaves (colors, transform, opacity)
- Hover effects (lift, scale)
- Delayed animations para efeitos staggered
- Loading state na inicialização do app

#### Ambiente de Desenvolvimento
- .gitignore completo para Electron + React + TypeScript
- Configuração de modo desenvolvimento vs produção
- Transpile rápido em dev (transpileOnly)
- Hot reload para desenvolvimento
- Source maps otimizados por ambiente

### 🏗️ Arquitetura

- **Main Process**: Electron com TypeScript
  - FileManager, FileWatcher, ConfigManager
  - LLMFactory com suporte a 3 provedores
  - AutoOrganizer, ProcessingQueue
  - SearchService, ExportService
  - 7 IPC handlers (file, config, llm, dialog, note, search, export)

- **Renderer Process**: React + TypeScript + Redux Toolkit
  - 40+ componentes organizados por função
  - 3 custom hooks (useFiles, useEditor, useConfig)
  - Redux store com 4 slices (file, editor, config, ui)
  - Integração com CodeMirror 6

- **Build System**:
  - Webpack 5 para main e renderer
  - TypeScript compilation
  - CSS modules e style-loader
  - electron-builder para packaging
  - Suporte para .deb, AppImage, NSIS installer e portable .exe

### 📦 Dependências Principais

- electron 28.1.4
- react 18.2.0
- @reduxjs/toolkit 2.0.1
- @codemirror/* (editor e extensões)
- openai 4.26.0
- @anthropic-ai/sdk 0.14.0
- chokidar 3.5.3
- electron-store 8.1.0
- archiver 6.0.1
- extract-zip 2.0.1

### 📝 Documentação

- README.md completo com instruções de uso
- BUILD.md com guia detalhado de build
- PERFORMANCE.md com guia de otimizações
- resources/icons/README.md com instruções para ícones
- Comentários em código para funções principais
- Type definitions completas em TypeScript
- Documentação de testes e qualidade
- Best practices para performance

### 🔧 Scripts NPM

- `npm run dev` - Desenvolvimento com hot reload
- `npm run build` - Build de produção
- `npm run package:linux` - Cria .deb e AppImage
- `npm run package:win` - Cria instalador Windows
- `npm test` - Executa testes com Jest
- `npm run test:coverage` - Testes com cobertura
- `npm run lint` - Lint do código

### 🎯 Targets de Build

**Linux:**
- .deb (Debian/Ubuntu)
- AppImage (portável)

**Windows:**
- NSIS installer (.exe)
- Portable executable (.exe)

## [Unreleased]

### Planejado para v1.1
- Auto-save em cloud storage (Google Drive, Dropbox)
- Edição colaborativa em tempo real
- App mobile complementar (iOS e Android)
- Sistema de plugins extensível
- Editor de temas personalizados
- Modo Vim para editor

### Planejado para v1.2
- Criptografia end-to-end de notas
- Histórico de versões com diff
- Sistema de templates
- Visualização Kanban board
- Visualização em grafo de links entre notas
- Integração com Obsidian Publish

## Notas de Desenvolvimento

### Escolhas de Design

1. **Markdown Local**: Escolhido por privacidade, portabilidade e compatibilidade com Obsidian
2. **Electron**: Necessário para acesso ao sistema de arquivos e integração desktop
3. **Redux Toolkit**: Gerenciamento de estado previsível e DevTools
4. **CodeMirror 6**: Editor moderno e extensível com performance superior
5. **electron-store**: Persistência simples com suporte a encryption
6. **Factory Pattern**: Para LLM providers, permitindo fácil adição de novos providers

### Limitações Conhecidas

1. Busca não indexada (pode ser lenta com muitos arquivos)
2. Sem sincronização em nuvem nativa
3. Processamento de notas uma por vez (para evitar rate limits)
4. Export/Import não preserva estrutura de pastas vazia

### Próximos Passos

1. ✅ Implementar testes unitários (concluído)
2. Implementar testes E2E com Playwright
3. Adicionar telemetria e analytics (opcional)
4. Criar página de landing e website
5. Configurar CI/CD com GitHub Actions
6. Publicar na Snap Store e Microsoft Store

---

[1.0.0]: https://github.com/pablo/noteflow-ai/releases/tag/v1.0.0
