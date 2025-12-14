export type Language = 'en' | 'pt-BR';

export interface Translations {
  [key: string]: string | Translations;
}

const translations: Record<Language, Translations> = {
  'en': {
    app: {
      name: 'NoteFlow AI',
      loading: 'Loading NoteFlow AI...',
    },
    sidebar: {
      createNote: 'Create New Note',
      settings: 'Settings',
    },
    metadata: {
      title: 'Metadata',
      noFile: 'Select a file to view its metadata',
      titleLabel: 'Title',
      categoryLabel: 'Category',
      tagsLabel: 'Tags',
      createdLabel: 'Created',
      modifiedLabel: 'Modified',
      pathLabel: 'Path',
      noTitle: 'No title',
      noCategory: 'No category',
      addTag: '+ Add Tag',
      removeTag: 'Remove tag',
    },
    ai: {
      title: 'AI Suggestions',
      noFile: 'Open a note to see AI suggestions',
      analyze: '🤖 Analyze Note',
      hint: 'Get AI-powered suggestions for organization, categorization, and more',
      processing: 'Analyzing note with AI...',
      error: 'Error',
      retry: 'Retry',
      noSuggestions: '✅ No suggestions needed - note looks good!',
      reanalyze: 'Re-analyze',
      queue: 'in queue',
      reviewSuggestions: 'Review and apply suggestions:',
      moveToFolder: 'Move to Folder',
      addCategory: 'Add Category',
      addTags: 'Add Tags',
      extractedTasks: 'Extracted Tasks',
      relatedNotes: 'Related Notes',
    },
    editor: {
      noFile: 'No file selected',
      welcome: 'Welcome to NoteFlow AI',
      selectFile: 'Select or create a file to start editing',
      shortcuts: 'Keyboard Shortcuts',
      save: 'Save',
      saving: 'Saving...',
      saved: '✓ Saved',
      saveShortcut: '(Ctrl+S)',
    },
    window: {
      minimize: 'Minimize',
      maximize: 'Maximize',
      restore: 'Restore',
      close: 'Close',
    },
  },
  'pt-BR': {
    app: {
      name: 'NoteFlow AI',
      loading: 'Carregando NoteFlow AI...',
    },
    sidebar: {
      createNote: 'Criar Nova Nota',
      settings: 'Configurações',
    },
    metadata: {
      title: 'Metadados',
      noFile: 'Selecione um arquivo para ver seus metadados',
      titleLabel: 'Título',
      categoryLabel: 'Categoria',
      tagsLabel: 'Tags',
      createdLabel: 'Criado',
      modifiedLabel: 'Modificado',
      pathLabel: 'Caminho',
      noTitle: 'Sem título',
      noCategory: 'Sem categoria',
      addTag: '+ Adicionar Tag',
      removeTag: 'Remover tag',
    },
    ai: {
      title: 'Sugestões de IA',
      noFile: 'Abra uma nota para ver sugestões de IA',
      analyze: '🤖 Analisar Nota',
      hint: 'Obtenha sugestões alimentadas por IA para organização, categorização e mais',
      processing: 'Analisando nota com IA...',
      error: 'Erro',
      retry: 'Tentar Novamente',
      noSuggestions: '✅ Nenhuma sugestão necessária - a nota está boa!',
      reanalyze: 'Re-analisar',
      queue: 'na fila',
      reviewSuggestions: 'Revisar e aplicar sugestões:',
      moveToFolder: 'Mover para Pasta',
      addCategory: 'Adicionar Categoria',
      addTags: 'Adicionar Tags',
      extractedTasks: 'Tarefas Extraídas',
      relatedNotes: 'Notas Relacionadas',
    },
    editor: {
      noFile: 'Nenhum arquivo selecionado',
      welcome: 'Bem-vindo ao NoteFlow AI',
      selectFile: 'Selecione ou crie um arquivo para começar a editar',
      shortcuts: 'Atalhos de Teclado',
      save: 'Salvar',
      saving: 'Salvando...',
      saved: '✓ Salvo',
      saveShortcut: '(Ctrl+S)',
    },
    window: {
      minimize: 'Minimizar',
      maximize: 'Maximizar',
      restore: 'Restaurar',
      close: 'Fechar',
    },
  },
};

let currentLanguage: Language = 'en';

export const setLanguage = (lang: Language) => {
  currentLanguage = lang;
};

export const getLanguage = (): Language => {
  return currentLanguage;
};

export const t = (key: string): string => {
  const keys = key.split('.');
  let value: any = translations[currentLanguage];

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      // Fallback to English if translation not found
      value = translations['en'];
      for (const fallbackKey of keys) {
        if (value && typeof value === 'object' && fallbackKey in value) {
          value = value[fallbackKey];
        } else {
          return key; // Return key if translation not found
        }
      }
      break;
    }
  }

  return typeof value === 'string' ? value : key;
};
