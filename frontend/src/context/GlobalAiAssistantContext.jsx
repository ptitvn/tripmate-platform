'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import TripMateChat from '@/components/ai/TripMateChat';

const GlobalAiAssistantContext = createContext(null);

const HIDDEN_PREFIXES = ['/admin', '/login', '/register', '/forgot-password', '/reset-password'];

function extractTripIdFromPath(pathname) {
  if (!pathname) return null;
  const match = pathname.match(/^\/(?:app\/)?trips\/([^/]+)(?:\/|$)/);
  if (!match) return null;
  const id = match[1];
  if (!id || id === 'new' || id === 'create') return null;
  return decodeURIComponent(id);
}

export function GlobalAiAssistantProvider({ children }) {
  const pathname = usePathname() || '/';
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState('general'); // 'general' | 'planner'
  const [plannerScope, setPlannerScope] = useState('all');
  const [plannerContext, setPlannerContext] = useState(null);
  const [tripContext, setTripContext] = useState(null);
  const [chatAvailable, setChatAvailable] = useState(true);
  const [prefillPrompt, setPrefillPrompt] = useState('');

  const prevUserIdRef = useRef(user?.id ?? null);
  const [sessionEpoch, setSessionEpoch] = useState(0);

  // When user logs out or switches account, immediately wipe client chat state & invalidate in-flight responses
  useEffect(() => {
    const nextUserId = user?.id ?? null;
    if (prevUserIdRef.current !== nextUserId) {
      prevUserIdRef.current = nextUserId;
      const t = setTimeout(() => {
        setSessionEpoch(e => e + 1);
        setOpen(false);
        setActiveMode('general');
        setPlannerScope('all');
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [user?.id]);

  const isHiddenRoute = useMemo(
    () => HIDDEN_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)),
    [pathname]
  );

  const currentTripId = useMemo(() => extractTripIdFromPath(pathname), [pathname]);

  const registerPlannerContext = useCallback(ctx => {
    setPlannerContext(ctx);
  }, []);

  const unregisterPlannerContext = useCallback(generationId => {
    setPlannerContext(prev => {
      if (!prev) return null;
      if (generationId && prev.generation?.generationId !== generationId) return prev;
      return null;
    });
    setActiveMode(prev => (prev === 'planner' ? 'general' : prev));
  }, []);

  const registerTripContext = useCallback(ctx => {
    setTripContext(ctx);
  }, []);

  const unregisterTripContext = useCallback(tripId => {
    setTripContext(prev => {
      if (!prev) return null;
      if (tripId && String(prev.tripId) !== String(tripId)) return prev;
      return null;
    });
  }, []);

  const openPlannerChat = useCallback((scope = 'all') => {
    setActiveMode('planner');
    setPlannerScope(scope);
    setOpen(true);
  }, []);

  const openGeneralChat = useCallback((initialText = '') => {
    setActiveMode('general');
    if (typeof initialText === 'string' && initialText.trim()) {
      setPrefillPrompt(initialText.trim());
    }
    setOpen(true);
  }, []);

  const consumePrefillPrompt = useCallback(() => {
    setPrefillPrompt('');
  }, []);

  const closeChat = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      open,
      expanded,
      setExpanded,
      activeMode,
      setActiveMode,
      plannerScope,
      setPlannerScope,
      plannerContext,
      tripContext,
      currentTripId,
      registerPlannerContext,
      unregisterPlannerContext,
      registerTripContext,
      unregisterTripContext,
      openPlannerChat,
      openGeneralChat,
      openAssistant: openGeneralChat,
      prefillPrompt,
      consumePrefillPrompt,
      closeChat,
      chatAvailable,
      isHiddenRoute,
    }),
    [
      open,
      expanded,
      activeMode,
      plannerScope,
      plannerContext,
      tripContext,
      currentTripId,
      registerPlannerContext,
      unregisterPlannerContext,
      registerTripContext,
      unregisterTripContext,
      openPlannerChat,
      openGeneralChat,
      prefillPrompt,
      consumePrefillPrompt,
      closeChat,
      chatAvailable,
      isHiddenRoute,
    ]
  );

  const effectiveMode = activeMode === 'planner' && plannerContext?.generation ? 'planner' : 'general';

  return (
    <GlobalAiAssistantContext.Provider value={value}>
      {children}

      {/* Single site-wide compact circular AI button on desktop (mobile uses dedicated header button to avoid overlapping forms) */}
      {!isHiddenRoute && !open && chatAvailable && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở trợ lý Hỏi TripMate"
          title="Hỏi TripMate AI"
          className="group no-print fixed bottom-5 right-5 z-40 hidden lg:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white shadow-[0_10px_24px_-6px_rgba(11,37,59,0.55)] border border-white/15 hover:scale-105 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[22px] text-[#A7F3E8]" aria-hidden="true">
            auto_awesome
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-14 whitespace-nowrap rounded-full bg-[#0B253B] px-3 py-1.5 text-xs font-label font-semibold text-white shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
          >
            Hỏi TripMate
          </span>
        </button>
      )}

      {/* Single unified TripMateChat panel across the entire website */}
      {!isHiddenRoute && (
        <TripMateChat
          key={`u:${user?.id || 'guest'}:e:${sessionEpoch}`}
          open={open}
          expanded={expanded}
          onToggleExpand={() => setExpanded(e => !e)}
          onClose={closeChat}
          user={user}
          pathname={pathname}
          currentTripId={currentTripId}
          tripContext={tripContext}
          mode={effectiveMode}
          onModeChange={setActiveMode}
          plannerScope={plannerScope}
          onPlannerScopeChange={setPlannerScope}
          plannerContext={plannerContext}
          prefillPrompt={prefillPrompt}
          onConsumePrefill={consumePrefillPrompt}
          onAvailabilityChange={setChatAvailable}
        />
      )}
    </GlobalAiAssistantContext.Provider>
  );
}

export function useGlobalAiAssistant() {
  const ctx = useContext(GlobalAiAssistantContext);
  if (!ctx) {
    return {
      open: false,
      expanded: false,
      setExpanded: () => {},
      activeMode: 'general',
      setActiveMode: () => {},
      plannerScope: 'all',
      setPlannerScope: () => {},
      plannerContext: null,
      tripContext: null,
      currentTripId: null,
      registerPlannerContext: () => {},
      unregisterPlannerContext: () => {},
      registerTripContext: () => {},
      unregisterTripContext: () => {},
      openPlannerChat: () => {},
      openGeneralChat: () => {},
      openAssistant: () => {},
      prefillPrompt: '',
      consumePrefillPrompt: () => {},
      closeChat: () => {},
    };
  }
  return ctx;
}
