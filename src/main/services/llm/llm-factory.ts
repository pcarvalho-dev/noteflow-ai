import { ILLMService } from './llm-service';
import { OpenAIService } from './openai-service';
import { AnthropicService } from './anthropic-service';
import { OpenRouterService } from './openrouter-service';
import { ConfigManager } from '../config/config-manager';
import { LLMProvider } from '@shared/types/llm.types';

export class LLMFactory {
  private configManager: ConfigManager;
  private cachedService: ILLMService | null = null;
  private cachedProvider: LLMProvider | null = null;

  constructor(configManager: ConfigManager) {
    this.configManager = configManager;
  }

  /**
   * Create an LLM service instance based on current configuration
   */
  async createService(): Promise<ILLMService> {
    const llmConfig = this.configManager.get('llm');

    // Return cached service if provider hasn't changed
    if (this.cachedService && this.cachedProvider === llmConfig.provider) {
      return this.cachedService;
    }

    const provider = llmConfig.provider;
    let service: ILLMService;

    switch (provider) {
      case 'openai': {
        const { apiKey, model } = llmConfig.openai;
        if (!apiKey) {
          throw new Error('OpenAI API key not configured');
        }
        service = new OpenAIService(apiKey, model);
        break;
      }

      case 'anthropic': {
        const { apiKey, model } = llmConfig.anthropic;
        if (!apiKey) {
          throw new Error('Anthropic API key not configured');
        }
        service = new AnthropicService(apiKey, model);
        break;
      }

      case 'openrouter': {
        const { apiKey, model } = llmConfig.openrouter;
        if (!apiKey) {
          throw new Error('OpenRouter API key not configured');
        }
        service = new OpenRouterService(apiKey, model);
        break;
      }

      default:
        throw new Error(`Unknown LLM provider: ${provider}`);
    }

    // Cache the service
    this.cachedService = service;
    this.cachedProvider = provider;

    return service;
  }

  /**
   * Create a service for a specific provider (bypasses config)
   */
  createServiceForProvider(
    provider: LLMProvider,
    apiKey: string,
    model: string
  ): ILLMService {
    switch (provider) {
      case 'openai':
        return new OpenAIService(apiKey, model);

      case 'anthropic':
        return new AnthropicService(apiKey, model);

      case 'openrouter':
        return new OpenRouterService(apiKey, model);

      default:
        throw new Error(`Unknown LLM provider: ${provider}`);
    }
  }

  /**
   * Clear the cached service (force recreation on next call)
   */
  clearCache(): void {
    this.cachedService = null;
    this.cachedProvider = null;
  }

  /**
   * Get the current provider from config
   */
  getCurrentProvider(): LLMProvider {
    return this.configManager.get('llm').provider;
  }
}
