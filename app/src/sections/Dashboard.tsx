import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Play, BookOpen, Video, GraduationCap } from 'lucide-react';

interface DashboardProps {
  onStartDemo: () => void;
}

export function Dashboard({ onStartDemo }: DashboardProps) {
  const learningPlatforms = [
    { name: 'YouTube', icon: Video, color: 'from-red-500 to-red-600' },
    { name: 'Coursera', icon: GraduationCap, color: 'from-blue-500 to-blue-600' },
    { name: 'Udemy', icon: BookOpen, color: 'from-purple-500 to-purple-600' },
    { name: 'Khan Academy', icon: GraduationCap, color: 'from-green-500 to-green-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">FocusLock</h1>
              <p className="text-slate-400 text-sm">Distraction-Free Learning</p>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <Card className="mb-8 bg-gradient-to-r from-emerald-900/50 to-teal-900/50 border-emerald-700/50">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-4">
                  Lock Your Focus, Boost Your Learning
                </h2>
                <p className="text-slate-300 mb-6 text-lg">
                  When you enter fullscreen mode on any learning platform, FocusLock creates 
                  a persistent floating window that prevents easy exit. Break free from 
                  distractions and build better study habits.
                </p>
                <Button
                  onClick={onStartDemo}
                  size="lg"
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold px-8 py-6 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Try Demo Mode
                </Button>
              </div>
              <div className="w-full md:w-64 h-48 bg-slate-800/50 rounded-xl flex items-center justify-center border border-slate-700">
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-slate-400 text-sm">Floating Window</p>
                  <p className="text-emerald-400 text-xs mt-1">Always Visible</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-900/80 border-slate-700">
            <CardHeader>
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-2">
                <span className="text-emerald-400 font-bold">1</span>
              </div>
              <CardTitle className="text-white text-lg">Enter Fullscreen</CardTitle>
              <CardDescription className="text-slate-400">
                Start learning on any platform and go fullscreen. The floating window appears automatically.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/80 border-slate-700">
            <CardHeader>
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-2">
                <span className="text-emerald-400 font-bold">2</span>
              </div>
              <CardTitle className="text-white text-lg">Click to Lock</CardTitle>
              <CardDescription className="text-slate-400">
                Click the floating window to lock fullscreen. Now you're protected from distractions.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/80 border-slate-700">
            <CardHeader>
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-2">
                <span className="text-emerald-400 font-bold">3</span>
              </div>
              <CardTitle className="text-white text-lg">Double Exit</CardTitle>
              <CardDescription className="text-slate-400">
                To exit, click twice and enter your password twice with a confirmation in between.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Supported Platforms */}
        <Card className="bg-slate-900/80 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Works With Your Favorite Platforms</CardTitle>
            <CardDescription className="text-slate-400">
              FocusLock works with any learning platform that supports fullscreen mode
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {learningPlatforms.map((platform) => (
                <div
                  key={platform.name}
                  className="flex items-center gap-3 p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className={`w-10 h-10 bg-gradient-to-br ${platform.color} rounded-lg flex items-center justify-center`}>
                    <platform.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-slate-300 font-medium">{platform.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 text-sm">
            FocusLock helps you build better study habits by adding friction to distractions.
          </p>
        </div>
      </div>
    </div>
  );
}
