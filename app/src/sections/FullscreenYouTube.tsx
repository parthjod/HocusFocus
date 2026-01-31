import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Play, Pause, Volume2, VolumeX, SkipForward, SkipBack, Lock, Unlock, AlertTriangle, CheckCircle, X, Minimize, Keyboard } from 'lucide-react';

interface FullscreenYouTubeProps {
  password: string;
  onExitFullscreen: () => void;
}

export function FullscreenYouTube({ password, onExitFullscreen }: FullscreenYouTubeProps) {
  // Video player state
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Lock/exit state
  const [exitStage, setExitStage] = useState<'idle' | 'first-password' | 'confirm' | 'final-password'>('idle');
  const [inputPassword, setInputPassword] = useState('');
  const [error, setError] = useState('');

  // Floating window position
  const [floatingPosition, setFloatingPosition] = useState({ x: window.innerWidth - 100, y: window.innerHeight - 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const floatingRef = useRef<HTMLDivElement>(null);

  // Blocked key notification
  const [showBlockedNotification, setShowBlockedNotification] = useState(false);
  const blockedNotificationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Video progress
  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
        setCurrentTime(prev => prev + 0.2);
      }, 100);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying]);

  // Auto-hide controls
  useEffect(() => {
    const resetControlsTimeout = () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      setShowControls(true);
      controlsTimeoutRef.current = setTimeout(() => {
        if (!exitStage !== false) {
          setShowControls(false);
        }
      }, 3000);
    };

    resetControlsTimeout();

    const handleMouseMove = () => resetControlsTimeout();
    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [exitStage]);

  // Floating window drag
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (floatingRef.current) {
      const rect = floatingRef.current.getBoundingClientRect();
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setIsDragging(true);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - dragOffset.current.x));
        const newY = Math.max(0, Math.min(window.innerHeight - 80, e.clientY - dragOffset.current.y));
        setFloatingPosition({ x: newX, y: newY });
      }
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Block F11 and Escape keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F11 (fullscreen toggle)
      if (e.key === 'F11') {
        e.preventDefault();
        e.stopPropagation();
        showBlockedKeyNotification();
        return false;
      }
      // Block Escape (exit fullscreen)
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        showBlockedKeyNotification();
        return false;
      }
    };

    const showBlockedKeyNotification = () => {
      setShowBlockedNotification(true);
      if (blockedNotificationTimeout.current) {
        clearTimeout(blockedNotificationTimeout.current);
      }
      blockedNotificationTimeout.current = setTimeout(() => {
        setShowBlockedNotification(false);
      }, 2000);
    };

    // Add listener with capture phase to intercept before browser handles it
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      if (blockedNotificationTimeout.current) {
        clearTimeout(blockedNotificationTimeout.current);
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Exit flow handlers
  const handleFloatingClick = () => {
    if (exitStage === 'idle') {
      setExitStage('first-password');
      setInputPassword('');
      setError('');
    }
  };

  const handleFirstPasswordSubmit = () => {
    if (inputPassword === password) {
      setExitStage('confirm');
      setInputPassword('');
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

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
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col">
      {/* Fullscreen Video Player */}
      <div 
        className="flex-1 relative bg-black"
        onClick={() => setIsPlaying(!isPlaying)}
      >
        {/* Video Content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-32 h-32 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              {isPlaying ? (
                <div className="w-16 h-16 bg-emerald-500 rounded-lg" />
              ) : (
                <Play className="w-16 h-16 text-emerald-400 ml-2" />
              )}
            </div>
            <h2 className="text-white text-3xl font-bold mb-2">
              Machine Learning Fundamentals
            </h2>
            <p className="text-slate-400 text-lg">Learning in Progress...</p>
          </div>
        </div>

        {/* Video Controls Overlay */}
        <div 
          className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <Play className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="text-white font-semibold">Machine Learning Fundamentals</span>
            </div>
            <button 
              onClick={handleFloatingClick}
              className="text-white/80 hover:text-white transition-colors"
            >
              <Minimize className="w-5 h-5" />
            </button>
          </div>

          {/* Center Play Button (when paused) */}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button 
                onClick={() => setIsPlaying(true)}
                className="w-20 h-20 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
              >
                <Play className="w-10 h-10 text-white ml-1" />
              </button>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            {/* Progress Bar */}
            <div className="mb-4">
              <div 
                className="h-1 bg-slate-600 rounded-full overflow-hidden cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = (e.clientX - rect.left) / rect.width;
                  setProgress(percent * 100);
                  setCurrentTime(percent * 600);
                }}
              >
                <div 
                  className="h-full bg-red-500 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="text-white hover:text-red-400 transition-colors"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </button>
                <button className="text-white hover:text-red-400 transition-colors">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button className="text-white hover:text-red-400 transition-colors">
                  <SkipForward className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white hover:text-red-400 transition-colors"
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <span className="text-white text-sm">
                  {formatTime(currentTime)} / 10:00
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Lock Window */}
      <div
        ref={floatingRef}
        onMouseDown={handleMouseDown}
        onClick={(e) => {
          e.stopPropagation();
          handleFloatingClick();
        }}
        className="fixed w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center cursor-pointer shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-200 hover:scale-110 z-[60]"
        style={{
          left: floatingPosition.x,
          top: floatingPosition.y,
        }}
        title="Click to exit fullscreen"
      >
        {exitStage === 'idle' ? (
          <Lock className="w-8 h-8 text-white" />
        ) : (
          <Unlock className="w-8 h-8 text-white animate-pulse" />
        )}
      </div>

      {/* Blocked Key Notification */}
      {showBlockedNotification && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900/90 backdrop-blur-sm border border-emerald-500/50 rounded-xl px-6 py-4 flex items-center gap-3 z-[80] animate-in fade-in zoom-in duration-200">
          <Keyboard className="w-6 h-6 text-emerald-400" />
          <div>
            <p className="text-white font-semibold">Keyboard Shortcut Blocked</p>
            <p className="text-slate-400 text-sm">Use the floating lock button to exit</p>
          </div>
        </div>
      )}

      {/* First Password Dialog */}
      <Dialog open={exitStage === 'first-password'} onOpenChange={closeDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-sm z-[70]">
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
      <Dialog open={exitStage === 'confirm'} onOpenChange={() => handleConfirmExit(false)}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md z-[70]">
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
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-sm z-[70]">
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
