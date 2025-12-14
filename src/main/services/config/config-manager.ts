import Store from 'electron-store';
import { AppConfig } from '@shared/types/config.types';
import { DEFAULT_CONFIG } from '@shared/constants/defaults';
import { encrypt, decrypt } from '../../utils/security';

export class ConfigManager {
  private store: Store<AppConfig>;
  private encryptedFields = [
    'llm.openai.apiKey',
    'llm.anthropic.apiKey',
    'llm.openrouter.apiKey',
  ];

  constructor() {
    this.store = new Store<AppConfig>({
      name: 'config',
      defaults: DEFAULT_CONFIG,
    });

    // Ensure defaults are set on first run
    this.initializeDefaults();
  }

  /**
   * Initialize default values if not set
   */
  private initializeDefaults(): void {
    const currentConfig = this.store.store;
    const mergedConfig = this.deepMerge(DEFAULT_CONFIG, currentConfig);
    this.store.store = mergedConfig;
  }

  /**
   * Deep merge two objects
   */
  private deepMerge(target: any, source: any): any {
    const result = { ...target };

    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }

    return result;
  }

  /**
   * Get nested property by path
   */
  private getByPath(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Set nested property by path
   */
  private setByPath(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((current, key) => {
      if (!current[key]) current[key] = {};
      return current[key];
    }, obj);
    target[lastKey] = value;
  }

  /**
   * Check if a field should be encrypted
   */
  private isEncryptedField(key: string): boolean {
    return this.encryptedFields.includes(key);
  }

  /**
   * Get configuration value
   */
  get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    const value = this.store.get(key);

    // Decrypt sensitive fields if they are encrypted
    if (typeof value === 'object' && value !== null) {
      const decrypted = { ...value };

      this.encryptedFields.forEach((field) => {
        if (field.startsWith(`${key}.`)) {
          const subKey = field.substring(key.length + 1);
          const encryptedValue = this.getByPath(decrypted, subKey);

          if (encryptedValue) {
            try {
              const decryptedValue = decrypt(encryptedValue);
              this.setByPath(decrypted, subKey, decryptedValue);
            } catch (error) {
              console.error(`Failed to decrypt ${field}:`, error);
              this.setByPath(decrypted, subKey, '');
            }
          }
        }
      });

      return decrypted as AppConfig[K];
    }

    return value;
  }

  /**
   * Set configuration value
   */
  set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void {
    // Encrypt sensitive fields before saving
    if (typeof value === 'object' && value !== null) {
      const toSave = { ...value };

      this.encryptedFields.forEach((field) => {
        if (field.startsWith(`${key}.`)) {
          const subKey = field.substring(key.length + 1);
          const plainValue = this.getByPath(toSave, subKey);

          if (plainValue) {
            try {
              const encryptedValue = encrypt(plainValue);
              this.setByPath(toSave, subKey, encryptedValue);
            } catch (error) {
              console.error(`Failed to encrypt ${field}:`, error);
            }
          }
        }
      });

      this.store.set(key, toSave as any);
    } else {
      this.store.set(key, value);
    }
  }

  /**
   * Get all configuration
   */
  getAll(): AppConfig {
    const config = this.store.store;
    const decrypted = { ...config };

    // Decrypt all sensitive fields
    this.encryptedFields.forEach((field) => {
      const encryptedValue = this.getByPath(decrypted, field);
      if (encryptedValue) {
        try {
          const decryptedValue = decrypt(encryptedValue);
          this.setByPath(decrypted, field, decryptedValue);
        } catch (error) {
          console.error(`Failed to decrypt ${field}:`, error);
          this.setByPath(decrypted, field, '');
        }
      }
    });

    return decrypted;
  }

  /**
   * Update multiple configuration values
   */
  update(updates: Partial<AppConfig>): void {
    const current = this.getAll();
    const merged = this.deepMerge(current, updates);

    // Set each top-level key
    Object.keys(merged).forEach((key) => {
      this.set(key as keyof AppConfig, merged[key]);
    });
  }

  /**
   * Reset to defaults
   */
  reset(): void {
    this.store.clear();
    this.initializeDefaults();
  }

  /**
   * Check if onboarding is completed
   */
  isOnboardingCompleted(): boolean {
    return this.store.get('onboardingCompleted', false);
  }

  /**
   * Mark onboarding as completed
   */
  completeOnboarding(): void {
    this.store.set('onboardingCompleted', true);
  }
}
