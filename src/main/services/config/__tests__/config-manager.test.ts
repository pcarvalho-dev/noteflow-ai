import { ConfigManager } from '../config-manager';
import { DEFAULT_CONFIG } from '@shared/constants/defaults';

// Mock electron-store
jest.mock('electron-store');

describe('ConfigManager', () => {
  let configManager: ConfigManager;

  beforeEach(() => {
    configManager = new ConfigManager();
  });

  describe('get', () => {
    it('should return default config for new installation', () => {
      const generalConfig = configManager.get('general');
      expect(generalConfig).toBeDefined();
      expect(generalConfig.theme).toBe(DEFAULT_CONFIG.general.theme);
    });

    it('should return specific config section', () => {
      const llmConfig = configManager.get('llm');
      expect(llmConfig).toBeDefined();
      expect(llmConfig.provider).toBeDefined();
    });
  });

  describe('set', () => {
    it('should set config value', () => {
      configManager.set('general', {
        ...DEFAULT_CONFIG.general,
        theme: 'light',
      });

      const generalConfig = configManager.get('general');
      expect(generalConfig.theme).toBe('light');
    });
  });

  describe('update', () => {
    it('should merge config updates', () => {
      const originalTheme = configManager.get('general').theme;

      configManager.update({
        general: {
          ...configManager.get('general'),
          notesDirectory: '/new/path',
        },
      });

      const generalConfig = configManager.get('general');
      expect(generalConfig.theme).toBe(originalTheme);
      expect(generalConfig.notesDirectory).toBe('/new/path');
    });

    it('should handle nested updates', () => {
      configManager.update({
        llm: {
          ...configManager.get('llm'),
          provider: 'anthropic',
        },
      });

      const llmConfig = configManager.get('llm');
      expect(llmConfig.provider).toBe('anthropic');
    });
  });

  describe('reset', () => {
    it('should reset to default configuration', () => {
      // Modify config
      configManager.set('general', {
        ...DEFAULT_CONFIG.general,
        theme: 'light',
      });

      // Reset
      configManager.reset();

      // Check it's back to default
      const generalConfig = configManager.get('general');
      expect(generalConfig.theme).toBe(DEFAULT_CONFIG.general.theme);
    });
  });
});
