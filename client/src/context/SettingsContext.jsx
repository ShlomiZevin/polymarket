import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { settingsService } from '../services/settings.service';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const s = await settingsService.get();
      setSettings(s);
      if (s?.siteName) document.title = s.siteName + ' – ' + (s.tagline || 'שוק תחזיות');
      if (s?.primaryColor) document.documentElement.style.setProperty('--accent', s.primaryColor);
    } catch (e) {
      console.error('Failed to load settings', e);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <SettingsContext.Provider value={{ settings, refresh }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
