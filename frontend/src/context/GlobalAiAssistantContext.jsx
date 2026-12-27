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
  const [fabPos, setFabPos] = useState(null); // { left, top } when user drags the circular AI trigger
  const [isDraggingFab, setIsDraggingFab] = useState(false);
  const fabMovedRef = useRef(false);
  const fabCleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      fabCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!fabPos || typeof window === 'undefined') return undefined;
    const onResize = () => {
      const btnW = 48;
      const edgeGap = 20;
      const minT = 84;
      const maxT = Math.max(minT, window.innerHeight - btnW - edgeGap);
      setFabPos(prev => {
        if (!prev) return null;
        const side = prev.side || (prev.left < window.innerWidth / 2 ? 'left' : 'right');
        const nextLeft = side === 'left' ? edgeGap : Math.max(edgeGap, window.innerWidth - btnW - edgeGap);
        return {
          side,
          left: nextLeft,
          top: Math.min(Math.max(minT, prev.top), maxT),
        };
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fabPos]);

  const handleFabPointerDown = useCallback(e => {
    if (typeof window === 'undefined') return;
    if (e.button !== undefined && e.button !== 0) return;
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const offsetX = startX - rect.left;
    const offsetY = startY - rect.top;
    const edgeGap = 20;
    const minT = 84;
    let lastLeft = rect.left;
    let lastTop = rect.top;
    fabMovedRef.current = false;

    const onMove = ev => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!fabMovedRef.current && Math.hypot(dx, dy) > 5) {
        fabMovedRef.current = true;
        setIsDraggingFab(true);
      }
      if (fabMovedRef.current) {
        const maxL = Math.max(edgeGap, window.innerWidth - rect.width - edgeGap);
        const maxT = Math.max(minT, window.innerHeight - rect.height - edgeGap);
        lastLeft = Math.round(Math.min(Math.max(edgeGap, ev.clientX - offsetX), maxL));
        lastTop = Math.round(Math.min(Math.max(minT, ev.clientY - offsetY), maxT));
        setFabPos({
          side: lastLeft + rect.width / 2 < window.innerWidth / 2 ? 'left' : 'right',
          left: lastLeft,
          top: lastTop,
        });
      }
    };

    const cleanup = () => {
      const didMove = fabMovedRef.current;
      setIsDraggingFab(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      fabCleanupRef.current = null;

      // Magnetic edge-snap on release so the button never floats stranded in the middle of the page
      if (didMove) {
        const maxT = Math.max(minT, window.innerHeight - rect.height - edgeGap);
        const clampedTop = Math.round(Math.min(Math.max(minT, lastTop), maxT));
        const isLeftHalf = lastLeft + rect.width / 2 < window.innerWidth / 2;
        if (isLeftHalf) {
          setFabPos({ side: 'left', left: edgeGap, top: clampedTop });
        } else {
          // If released on the right side near the default bottom-right spot, restore default cleanly
          const defaultTop = window.innerHeight - rect.height - edgeGap;
          if (Math.abs(clampedTop - defaultTop) <= 48) {
            setFabPos(null);
          } else {
            setFabPos({
              side: 'right',
              left: Math.round(Math.max(edgeGap, window.innerWidth - rect.width - edgeGap)),
              top: clampedTop,
            });
          }
        }
      }
    };

    fabCleanupRef.current?.();
    fabCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  }, []);

  const handleFabClick = useCallback(e => {
    if (fabMovedRef.current) {
      e.preventDefault();
      fabMovedRef.current = false;
      return;
    }
    setOpen(true);
  }, []);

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
        setFabPos(null);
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

      {/* Single site-wide compact circular AI button on desktop (draggable so it never blocks controls) */}
      {!isHiddenRoute && !open && chatAvailable && (
        <button
          type="button"
          onPointerDown={handleFabPointerDown}
          onClick={handleFabClick}
          onDoubleClick={() => setFabPos(null)}
          aria-label="Mở trợ lý Hỏi TripMate"
          title="Hỏi TripMate AI (giữ chuột để kéo vị trí khác)"
          style={
            fabPos
              ? { left: `${fabPos.left}px`, top: `${fabPos.top}px`, right: 'auto', bottom: 'auto' }
              : undefined
          }
          className={`group no-print fixed bottom-5 right-5 z-40 hidden lg:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white shadow-[0_10px_24px_-6px_rgba(11,37,59,0.55)] border border-white/15 select-none touch-none ${
            isDraggingFab
              ? 'cursor-grabbing scale-105 transition-none'
              : 'cursor-grab hover:scale-105 active:scale-95 transition-[left,top,transform,background-color] duration-200 ease-out'
          }`}
        >
          <span className="material-symbols-outlined text-[22px] text-[#A7F3E8]" aria-hidden="true">
            auto_awesome
          </span>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute whitespace-nowrap rounded-full bg-[#0B253B] px-3 py-1.5 text-xs font-label font-semibold text-white shadow-md opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${
              fabPos?.side === 'left' ? 'left-14 -translate-x-1' : 'right-14 translate-x-1'
            }`}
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
