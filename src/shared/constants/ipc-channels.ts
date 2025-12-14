// IPC Channel Constants
export const IPC_CHANNELS = {
  // File operations
  FILE_CREATE: 'file:create',
  FILE_READ: 'file:read',
  FILE_UPDATE: 'file:update',
  FILE_DELETE: 'file:delete',
  FILE_MOVE: 'file:move',
  FILE_WATCH_START: 'file:watch-start',
  FILE_WATCH_STOP: 'file:watch-stop',
  FILE_CHANGED: 'file:changed',

  // Folder operations
  FOLDER_CREATE: 'folder:create',
  FOLDER_LIST: 'folder:list',
  FOLDER_DELETE: 'folder:delete',

  // LLM operations
  LLM_TEST_CONNECTION: 'llm:test-connection',
  LLM_GENERATE_COMPLETION: 'llm:generate-completion',
  LLM_STREAM_COMPLETION: 'llm:stream-completion',
  LLM_STREAM_CHUNK: 'llm:stream-chunk',

  // Config operations
  CONFIG_GET: 'config:get',
  CONFIG_SET: 'config:set',
  CONFIG_GET_ALL: 'config:get-all',

  // Note processing
  NOTE_PROCESS: 'note:process',
  NOTE_AUTO_PROCESS_TOGGLE: 'note:auto-process-toggle',
  NOTE_PROCESSING_STATUS: 'note:processing-status',
  NOTE_SUGGESTIONS_READY: 'note:suggestions-ready',
} as const;
