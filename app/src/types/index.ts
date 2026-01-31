export interface User {
  password: string;
}

export type AppState = 
  | 'register' 
  | 'dashboard' 
  | 'demo-youtube' 
  | 'fullscreen-locked';

export type ExitStage = 
  | 'idle' 
  | 'first-click-password' 
  | 'confirm-exit' 
  | 'final-password';

export interface FloatingWindowState {
  position: { x: number; y: number };
  isDragging: boolean;
  exitStage: ExitStage;
}
