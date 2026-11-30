import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logAction } from '../lib/logger';

export const ForensicTracker = () => {
  const location = useLocation();

  useEffect(() => {
    logAction(`navigated to ${location.pathname}`);
  }, [location]);

  return null;
};
