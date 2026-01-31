import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Shield, Lock, Unlock, AlertTriangle, CheckCircle, X } from 'lucide-react';
import type { ExitStage } from '@/types';

interface FullscreenLockedProps {
  password: string;
  onExitFullscreen: () => void;
}

export function FullscreenLocked({ password, onExitFullscreen }: FullscreenLockedProps) {
  const [exitStage, setExitStage] = useState<ExitStage>('idle');
  const [inputPassword, setInputPassword] = useState('');
  const [error, setError] = useState('');
  const [floatingPosition, setFloatingPosition] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const floatingRef = useRef<HTMLDivElement>(null);

  // Handle floating window drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (floatingRef.current) {
      const rect = floatingRef.current.getBoundingClientRect();
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newX = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - dragOffset.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 80, e.clientY - dragOffset.current.y));
      setFloatingPosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Handle floating window click
  const handleFloatingClick = () => {
    if (exitStage === 'idle') {
      setExitStage('first-click-password');
      setInputPassword('');
      setError('');
    }
  };

  // Handle first password verification
  const handleFirstPasswordSubmit = () => {
    if (inputPassword === password) {
      setExitStage('confirm-exit');
      setInputPassword('');
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

  // Handle confirmation response
  const handleConfirmExit = (confirmed: boolean) => {
    if (confirmed) {
      setExitStage('final-password');
      setInputPassword('');
      setError('');
    } else {
      setExitStage('idle');
      setInputPassword('');
      setError('');
    }
  };

  // Handle final password verification
  const handleFinalPasswordSubmit = () => {
    if (inputPassword === password) {
      onExitFullscreen();
    } else {
      setError('Incorrect password');
    }
  };

  const closeDialog = () => {
    setExitStage('idle');
    setInputPassword('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-slate-950 z-50">
      {/* Fullscreen Content - Simulated Learning Video */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-32 h-32 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Shield className="w-16 h-16 text-emerald-400" />
          </div>
          <h2 className="text-white text-3xl font-bold mb-4">
            Focus Mode Active
          </h2>
          <p className="text-slate-400 text-lg max-w-md mx-auto">
            You're now in distraction-free learning mode. The floating window in the corner 
            can help you exit when needed.
          </p>
          <div className="mt-8 flex items-center justify-center gap-2 text-emerald-400">
            <Lock className="w-5 h-5" />
            <span>Fullscreen Locked</span>
          </div>
        </div>
      </div>

      {/* Floating Window */}
      <div
        ref={floatingRef}
        onMouseDown={handleMouseDown}
        onClick={handleFloatingClick}
        className="fixed w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center cursor-pointer shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-200 hover:scale-110 z-50"
        style={{
          left: floatingPosition.x,
          top: floatingPosition.y,
        }}
      >
        {exitStage === 'idle' ? (
          <Lock className="w-8 h-8 text-white" />
        ) : (
          <Unlock className="w-8 h-8 text-white animate-pulse" />
        )}
      </div>

      {/* First Password Dialog */}
      <Dialog open={exitStage === 'first-click-password'} onOpenChange={closeDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-400" />
              Enter Password
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Enter your password to begin the exit process.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              type="password"
              value={inputPassword}
              onChange={(e) => {
                setInputPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter your password"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
              onKeyDown={(e) => e.key === 'Enter' && handleFirstPasswordSubmit()}
              autoFocus
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <Button
                onClick={handleFirstPasswordSubmit}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                Continue
              </Button>
              <Button
                onClick={closeDialog}
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={exitStage === 'confirm-exit'} onOpenChange={() => handleConfirmExit(false)}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-yellow-400">
              <AlertTriangle className="w-6 h-6" />
              Is it really important to exit?
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              You're about to leave your focused learning session. Think about why you want to exit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-slate-300 text-sm">
                Remember: Building focus takes time. Every distraction breaks your momentum.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleConfirmExit(true)}
                variant="outline"
                className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                <X className="w-4 h-4 mr-2" />
                Yes, Exit
              </Button>
              <Button
                onClick={() => handleConfirmExit(false)}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                No, Stay Focused
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Final Password Dialog */}
      <Dialog open={exitStage === 'final-password'} onOpenChange={closeDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-400">
              <Unlock className="w-5 h-5" />
              Final Verification
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Enter your password one more time to exit fullscreen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              type="password"
              value={inputPassword}
              onChange={(e) => {
                setInputPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter your password again"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
              onKeyDown={(e) => e.key === 'Enter' && handleFinalPasswordSubmit()}
              autoFocus
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <Button
                onClick={handleFinalPasswordSubmit}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                Exit Fullscreen
              </Button>
              <Button
                onClick={closeDialog}
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
