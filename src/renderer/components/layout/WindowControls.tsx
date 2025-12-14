import React, { useState, useEffect } from 'react';
import { t } from '../../utils/i18n';
import './WindowControls.css';

const WindowControls: React.FC = () => {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const checkMaximized = async () => {
      const maximized = await window.api.window.isMaximized();
      setIsMaximized(maximized);
    };
    checkMaximized();

    // Check periodically (Electron doesn't have a built-in event for this)
    const interval = setInterval(checkMaximized, 500);
    return () => clearInterval(interval);
  }, []);

  const handleMinimize = () => {
    window.api.window.minimize();
  };

  const handleMaximize = () => {
    window.api.window.maximize();
    setIsMaximized(!isMaximized);
  };

  const handleClose = () => {
    window.api.window.close();
  };

  return (
    <div className="window-controls">
      <button
        className="window-control window-control-minimize"
        onClick={handleMinimize}
        title={t('window.minimize')}
      >
        <svg width="12" height="12" viewBox="0 0 12 12">
          <rect x="0" y="5" width="12" height="1" fill="currentColor" />
        </svg>
      </button>
      <button
        className="window-control window-control-maximize"
        onClick={handleMaximize}
        title={isMaximized ? t('window.restore') : t('window.maximize')}
      >
        {isMaximized ? (
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path
              d="M3 3h6v6H3V3zm1 1v4h4V4H4z"
              fill="currentColor"
            />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="0" y="0" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        )}
      </button>
      <button
        className="window-control window-control-close"
        onClick={handleClose}
        title={t('window.close')}
      >
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path
            d="M1 1L11 11M11 1L1 11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default WindowControls;
