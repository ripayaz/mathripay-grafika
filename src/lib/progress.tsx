import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './auth';

export interface TopicProgress {
  answered: number;
  right: number;
}

export interface ProgressState {
  xp: number;
  streak: {
    count: number;
    lastDay: string | null;
  };
  visited: Record<string, boolean>;
  topics: Record<string, TopicProgress>;
  sessionsCompleted: number;
}

const STORAGE_KEY = 'mathripay_progress_v2';

const DEFAULT_STATE: ProgressState = {
  xp: 0,
  streak: { count: 0, lastDay: null },
  visited: {},
  topics: {},
  sessionsCompleted: 0,
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function loadInitial(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('mathripay_progress');
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      xp: Number(parsed.xp) || 0,
      streak: {
        count: Number(parsed.streak?.count) || 0,
        lastDay: parsed.streak?.lastDay || null,
      },
      visited: parsed.visited || {},
      topics: parsed.topics || {},
      sessionsCompleted: Number(parsed.sessionsCompleted) || 0,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function mergeProgressStates(localState: ProgressState, cloudState: ProgressState): ProgressState {
  const visited: Record<string, boolean> = { ...localState.visited, ...cloudState.visited };
  const topics: Record<string, TopicProgress> = { ...localState.topics };
  for (const [k, v] of Object.entries(cloudState.topics || {})) {
    const prev = topics[k];
    if (!prev || v.answered > prev.answered || v.right > prev.right) {
      topics[k] = {
        answered: Math.max(prev?.answered || 0, v.answered),
        right: Math.max(prev?.right || 0, v.right),
      };
    }
  }
  const streakCount = Math.max(localState.streak.count, cloudState.streak?.count || 0);
  const lastDay =
    (localState.streak.lastDay || '') >= (cloudState.streak?.lastDay || '')
      ? localState.streak.lastDay
      : cloudState.streak?.lastDay || null;

  return {
    xp: Math.max(localState.xp, cloudState.xp || 0),
    streak: { count: streakCount, lastDay },
    visited,
    topics,
    sessionsCompleted: Math.max(localState.sessionsCompleted, cloudState.sessionsCompleted || 0),
  };
}

interface ProgressContextValue extends ProgressState {
  visit: (topicId: string) => void;
  recordAnswer: (topicId: string, correct: boolean, xpEarned?: number) => void;
  finishSession: () => void;
  resetAll: () => void;
  importState: (jsonText: string) => boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { user, syncProgressToCloud } = useAuth();
  const [state, setState] = useState<ProgressState>(loadInitial);
  const hydratedUserRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!user) {
      hydratedUserRef.current = null;
      return;
    }
    if (hydratedUserRef.current !== user.id) {
      hydratedUserRef.current = user.id;
      setState((prev) => mergeProgressStates(prev, user.progress));
    }
  }, [user]);

  useEffect(() => {
    if (!user || hydratedUserRef.current !== user.id) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      syncProgressToCloud(state);
    }, 500);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [state, user, syncProgressToCloud]);

  const bumpStreak = (prev: ProgressState['streak']): ProgressState['streak'] => {
    const today = todayISO();
    if (prev.lastDay === today) return prev;
    if (prev.lastDay === yesterdayISO()) {
      return { count: prev.count + 1, lastDay: today };
    }
    return { count: 1, lastDay: today };
  };

  const visit = (topicId: string) => {
    setState((s) => {
      if (s.visited[topicId]) return s;
      return {
        ...s,
        xp: s.xp + 5,
        streak: bumpStreak(s.streak),
        visited: { ...s.visited, [topicId]: true },
      };
    });
  };

  const recordAnswer = (topicId: string, correct: boolean, xpEarned = 10) => {
    setState((s) => {
      const prevTopic = s.topics[topicId] || { answered: 0, right: 0 };
      return {
        ...s,
        xp: s.xp + (correct ? xpEarned : 2),
        streak: bumpStreak(s.streak),
        topics: {
          ...s.topics,
          [topicId]: {
            answered: prevTopic.answered + 1,
            right: prevTopic.right + (correct ? 1 : 0),
          },
        },
      };
    });
  };

  const finishSession = () => {
    setState((s) => ({
      ...s,
      sessionsCompleted: s.sessionsCompleted + 1,
      xp: s.xp + 15,
      streak: bumpStreak(s.streak),
    }));
  };

  const resetAll = () => {
    setState(DEFAULT_STATE);
  };

  const importState = (jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (typeof parsed !== 'object' || parsed === null || typeof parsed.xp !== 'number') {
        return false;
      }
      setState({
        xp: parsed.xp,
        streak: parsed.streak || { count: 0, lastDay: null },
        visited: parsed.visited || {},
        topics: parsed.topics || {},
        sessionsCompleted: Number(parsed.sessionsCompleted) || 0,
      });
      return true;
    } catch {
      return false;
    }
  };

  return (
    <ProgressContext.Provider
      value={{
        ...state,
        visit,
        recordAnswer,
        finishSession,
        resetAll,
        importState,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}

export function mastery(state: ProgressState, topicId: string): number {
  const visitedScore = state.visited[topicId] ? 30 : 0;
  const t = state.topics[topicId];
  if (!t || !t.answered) return visitedScore;
  const accuracy = t.right / t.answered;
  const volumeFactor = Math.min(1, t.answered / 4);
  return Math.min(100, Math.round(visitedScore + 70 * accuracy * volumeFactor));
}
