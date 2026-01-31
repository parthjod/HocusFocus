import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, Volume2, VolumeX, Maximize, SkipForward, SkipBack } from 'lucide-react';

interface DemoYouTubeProps {
  onEnterFullscreen: () => void;
}

export function DemoYouTube({ onEnterFullscreen }: DemoYouTubeProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.5;
        });
        setCurrentTime(prev => prev + 1);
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* YouTube-like Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <Play className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="text-white font-semibold">YouTube</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-32 h-8 bg-slate-800 rounded-full" />
          <div className="w-8 h-8 bg-slate-700 rounded-full" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex">
        {/* Video Player Area */}
        <div className="flex-1 p-4">
          <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden">
            {/* Video Content - Simulated Learning Video */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="w-12 h-12 text-emerald-400" />
                </div>
                <h3 className="text-white text-xl font-semibold mb-2">
                  Introduction to Machine Learning
                </h3>
                <p className="text-slate-400">Demo Learning Video</p>
              </div>
            </div>

            {/* Video Controls Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity">
              {/* Progress Bar */}
              <div className="absolute bottom-16 left-4 right-4">
                <div className="h-1 bg-slate-600 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-500 transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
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
                <button 
                  onClick={onEnterFullscreen}
                  className="text-white hover:text-red-400 transition-colors"
                >
                  <Maximize className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Video Info */}
          <div className="mt-4">
            <h1 className="text-white text-xl font-semibold">
              Machine Learning Fundamentals: A Complete Guide for Beginners
            </h1>
            <div className="flex items-center gap-4 mt-2 text-slate-400 text-sm">
              <span>1.2M views</span>
              <span>•</span>
              <span>2 years ago</span>
            </div>
          </div>

          {/* Instructor Info */}
          <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">JD</span>
              </div>
              <div>
                <h4 className="text-white font-semibold">John Doe</h4>
                <p className="text-slate-400 text-sm">500K subscribers</p>
              </div>
              <Button className="ml-auto bg-white text-slate-900 hover:bg-slate-200">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 p-4 hidden lg:block">
          <h3 className="text-white font-semibold mb-4">Up Next</h3>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="w-32 h-20 bg-slate-800 rounded-lg flex items-center justify-center">
                  <Play className="w-6 h-6 text-slate-600" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium line-clamp-2">
                    Related Learning Video {i}
                  </p>
                  <p className="text-slate-500 text-xs mt-1">Channel Name</p>
                  <p className="text-slate-500 text-xs">100K views</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
