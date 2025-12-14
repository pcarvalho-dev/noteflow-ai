import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setConfig, setLoading } from '../store/slices/configSlice';
import { AppConfig } from '@shared/types/config.types';

export const useConfig = () => {
  const dispatch = useDispatch();
  const { config, isLoading } = useSelector((state: RootState) => state.config);

  /**
   * Load all configuration
   */
  const loadConfig = useCallback(async () => {
    dispatch(setLoading(true));

    try {
      const allConfig = await window.api.config.getAll();
      dispatch(setConfig(allConfig));
    } catch (error) {
      console.error('Failed to load config:', error);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  /**
   * Get specific config key
   */
  const getConfig = useCallback(async <K extends keyof AppConfig>(key: K): Promise<AppConfig[K]> => {
    try {
      return await window.api.config.get(key);
    } catch (error) {
      console.error(`Failed to get config ${key}:`, error);
      throw error;
    }
  }, []);

  /**
   * Set specific config key
   */
  const setConfigValue = useCallback(async <K extends keyof AppConfig>(
    key: K,
    value: AppConfig[K]
  ): Promise<void> => {
    try {
      await window.api.config.set(key, value);
      dispatch(setConfig({ [key]: value }));
    } catch (error) {
      console.error(`Failed to set config ${key}:`, error);
      throw error;
    }
  }, [dispatch]);

  /**
   * Update multiple config values
   */
  const updateConfig = useCallback(async (updates: Partial<AppConfig>): Promise<void> => {
    try {
      await window.api.config.update(updates);
      dispatch(setConfig(updates));
    } catch (error) {
      console.error('Failed to update config:', error);
      throw error;
    }
  }, [dispatch]);

  /**
   * Reset config to defaults
   */
  const resetConfig = useCallback(async (): Promise<void> => {
    try {
      await window.api.config.reset();
      await loadConfig();
    } catch (error) {
      console.error('Failed to reset config:', error);
      throw error;
    }
  }, [loadConfig]);

  /**
   * Check if onboarding is completed
   */
  const isOnboardingCompleted = useCallback(async (): Promise<boolean> => {
    try {
      return await window.api.config.isOnboardingCompleted();
    } catch (error) {
      console.error('Failed to check onboarding status:', error);
      return false;
    }
  }, []);

  /**
   * Complete onboarding
   */
  const completeOnboarding = useCallback(async (): Promise<void> => {
    try {
      await window.api.config.completeOnboarding();
      dispatch(setConfig({ onboardingCompleted: true }));
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      throw error;
    }
  }, [dispatch]);

  // Load config on mount
  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    isLoading,
    loadConfig,
    getConfig,
    setConfig: setConfigValue,
    updateConfig,
    resetConfig,
    isOnboardingCompleted,
    completeOnboarding,
  };
};
