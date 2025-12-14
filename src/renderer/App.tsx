import React, { useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Editor from './components/layout/Editor';
import MetadataPanel from './components/layout/MetadataPanel';
import AIPanel from './components/ai/AIPanel';
import OnboardingWizard from './components/onboarding/OnboardingWizard';
import WindowControls from './components/layout/WindowControls';
import PanelContainer from './components/layout/PanelContainer';
import { setLanguage, getLanguage, t } from './utils/i18n';
import type { Language } from './utils/i18n';
import './styles/PanelLayout.css';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if onboarding is completed
    window.api.config.isOnboardingCompleted().then((completed) => {
      setIsOnboardingCompleted(completed);
    }).catch(() => {
      // If check fails, assume onboarding not completed
      setIsOnboardingCompleted(false);
    });

    // Load theme and language from config
    window.api.config.get('general').then((general) => {
      setTheme(general.theme);
      if (general.language) {
        setLanguage(general.language as Language);
      }
    }).catch(() => {
      // Default to dark theme if config not found
      setTheme('dark');
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Show loading state while checking onboarding status
  if (isOnboardingCompleted === null) {
    return (
      <div className="app" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '16px'
      }}>
        <div className="loading-spinner large"></div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          {t('app.loading')}
        </p>
      </div>
    );
  }

  // Show onboarding if not completed
  if (!isOnboardingCompleted) {
    return <OnboardingWizard />;
  }

  // Show main app
  return (
    <div className="app">
      <WindowControls />
      <div className="app-layout">
        <PanelContainer side="left">
          <Sidebar />
        </PanelContainer>
        <div className="app-main-content">
          <Editor />
        </div>
        <PanelContainer side="right">
          <div className="right-panel-content">
            <MetadataPanel />
            <AIPanel />
          </div>
        </PanelContainer>
      </div>
    </div>
  );
};

export default App;
