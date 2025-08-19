import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { useAppContext } from '@/context/AppContext';

type FocusSessionContextValue = {
  isActive: boolean;
  durationMinutes: number | null;
  startAtMs: number | null;
  targetAtMs: number | null;
  remainingMs: number;
  startFocus: (durationMinutes: number) => void;
  stopFocus: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
};

const FocusSessionContext = createContext<FocusSessionContextValue>({
  isActive: false,
  durationMinutes: null,
  startAtMs: null,
  targetAtMs: null,
  remainingMs: 0,
  startFocus: () => {},
  stopFocus: () => {},
  soundEnabled: true,
  setSoundEnabled: () => {},
});

const STORAGE_KEY = 'ex_focus_session';
const SOUND_KEY = 'ex_focus_sound_enabled';

export function FocusSessionProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, updateUserData } = useAppContext();

  const [isActive, setIsActive] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null);
  const [startAtMs, setStartAtMs] = useState<number | null>(null);
  const [targetAtMs, setTargetAtMs] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);

  const tickIntervalRef = useRef<number | null>(null);
  const isCompletingRef = useRef(false);
  const targetAtRef = useRef<number | null>(null);
  const overlayShownRef = useRef<boolean>(false);
  const finalChimePlayedRef = useRef<boolean>(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(SOUND_KEY);
      if (raw === 'true') return true;
      if (raw === 'false') return false;
    } catch {}
    return true;
  });

  const persist = useCallback((data: { isActive: boolean; durationMinutes: number | null; startAtMs: number | null; targetAtMs: number | null; }) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }, []);

  const loadPersisted = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as { isActive: boolean; durationMinutes: number | null; startAtMs: number | null; targetAtMs: number | null; };
    } catch {
      return null;
    }
  }, []);

  const clearPersisted = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }, []);

  const computeRemaining = useCallback((target: number | null) => {
    if (!target) return 0;
    const now = Date.now();
    return Math.max(0, target - now);
  }, []);

  const stopTimer = useCallback(() => {
    if (tickIntervalRef.current) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  const startTicking = useCallback((targetMs: number) => {
    stopTimer();
    // Set initial remaining immediately for responsive UI
    setRemainingMs(Math.max(0, targetMs - Date.now()));
    tickIntervalRef.current = window.setInterval(() => {
      setRemainingMs(Math.max(0, targetMs - Date.now()));
    }, 1000);
  }, [stopTimer]);

  const completeFocus = useCallback(async () => {
    if (isCompletingRef.current) return;
    if (!currentUser?.id || !durationMinutes) return;
    isCompletingRef.current = true;
    try {
      const response = await apiRequest('POST', '/api/focus-sessions/complete', {
        userId: currentUser.id,
        duration: durationMinutes,
        sessionType: 'focus'
      });
      const data = await response.json().catch(() => null);
      if (data && data.success && data.user?.coins != null) {
        updateUserData({ coins: data.user.coins });
      }
      // UI reward
      if (!overlayShownRef.current) {
        const rewards = calculateRewardsForUi(durationMinutes);
        setLastReward({ coins: rewards.coins, duration: durationMinutes });
        setShowRewardOverlay(true);
        overlayShownRef.current = true;
      }
      if (soundEnabled && !finalChimePlayedRef.current) {
        try { playSuccessChime(); } catch {}
        finalChimePlayedRef.current = true;
      }
    } catch (error: any) {
      const msg = String(error?.message || '');
      // Suppress idempotency and duplicate WS-confirmed paths
      const wsTs = (window as any)?.__lastFocusWsTs as number | undefined;
      const wsRecent = wsTs && Date.now() - wsTs < 2000;
      if (msg.includes('429') || /too many requests/i.test(msg) || wsRecent) {
        // Still show reward if not shown yet (WS likely confirmed)
        if (!overlayShownRef.current && durationMinutes) {
          const rewards = calculateRewardsForUi(durationMinutes);
          setLastReward({ coins: rewards.coins, duration: durationMinutes });
          setShowRewardOverlay(true);
          overlayShownRef.current = true;
        }
        if (soundEnabled && !finalChimePlayedRef.current) {
          try { playSuccessChime(); } catch {}
          finalChimePlayedRef.current = true;
        }
      } else {
        console.warn('FocusSessionProvider completion error:', error);
      }
    } finally {
      isCompletingRef.current = false;
    }
  }, [currentUser?.id, durationMinutes, updateUserData, soundEnabled]);

  const startFocus = useCallback((dMinutes: number) => {
    const now = Date.now();
    const target = now + dMinutes * 60 * 1000;
    setDurationMinutes(dMinutes);
    setStartAtMs(now);
    setTargetAtMs(target);
    targetAtRef.current = target;
    overlayShownRef.current = false;
    finalChimePlayedRef.current = false;
    setRemainingMs(Math.max(0, target - now));
    setIsActive(true);
    persist({ isActive: true, durationMinutes: dMinutes, startAtMs: now, targetAtMs: target });
    startTicking(target);
  }, [persist, startTicking]);

  const stopFocus = useCallback(() => {
    stopTimer();
    setIsActive(false);
    setDurationMinutes(null);
    setStartAtMs(null);
    setTargetAtMs(null);
    setRemainingMs(0);
    clearPersisted();
  }, [clearPersisted, stopTimer]);

  // Restore on mount
  useEffect(() => {
    const persisted = loadPersisted();
    if (persisted && persisted.isActive && persisted.durationMinutes && persisted.startAtMs && persisted.targetAtMs) {
      setDurationMinutes(persisted.durationMinutes);
      setStartAtMs(persisted.startAtMs);
      setTargetAtMs(persisted.targetAtMs);
      targetAtRef.current = persisted.targetAtMs;
      overlayShownRef.current = false;
      finalChimePlayedRef.current = false;
      const rem = computeRemaining(persisted.targetAtMs);
      setRemainingMs(rem);
      if (rem > 0) {
        setIsActive(true);
        startTicking(persisted.targetAtMs);
      } else {
        // Already elapsed while app was closed; treat as complete once
        setIsActive(false);
        clearPersisted();
        completeFocus();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Visibility handling (ensure accuracy if timers are throttled)
  useEffect(() => {
    const onVis = () => {
      setRemainingMs(computeRemaining(targetAtMs));
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
    };
  }, [computeRemaining, targetAtMs]);

  // Auto-complete when remaining hits 0 while active
  useEffect(() => {
    if (isActive && durationMinutes && remainingMs <= 0 && targetAtRef.current && Date.now() >= targetAtRef.current) {
      stopTimer();
      setIsActive(false);
      clearPersisted();
      // Pre-show overlay and chime to ensure user feedback even if API is slow
      if (!overlayShownRef.current) {
        const rewards = calculateRewardsForUi(durationMinutes);
        setLastReward({ coins: rewards.coins, duration: durationMinutes });
        setShowRewardOverlay(true);
        overlayShownRef.current = true;
      }
      if (soundEnabled && !finalChimePlayedRef.current) {
        try { playSuccessChime(); } catch {}
        finalChimePlayedRef.current = true;
      }
      completeFocus();
    }
  }, [isActive, remainingMs, durationMinutes, stopTimer, clearPersisted, completeFocus, soundEnabled]);

  // Optional Capacitor background awareness (safe, no-op if unavailable)
  useEffect(() => {
    try {
      const cap = (window as any).Capacitor;
      if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
        // For long timers we rely on Date.now deltas; real background services not enabled here.
        // If a background mode plugin is installed, this is where you would enable it safely.
      }
    } catch {}
  }, []);

  // UI-only: tick-tock sound every second if enabled
  useEffect(() => {
    if (!isActive || !soundEnabled) return;
    if (!remainingMs || remainingMs <= 0) return;
    try {
      const secondsLeft = Math.ceil(remainingMs / 1000);
      playTick(secondsLeft);
    } catch {}
  }, [isActive, soundEnabled, remainingMs]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    try { localStorage.setItem(SOUND_KEY, String(enabled)); } catch {}
  }, []);

  // Reward overlay state (global)
  const [showRewardOverlay, setShowRewardOverlay] = useState(false);
  const [lastReward, setLastReward] = useState<{ coins: number; duration: number } | null>(null);

  function calculateRewardsForUi(durationMinutesVal: number) {
    if (durationMinutesVal >= 5 && durationMinutesVal < 35) return { coins: 10 };
    if (durationMinutesVal >= 35 && durationMinutesVal < 65) return { coins: 20 };
    if (durationMinutesVal >= 65 && durationMinutesVal < 125) return { coins: 40 };
    if (durationMinutesVal >= 125 && durationMinutesVal < 155) return { coins: 60 };
    if (durationMinutesVal >= 155 && durationMinutesVal < 180) return { coins: 80 };
    return { coins: 0 };
  }

  function playTick(secondsLeft: number) {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const audioContext = new AudioCtx();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    if (secondsLeft % 2 === 0) {
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.2);
      oscillator.type = 'triangle';
    } else {
      oscillator.frequency.setValueAtTime(750, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(180, audioContext.currentTime + 0.18);
      oscillator.type = 'triangle';
    }
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.005, audioContext.currentTime + 0.25);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.25);
  }

  function playSuccessChime() {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const audioContext = new AudioCtx();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.2);
    oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.4);
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.8);
  }

  const value = useMemo<FocusSessionContextValue>(() => ({
    isActive,
    durationMinutes,
    startAtMs,
    targetAtMs,
    remainingMs,
    startFocus,
    stopFocus,
    soundEnabled,
    setSoundEnabled,
  }), [isActive, durationMinutes, startAtMs, targetAtMs, remainingMs, startFocus, stopFocus, soundEnabled, setSoundEnabled]);

  return (
    <FocusSessionContext.Provider value={value}>
      {children}
      {showRewardOverlay && lastReward && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-[90%] text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">Tebrikler!</div>
            <div className="text-gray-700 mb-4">{lastReward.duration} dakika odaklanmayı tamamladınız!</div>
            <div className="text-3xl font-bold text-yellow-600 mb-4">{lastReward.coins} Coin</div>
            <button
              onClick={() => setShowRewardOverlay(false)}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-md"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </FocusSessionContext.Provider>
  );
}

export function useFocusSession() {
  return useContext(FocusSessionContext);
}


