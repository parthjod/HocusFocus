import { useState, useCallback, useRef, useEffect } from 'react';
import type { ExitStage } from '@/types';

interface FloatingWindowState {
  position: { x: number; y: number };
  exitStage: ExitStage;
}

export function useFloatingWindow() {
  const [state, setState] = useState<FloatingWindowState>({
    position: { x: window.innerWidth - 100, y: window.innerHeight - 100 },
    exitStage: 'idle'
  });
  const isDraggingRef = useRef(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (windowRef.current) {
      const rect = windowRef.current.getBoundingClientRect();
      dragOffsetRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      isDraggingRef.current = true;
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDraggingRef.current) {
      const newX = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - dragOffsetRef.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 80, e.clientY - dragOffsetRef.current.y));
      
      setState(prev => ({
        ...prev,
        position: { x: newX, y: newY }
      }));
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const setExitStage = useCallback((stage: ExitStage) => {
    setState(prev => ({ ...prev, exitStage: stage }));
  }, []);

  const resetExitStage = useCallback(() => {
    setState(prev => ({ ...prev, exitStage: 'idle' }));
  }, []);

  return {
    position: state.position,
    exitStage: state.exitStage,
    windowRef,
    handleMouseDown,
    setExitStage,
    resetExitStage
  };
}
