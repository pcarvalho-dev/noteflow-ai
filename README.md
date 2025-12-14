# NoteFlow AI

> Aplicativo inteligente de anotações com organização automática via IA

NoteFlow AI é um aplicativo desktop poderoso que combina a simplicidade do Markdown com a inteligência da IA para organizar, categorizar e melhorar suas anotações automaticamente.

## ✨ Recursos

### 📝 Editor Rico de Markdown
- Integração com **CodeMirror 6** e syntax highlighting
- Suporte a preview ao vivo
- Auto-save com debounce de 2 segundos
- Barra de ferramentas completa de formatação
- Atalhos de teclado para ações comuns

### 🤖 Organização Automática via IA
- **Categorização automática** baseada no conteúdo
- **Sugestões inteligentes de tags**
- **Extração de tarefas** do conteúdo das notas
- **Sugestões de links** entre notas relacionadas
- **Organização inteligente em pastas**
- Suporte para múltiplos provedores de LLM:
  - OpenAI (GPT-4, GPT-3.5)
  - Anthropic (Claude)
  - OpenRouter (Múltiplos modelos)

### 🗂️ Gerenciamento de Arquivos
- **Explorador em árvore** com visualização hierárquica
- **Monitoramento em tempo real** de mudanças externas
- **Menus de contexto** para ações rápidas
- Arquivos Markdown locais (compatível com Obsidian)

### 🔍 Busca e Filtros Avançados
- **Busca full-text** em todas as notas
- **Filtros por tags**, categoria e intervalo de datas
- **Classificação inteligente** por relevância
- **Exibição de contexto** nos resultados
- Opções de case-sensitive e palavra completa

### 💾 Backup e Export
- **Export para ZIP** para compartilhamento ou arquivamento
- **Import de ZIP** para restaurar notas
- **Backups automáticos** com timestamps
- Interface de **gerenciamento de backups**

### ⚙️ Personalização
- **Wizard de onboarding** para configuração personalizada
- **Prompts personalizados** de organização via IA
- **Suporte a temas** (Dark/Light)
- **Auto-processamento configurável**
- **Criptografia de API keys** para segurança

## 📦 Instalação

### Pré-requisitos
- **Node.js** v18 ou superior
- **npm** v9 ou superior

### Do Código Fonte

1. **Clone o repositório**
   ```bash
   git clone <repository-url>
   cd noteflow-ai
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Execute em modo desenvolvimento**
   ```bash
   npm run dev
   ```

### Pacotes Pré-compilados

#### Linux
```bash
# Debian/Ubuntu (.deb)
sudo dpkg -i NoteFlowAI_1.0.0_amd64.deb

# AppImage (portável)
chmod +x NoteFlow-AI-1.0.0.AppImage
./NoteFlow-AI-1.0.0.AppImage
```

#### Windows
- Execute `NoteFlow AI Setup 1.0.0.exe` para instalação
- Ou use `NoteFlowAI-1.0.0-portable.exe` para versão portável

## 🚀 Primeiros Passos

### Primeiro Lançamento - Onboarding

1. **Tela de Boas-vindas**
   - Selecione seu diretório de notas
   - Escolha onde os arquivos Markdown serão armazenados

2. **Preferências de Organização**
   - Descreva como você quer suas notas organizadas
   - A IA irá gerar um prompt de organização personalizado

3. **Configuração de LLM**
   - Escolha seu provedor de IA preferido
   - Digite sua API key
   - Teste a conexão

4. **Revisar e Confirmar**
   - Revise o prompt de organização gerado
   - Faça ajustes se necessário
   - Complete a configuração

### Usando o NoteFlow AI

#### Criando Notas
1. Clique com botão direito no explorador de arquivos
2. Selecione "New File"
3. Comece a escrever em Markdown

#### Processamento com IA
1. Escreva sua nota
2. Clique no botão "🤖 AI" na barra de ferramentas
3. Revise as sugestões da IA no painel direito
4. Aceite ou descarte as sugestões

#### Busca
1. Use a barra de busca na sidebar
2. Digite sua consulta
3. Clique nos resultados para abrir notas

#### Filtros
1. Expanda o painel de Filtros
2. Adicione tags, categoria ou intervalo de datas
3. A árvore de arquivos atualiza automaticamente

## ⚙️ Configuração

### API Keys

Configure seu provedor de LLM em **Settings → LLM**:

- **OpenAI**: Obtenha a chave em [platform.openai.com](https://platform.openai.com)
- **Anthropic**: Obtenha a chave em [console.anthropic.com](https://console.anthropic.com)
- **OpenRouter**: Obtenha a chave em [openrouter.ai](https://openrouter.ai)

As API keys são criptografadas e armazenadas com segurança usando AES-256-CBC.

### Prompts Personalizados

Modifique o comportamento da organização em **Settings → Prompts**:
- Prompt de organização
- Prompt de categorização
- Prompt de extração de tarefas
- Prompt de sugestão de links

### Backups

Crie backups em **Settings → Backup**:
- Export notas como ZIP
- Import de exports anteriores
- Crie backups com timestamp
- Backups armazenados em `<diretório-notas>_backups`

## 🏗️ Arquitetura

### Stack Tecnológico
- **Framework**: Electron 28
- **Frontend**: React 18 + TypeScript
- **Gerenciamento de Estado**: Redux Toolkit
- **Editor**: CodeMirror 6
- **Build**: Webpack 5
- **Package**: electron-builder

### Estrutura do Projeto
```
noteflow-ai/
├── src/
│   ├── main/           # Electron main process
│   │   ├── services/   # Lógica de negócio
│   │   └── ipc/        # Handlers IPC
│   ├── renderer/       # React frontend
│   │   ├── components/ # Componentes UI
│   │   ├── hooks/      # Custom hooks
│   │   └── store/      # Redux store
│   ├── preload/        # IPC bridge
│   └── shared/         # Tipos compartilhados
├── config/             # Configuração de build
└── resources/          # Ícones e assets
```

## 💻 Desenvolvimento

### Scripts Disponíveis

```bash
npm run dev              # Modo desenvolvimento com hot reload
npm run dev:main         # Watch apenas main process
npm run dev:renderer     # Dev server apenas para renderer
npm run build            # Build de produção
npm run package          # Empacota para todas as plataformas
npm run package:linux    # Build .deb e AppImage
npm run package:win      # Build instalador Windows
npm test                 # Executar testes
npm run lint             # Lint do código
```

### Build do Código Fonte

Veja [BUILD.md](BUILD.md) para instruções detalhadas de build.

## 🔒 Segurança

### Recursos de Segurança
- API keys criptografadas com AES-256-CBC
- Context isolation habilitado
- Node integration desabilitado
- Processo renderer em sandbox
- Sem uso de eval() ou funções perigosas

## 🗺️ Roadmap

### v1.1 (Planejado)
- [ ] Auto-save em cloud storage
- [ ] Edição colaborativa
- [ ] App mobile complementar
- [ ] Sistema de plugins
- [ ] Temas personalizados
- [ ] Modo Vim

### v1.2 (Futuro)
- [ ] Criptografia end-to-end
- [ ] Histórico de versões
- [ ] Templates
- [ ] Visualização Kanban board
- [ ] Visualização em grafo de links

## 📄 Licença

MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes

## 🙏 Agradecimentos

- **Electron** - Framework para aplicações desktop
- **React** - Biblioteca UI
- **CodeMirror** - Componente de editor de código
- **OpenAI** - Modelos GPT
- **Anthropic** - Modelos Claude
- **Comunidade open source** - Pelas ferramentas e bibliotecas incríveis

## 📧 Suporte

- **Documentação**: Veja a pasta `/docs`
- **Issues**: GitHub Issues
- **Discussões**: GitHub Discussions

## 👨‍💻 Autor

- **Pablo** - Trabalho inicial e mantenedor

---

Feito com ❤️ e IA
