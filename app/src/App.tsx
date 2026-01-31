import { useState, useEffect, useCallback } from 'react';
import './App.css';
import { Register } from '@/sections/Register';
import { Dashboard } from '@/sections/Dashboard';
import { DemoYouTube } from '@/sections/DemoYouTube';
import { FullscreenYouTube } from '@/sections/FullscreenYouTube';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { AppState } from '@/types';

function App() {
  const [userPassword, setUserPassword] = useLocalStorage<string>('focuslock_password', '');
  const [appState, setAppState] = useState<AppState>('register');

  // Determine initial state based on stored password
  useEffect(() => {
    if (userPassword) {
      setAppState('dashboard');
    }
  }, [userPassword]);

  const handleRegister = useCallback((password: string) => {
    setUserPassword(password);
    setAppState('dashboard');
  }, [setUserPassword]);

  const handleStartDemo = useCallback(() => {
    setAppState('demo-youtube');
  }, []);

  const handleEnterFullscreen = useCallback(async () => {
    try {
      const element = document.documentElement;
      if (element.requestFullscreen) {
        await element.requestFullscreen();
      } else if ((element as any).webkitRequestFullscreen) {
        await (element as any).webkitRequestFullscreen();
      } else if ((element as any).msRequestFullscreen) {
        await (element as any).msRequestFullscreen();
      }
      setAppState('fullscreen-locked');
    } catch (error) {
      console.warn('Fullscreen not supported or blocked:', error);
      // Still enter locked mode even if fullscreen fails
      setAppState('fullscreen-locked');
    }
  }, []);

  const handleExitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen();
      }
    } catch (error) {
      console.warn('Error exiting fullscreen:', error);
    }
    setAppState('demo-youtube');
  }, []);

  // Handle fullscreen change events - re-enter fullscreen if user tries to exit
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFullscreen = 
        !!document.fullscreenElement || 
        !!(document as any).webkitFullscreenElement || 
        !!(document as any).msFullscreenElement;
      
      // If user exits fullscreen (via Escape or other means), re-enter it immediately
      if (!isFullscreen && appState === 'fullscreen-locked') {
        // Try to re-enter fullscreen immediately
        const element = document.documentElement;
        if (element.requestFullscreen) {
          element.requestFullscreen().catch(() => {});
        } else if ((element as any).webkitRequestFullscreen) {
          (element as any).webkitRequestFullscreen();
        } else if ((element as any).msRequestFullscreen) {
          (element as any).msRequestFullscreen();
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, [appState]);

  // Render appropriate component based on app state
  const renderContent = () => {
    switch (appState) {
      case 'register':
        return <Register onRegister={handleRegister} />;
      case 'dashboard':
        return <Dashboard onStartDemo={handleStartDemo} />;
      case 'demo-youtube':
        return <DemoYouTube onEnterFullscreen={handleEnterFullscreen} />;
      case 'fullscreen-locked':
        return <FullscreenYouTube password={userPassword} onExitFullscreen={handleExitFullscreen} />;
      default:
        return <Register onRegister={handleRegister} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {renderContent()}
    </div>
  );
}

export default App;
