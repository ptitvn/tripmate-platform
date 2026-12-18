'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { addDaysIso, ApiError, errorText, money } from '@/lib/api';
import {
  generateAiOptions,
  generateDetailedItinerary,
  getAiGeneration,
  getAiItinerary,
  getAiQuota,
  listAiHistory,
  listAiItineraries,
  restoreOriginalAiOption,
  selectAiOption,
} from '@/services/ai-planner.service';
import AiQuestionnaire from './AiQuestionnaire';
import AiResultsView from './AiResultsView';
import AiItineraryView from './AiItineraryView';
import AiFeedbackBox from './AiFeedbackBox';
import TripMateChat from './TripMateChat';
import { getTravelPreferences } from '@/services/ai-phase05.service';
import { useAuth } from '@/context/AuthContext';

const DRAFT_PREFIX = 'tripmate_ai_draft_u_';

function createInitialForm() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    origin: '',
    destination: '',
    undecidedDestination: false,
    startDate: addDaysIso(today, 14),
    endDate: addDaysIso(today, 16),
    travelerCount: 2,
    totalBudgetVnd: 8000000,
    budgetPerPersonVnd: 4000000,
    companionType: 'Bạn bè',
    childrenCount: 0,
    seniorsCount: 0,
    personalityStyle: 'Linh hoạt',
    interests: [],
    otherInterests: '',
    pace: 'Cân bằng',
    crowdPreference: 'Ít đông đúc',
    restPriority: '',
    spendingStyle: 'Cân đối',
    priorityCategories: ['Lưu trú', 'Ẩm thực'],
    includeReserve: true,
    accommodationTypes: ['Homestay', 'Khách sạn'],
    transportModes: ['Ô tô', 'Xe máy'],
    favoriteFoods: '',
    vegetarian: false,
    dietaryRestrictions: '',
    mobilityNeeds: '',
    mustVisitPlaces: '',
    avoidPlaces: '',
    extraNotes: '',
  };
}

const LOADING_PHASES = [
  'Đang phân tích sở thích du lịch và ngân sách của bạn…',
  'Đang xây dựng 3 phương án du lịch khác biệt và cân đối thời gian…',
  'Đang hoàn thiện dự toán chi phí VND và kiểm tra lịch trình…',
];

const ITINERARY_LOADING_PHASES = [
  'Đang phân tích phương án bạn đã chọn…',
  'Đang xây dựng lịch trình chi tiết từng ngày và từng khung giờ…',
  'Đang phân bổ dự toán ngân sách 9 hạng mục (VND)…',
  'Đang kiểm tra trùng giờ, ràng buộc sở thích và cảnh báo xác minh…',
];

export default function AiPlannerApp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const urlGenId = searchParams.get('generationId');
  const urlItinId = searchParams.get('itineraryId');
  const urlDest = searchParams.get('destination');
  const urlStart = searchParams.get('startDate');
  const urlEnd = searchParams.get('endDate');
  const urlTravelers = searchParams.get('travelers');
  const draftKey = user?.id ? `${DRAFT_PREFIX}${user.id}` : null;

  const [step, setStep] = useState(1);
  const [draftRestoredFor, setDraftRestoredFor] = useState(null);

  const [form, setForm] = useState(() => {
    const base = createInitialForm();
    const next = { ...base };
    if (typeof window !== 'undefined' && !urlDest && !urlStart) {
      try {
        const raw = window.localStorage.getItem('tripmate_home_prefill');
        if (raw) {
          const pre = JSON.parse(raw);
          if (pre && Date.now() - (pre.savedAt || 0) < 30 * 60 * 1000) {
            if (pre.destination) { next.destination = pre.destination; next.undecidedDestination = false; }
            if (pre.startDate) next.startDate = pre.startDate;
            if (pre.endDate) next.endDate = pre.endDate;
            if (pre.travelerCount) next.travelerCount = Number(pre.travelerCount) || 2;
          }
          window.localStorage.removeItem('tripmate_home_prefill');
        }
      } catch {
        // ignore
      }
    }
    if (urlDest) { next.destination = urlDest; next.undecidedDestination = false; }
    if (urlStart && /^\d{4}-\d{2}-\d{2}$/.test(urlStart)) next.startDate = urlStart;
    if (urlEnd && /^\d{4}-\d{2}-\d{2}$/.test(urlEnd)) next.endDate = urlEnd;
    if (urlTravelers && Number(urlTravelers) >= 1) next.travelerCount = Math.min(30, Number(urlTravelers));
    return next;
  });

  // Restore per-account draft (form + step) when user context is ready
  useEffect(() => {
    if (!draftKey || draftRestoredFor === draftKey) return;
    const id = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(draftKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (parsed.form && typeof parsed.form === 'object') {
              setForm(prev => ({
                ...createInitialForm(),
                ...parsed.form,
                ...(urlDest ? { destination: urlDest, undecidedDestination: false } : {}),
              }));
            }
            if (typeof parsed.step === 'number' && parsed.step >= 1 && parsed.step <= 9) {
              setStep(parsed.step);
            }
          }
        }
      } catch {}
      setDraftRestoredFor(draftKey);
    }, 0);
    return () => clearTimeout(id);
  }, [draftKey, draftRestoredFor, urlDest]);

  // Persist per-account draft automatically (never stores tokens or secrets)
  useEffect(() => {
    if (!draftKey || draftRestoredFor !== draftKey) return;
    try {
      window.localStorage.setItem(draftKey, JSON.stringify({ form, step, updatedAt: Date.now() }));
    } catch {}
  }, [draftKey, draftRestoredFor, form, step]);

  const [quota, setQuota] = useState(null);
  const [savedProfile, setSavedProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [generation, setGeneration] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [mode, setMode] = useState('questionnaire'); // 'questionnaire' | 'loading' | 'results' | 'itinerary_loading' | 'itinerary'
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [selectingId, setSelectingId] = useState('');
  const [restoringOptionId, setRestoringOptionId] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatScope, setChatScope] = useState('all');
  const [error, setError] = useState('');
  const [lastFailedAction, setLastFailedAction] = useState(null);

  const loadMetadata = useCallback(async () => {
    try {
      const [q, h, itins] = await Promise.all([getAiQuota(), listAiHistory(), listAiItineraries()]);
      setQuota(q);
      setHistory(Array.isArray(h) ? h : []);
      setItineraries(Array.isArray(itins) ? itins : []);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.replace('/login?next=/ai-planner');
      }
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    Promise.all([getAiQuota(), listAiHistory(), listAiItineraries(), getTravelPreferences().catch(() => null)])
      .then(([q, h, itins, pref]) => {
        if (!active) return;
        setQuota(q);
        setHistory(Array.isArray(h) ? h : []);
        setItineraries(Array.isArray(itins) ? itins : []);
        if (pref?.configured) setSavedProfile(pref);
      })
      .catch(e => {
        if (!active) return;
        if (e instanceof ApiError && e.status === 401) {
          router.replace('/login?next=/ai-planner');
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!urlItinId) return;
    let active = true;
    getAiItinerary(urlItinId)
      .then(data => {
        if (active && data) {
          setItinerary(data);
          setMode('itinerary');
        }
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [urlItinId]);

  useEffect(() => {
    if (!urlGenId || urlItinId) return;
    let active = true;
    getAiGeneration(urlGenId)
      .then(data => {
        if (active && data) {
          setGeneration(data);
          setMode('results');
        }
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [urlGenId, urlItinId]);

  useEffect(() => {
    if (mode !== 'loading' && mode !== 'itinerary_loading') return undefined;
    const len = mode === 'itinerary_loading' ? ITINERARY_LOADING_PHASES.length : LOADING_PHASES.length;
    const id = setInterval(() => {
      setPhaseIdx(p => (p + 1) % len);
    }, 3500);
    return () => clearInterval(id);
  }, [mode]);

  async function handleGenerate() {
    if (mode === 'loading') return;
    setError('');
    setLastFailedAction(null);
    setPhaseIdx(0);
    setMode('loading');

    const idempotencyKey =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const result = await generateAiOptions({
        ...form,
        travelerCount: Number(form.travelerCount),
        totalBudgetVnd: Number(form.totalBudgetVnd || 0),
        budgetPerPersonVnd: Number(form.budgetPerPersonVnd || 0),
        childrenCount: Number(form.childrenCount || 0),
        seniorsCount: Number(form.seniorsCount || 0),
        idempotencyKey,
      });
      setGeneration(result);
      setChatOpen(false);
      setChatScope('all');
      setMode('results');
      router.replace(`/ai-planner?generationId=${encodeURIComponent(result.generationId)}`);
      loadMetadata();
    } catch (e) {
      setMode('questionnaire');
      if (e instanceof ApiError && e.status === 401) {
        setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.');
        router.replace('/login?next=/ai-planner');
        return;
      }
      setLastFailedAction({ type: 'options' });
      setError(errorText(e));
      loadMetadata();
    }
  }

  async function handleSelectOption(optionId) {
    if (!generation) return;
    setSelectingId(optionId);
    setError('');
    try {
      const updated = await selectAiOption(generation.generationId, optionId);
      setGeneration(updated);
      setHistory(prev => prev.map(item => (item.generationId === updated.generationId ? updated : item)));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSelectingId('');
    }
  }

  async function handleGenerateDetailedItinerary(optionId) {
    if (!generation || mode === 'itinerary_loading') return;
    setError('');

    const currentOptVer = generation.optionsVersion || 1;
    const existing = itineraries.find(
      it =>
        it.generationId === generation.generationId &&
        it.selectedOptionId === optionId &&
        (it.optionVersion || 1) === currentOptVer
    );
    if (existing) {
      setItinerary(existing);
      setMode('itinerary');
      router.replace(
        `/ai-planner?generationId=${encodeURIComponent(generation.generationId)}&itineraryId=${encodeURIComponent(existing.itineraryId)}`
      );
      return;
    }

    setPhaseIdx(0);
    setLastFailedAction(null);
    setMode('itinerary_loading');
    const idempotencyKey =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `itin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const result = await generateDetailedItinerary({
        generationId: generation.generationId,
        optionId,
        idempotencyKey,
        regenerate: false,
      });
      setItinerary(result);
      setMode('itinerary');
      router.replace(
        `/ai-planner?generationId=${encodeURIComponent(result.generationId)}&itineraryId=${encodeURIComponent(result.itineraryId)}`
      );
      loadMetadata();
    } catch (e) {
      setMode('results');
      if (e instanceof ApiError && e.status === 401) {
        setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.');
        router.replace('/login?next=/ai-planner');
        return;
      }
      setLastFailedAction({ type: 'itinerary', optionId });
      setError(errorText(e));
      loadMetadata();
    }
  }

  async function handleRestoreOriginalOption(optionId) {
    if (!generation) return;
    setRestoringOptionId(optionId);
    setError('');
    try {
      const updated = await restoreOriginalAiOption(generation.generationId, optionId);
      setGeneration(updated);
      setHistory(prev => prev.map(item => (item.generationId === updated.generationId ? updated : item)));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setRestoringOptionId('');
    }
  }

  function handleGenerationUpdatedFromChat(updated) {
    setGeneration(updated);
    setHistory(prev => prev.map(item => (item.generationId === updated.generationId ? updated : item)));
  }

  async function handleReloadGenerationFromChat() {
    if (!generation) return;
    try {
      const fresh = await getAiGeneration(generation.generationId);
      if (fresh) {
        setGeneration(fresh);
        setHistory(prev => prev.map(item => (item.generationId === fresh.generationId ? fresh : item)));
      }
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6 tm-fade-in">
      {/* Stage 03 — Cinematic AI Planner Entry Hero */}
      <section className="relative rounded-[24px] overflow-hidden bg-[#103D35] text-white shadow-[0_16px_42px_-20px_rgba(16,61,53,0.4)]">
        <img
          src="/images/destinations/da-lat/ho-tuyen-lam.webp"
          alt="Hồ Tuyền Lâm – Đà Lạt, Việt Nam"
          className="absolute inset-0 w-full h-full object-cover opacity-50 tm-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#103D35]/95 via-[#103D35]/78 to-[#103D35]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 lg:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-label font-semibold uppercase tracking-[0.18em] text-[#E5C992]">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
              <span>AI Travel Planner • Trợ lý lập lịch trình cá nhân hóa</span>
            </span>
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Chuyến đi trong mơ của bạn bắt đầu từ đây.
            </h1>
            <p className="text-sm text-white/85 max-w-xl leading-relaxed">
              Chia sẻ sở thích, nhịp độ và ngân sách trong 9 bước ngắn gọn. TripMate AI sẽ thiết kế 3 phương án khác biệt để bạn so sánh và tùy chỉnh theo ý muốn.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-white/15 text-[#E5C992] font-bold text-[10px] inline-flex items-center justify-center tm-num">1</span>
                Khảo sát sở thích (Miễn phí)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-white/15 text-[#E5C992] font-bold text-[10px] inline-flex items-center justify-center tm-num">2</span>
                Nhận 3 phương án (1 Credit)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-white/15 text-[#E5C992] font-bold text-[10px] inline-flex items-center justify-center tm-num">3</span>
                Chọn & tùy chỉnh lịch trình
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 px-5 py-3.5 text-left lg:text-right min-w-[210px]">
              <p className="text-[11px] font-label uppercase tracking-wider text-[#E5C992]">AI Credits còn lại</p>
              <p className="font-headline text-2xl font-extrabold text-white tm-num mt-0.5">
                {quota ? `${quota.creditsRemaining} Credits` : '…'}
              </p>
              {quota && (
                <p className="text-[11px] text-white/75 tm-num mt-0.5">
                  Hôm nay: {quota.dailyRequestsUsed}/{quota.dailyRequestLimit} lượt sử dụng
                </p>
              )}
            </div>
            {mode === 'questionnaire' && step > 1 && (
              <button
                type="button"
                onClick={() => {
                  setForm(createInitialForm());
                  setStep(1);
                  if (draftKey) {
                    try { window.localStorage.removeItem(draftKey); } catch {}
                  }
                }}
                className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-label text-xs font-semibold transition-colors"
              >
                Tạo bản nháp mới từ đầu
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-2xl border border-error/40 bg-error-container p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-on-error-container text-sm shadow-xs">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">error</span>
            <div>
              <p className="font-headline font-bold text-sm">Không thể hoàn tất yêu cầu AI</p>
              <p className="text-xs opacity-90 mt-0.5">{error}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {lastFailedAction && (
              <button
                type="button"
                onClick={() => {
                  if (lastFailedAction.type === 'options') {
                    handleGenerate();
                  } else if (lastFailedAction.type === 'itinerary' && lastFailedAction.optionId) {
                    handleGenerateDetailedItinerary(lastFailedAction.optionId);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label text-xs font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">refresh</span>
                <span>Thử lại</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => { setError(''); setLastFailedAction(null); }}
              aria-label="Đóng thông báo lỗi"
              className="px-2.5 py-1 rounded-full hover:bg-black/10 font-bold text-base"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* MODE: LOADING (UI-401 Premium Processing Experience + 3-Card Skeleton) */}
      {mode === 'loading' && (
        <section aria-busy="true" className="flex flex-col gap-6 tm-tab-panel">
          <div className="rounded-[24px] bg-[#103D35] text-white p-7 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px] text-[#E5C992] animate-spin">progress_activity</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
                  TripMate AI đang xử lý
                </span>
                <h2 className="font-headline text-xl sm:text-2xl font-bold text-white">
                  Đang chuẩn bị 3 phương án du lịch dành riêng cho bạn
                </h2>
                <p className="text-sm text-[#DCEDE5] font-medium">{LOADING_PHASES[phaseIdx]}</p>
                <p className="text-xs text-white/70 max-w-xl">
                  Hệ thống chỉ gửi một yêu cầu duy nhất để thiết kế 3 phong cách khác biệt và kiểm tra lại ngân sách dự kiến. Vui lòng giữ trang mở.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 border border-white/20 text-xs font-label text-white shrink-0 self-start md:self-center">
              <span className="w-2 h-2 rounded-full bg-[#E5C992] animate-pulse" />
              <span className="tm-num">Bước {phaseIdx + 1}/{LOADING_PHASES.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" aria-hidden="true">
            {[0, 1, 2].map(i => (
              <div key={i} className="rounded-[22px] bg-white border border-[#E2E8F0] overflow-hidden shadow-xs flex flex-col">
                <div className="aspect-[16/10] bg-[#DCEDE5]/60 animate-pulse" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="h-5 w-3/4 rounded-md bg-[#E2E8F0]/80 animate-pulse" />
                  <div className="h-3.5 w-full rounded bg-[#E2E8F0]/60 animate-pulse" />
                  <div className="h-3.5 w-5/6 rounded bg-[#E2E8F0]/60 animate-pulse" />
                  <div className="h-16 w-full rounded-xl bg-[#F8F7F3] animate-pulse mt-1" />
                  <div className="h-10 w-full rounded-full bg-[#DCEDE5]/60 animate-pulse mt-2" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODE: QUESTIONNAIRE */}
      {mode === 'questionnaire' && (
        <>
          {savedProfile?.configured && (
            <section className="rounded-xl border border-primary/40 bg-secondary/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <strong className="text-primary">Đã tìm thấy Hồ sơ sở thích du lịch cá nhân của bạn</strong>
                <p className="text-on-surface-muted mt-0.5">
                  Bạn có thể điền sẵn sở thích đã lưu cho chuyến đi này rồi chỉnh sửa lại tùy ý (ưu tiên lựa chọn của chuyến đi hiện tại).
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setForm(prev => ({
                      ...prev,
                      personalityStyle: savedProfile.personalityStyle || prev.personalityStyle,
                      interests: savedProfile.interests?.length ? savedProfile.interests : prev.interests,
                      pace: savedProfile.pace || prev.pace,
                      crowdPreference: savedProfile.crowdPreference || prev.crowdPreference,
                      accommodationTypes: savedProfile.accommodationTypes?.length ? savedProfile.accommodationTypes : prev.accommodationTypes,
                      transportModes: savedProfile.transportModes?.length ? savedProfile.transportModes : prev.transportModes,
                      favoriteFoods: savedProfile.favoriteFoods || prev.favoriteFoods,
                      vegetarian: Boolean(savedProfile.vegetarian),
                      dietaryRestrictions: savedProfile.dietaryRestrictions || prev.dietaryRestrictions,
                      mobilityNeeds: savedProfile.mobilityNeeds || prev.mobilityNeeds,
                      avoidPlaces: savedProfile.avoidActivities || prev.avoidPlaces,
                      totalBudgetVnd: savedProfile.usualBudgetVnd > 0 ? savedProfile.usualBudgetVnd : prev.totalBudgetVnd,
                    }))
                  }
                  className="px-3.5 py-1.5 rounded-md bg-primary text-on-primary font-label font-semibold"
                >
                  Điền sẵn từ hồ sơ
                </button>
                <Link href="/preferences" className="px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label">
                  Quản lý hồ sơ
                </Link>
              </div>
            </section>
          )}
          <AiQuestionnaire
            form={form}
            setForm={setForm}
            step={step}
            onStepChange={setStep}
            quota={quota}
            submitting={false}
            onSubmit={handleGenerate}
          />
        </>
      )}

      {/* MODE: ITINERARY LOADING (UI-401 Split Timeline Skeleton) */}
      {mode === 'itinerary_loading' && (
        <section aria-busy="true" className="flex flex-col gap-6 tm-tab-panel">
          <div className="rounded-[24px] bg-[#103D35] text-white p-7 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[26px] text-[#E5C992] animate-spin">progress_activity</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
                  Đang dựng lịch trình chi tiết
                </span>
                <h2 className="font-headline text-xl sm:text-2xl font-bold text-white">
                  TripMate AI đang sắp xếp từng ngày & dự toán ngân sách
                </h2>
                <p className="text-sm text-[#DCEDE5] font-medium">
                  {ITINERARY_LOADING_PHASES[phaseIdx % ITINERARY_LOADING_PHASES.length]}
                </p>
                <p className="text-xs text-white/70 max-w-xl">
                  Hệ thống tự động kiểm tra khung giờ hợp lý, tính lại dự toán theo từng danh mục và lưu trực tiếp vào tài khoản của bạn.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 border border-white/20 text-xs font-label text-white shrink-0 self-start md:self-center">
              <span className="w-2 h-2 rounded-full bg-[#E5C992] animate-pulse" />
              <span className="tm-num">Bước {(phaseIdx % ITINERARY_LOADING_PHASES.length) + 1}/{ITINERARY_LOADING_PHASES.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" aria-hidden="true">
            <div className="lg:col-span-7 flex flex-col gap-3">
              {[0, 1, 2].map(i => (
                <div key={i} className="rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col gap-2.5">
                  <div className="h-4 w-36 rounded bg-[#DCEDE5]/80 animate-pulse" />
                  <div className="h-5 w-2/3 rounded bg-[#E2E8F0]/80 animate-pulse" />
                  <div className="h-3.5 w-full rounded bg-[#E2E8F0]/50 animate-pulse" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E2E8F0] p-5 flex flex-col gap-3">
              <div className="h-48 rounded-xl bg-[#DCEDE5]/50 animate-pulse" />
              <div className="h-4 w-1/2 rounded bg-[#E2E8F0]/80 animate-pulse" />
              <div className="h-3.5 w-3/4 rounded bg-[#E2E8F0]/50 animate-pulse" />
            </div>
          </div>
        </section>
      )}

      {/* MODE: RESULTS & COMPARISON */}
      {mode === 'results' && generation && (
        <>
          <AiResultsView
            generation={generation}
            selectingId={selectingId}
            onSelectOption={handleSelectOption}
            onGenerateItinerary={handleGenerateDetailedItinerary}
            generatingItinerary={mode === 'itinerary_loading'}
            existingItineraryForSelected={
              itineraries.find(
                it =>
                  it.generationId === generation.generationId &&
                  it.selectedOptionId === generation.selectedOptionId &&
                  (it.optionVersion || 1) === (generation.optionsVersion || 1)
              ) || null
            }
            quota={quota}
            chatOpen={chatOpen}
            chatScope={chatScope}
            onAskAiOption={optionId => {
              setChatScope(optionId);
              setChatOpen(true);
            }}
            onAskAiAlternative={() => {
              setChatScope('all');
              setChatOpen(true);
            }}
            onRestoreOriginalOption={handleRestoreOriginalOption}
            restoringOptionId={restoringOptionId}
            onEditPreferences={() => {
              setChatOpen(false);
              setMode('questionnaire');
              router.replace('/ai-planner');
            }}
          />
          <AiFeedbackBox generationId={generation.generationId} />

          {/* Floating "Hỏi TripMate" trigger inside AI Planner results (non-overlapping on mobile/desktop) */}
          {!chatOpen && (
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              aria-label="Mở trợ lý Hỏi TripMate"
              className="fixed bottom-20 md:bottom-6 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label text-xs sm:text-sm font-bold shadow-[0_12px_28px_-8px_rgba(16,61,53,0.55)] border border-white/15 transition-all"
            >
              <span className="material-symbols-outlined text-[19px] text-[#E5C992]" aria-hidden="true">auto_awesome</span>
              <span>Hỏi TripMate</span>
            </button>
          )}

          <TripMateChat
            key={`${user?.id || 'anon'}:${generation.generationId}`}
            open={chatOpen}
            onClose={() => setChatOpen(false)}
            scope={chatScope}
            onScopeChange={setChatScope}
            generation={generation}
            onGenerationUpdated={handleGenerationUpdatedFromChat}
            onReloadGeneration={handleReloadGenerationFromChat}
            onQuotaChanged={loadMetadata}
          />
        </>
      )}

      {/* MODE: DETAILED ITINERARY */}
      {mode === 'itinerary' && itinerary && (
        <>
          <AiItineraryView
            itinerary={itinerary}
            generation={history.find(h => h.generationId === itinerary.generationId) || generation}
            onItineraryUpdated={updated => {
              setItinerary(updated);
              setItineraries(prev => prev.map(it => (it.itineraryId === updated.itineraryId ? updated : it)));
            }}
            onQuotaChanged={loadMetadata}
            onBackToOptions={() => {
              const gen = history.find(h => h.generationId === itinerary.generationId) || generation;
              if (gen) {
                setGeneration(gen);
                setMode('results');
                router.replace(`/ai-planner?generationId=${encodeURIComponent(gen.generationId)}`);
              } else {
                getAiGeneration(itinerary.generationId)
                  .then(data => {
                    setGeneration(data);
                    setMode('results');
                    router.replace(`/ai-planner?generationId=${encodeURIComponent(itinerary.generationId)}`);
                  })
                  .catch(e => setError(errorText(e)));
              }
            }}
            onEditPreferences={() => {
              setMode('questionnaire');
              router.replace('/ai-planner');
            }}
          />
          <AiFeedbackBox itineraryId={itinerary.itineraryId} />
        </>
      )}

      {/* SAVED DETAILED ITINERARIES (0 Credit) */}
      {itineraries.length > 0 && (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 flex flex-col gap-4 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                Đã lưu sẵn • 0 AI Credit
              </span>
              <h2 className="font-headline text-lg font-bold text-[#142D29]">
                Lịch trình chi tiết AI đã tạo ({itineraries.length})
              </h2>
            </div>
            <Link
              href="/ai-history"
              className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#087F73] hover:text-[#103D35] transition-colors"
            >
              <span>Xem toàn bộ lịch sử AI</span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {itineraries.map(item => {
              const active = itinerary?.itineraryId === item.itineraryId && mode === 'itinerary';
              return (
                <button
                  key={item.itineraryId}
                  type="button"
                  onClick={() => {
                    setItinerary(item);
                    setMode('itinerary');
                    router.replace(
                      `/ai-planner?generationId=${encodeURIComponent(item.generationId)}&itineraryId=${encodeURIComponent(item.itineraryId)}`
                    );
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    active
                      ? 'border-[#103D35] bg-[#DCEDE5]/40 shadow-xs'
                      : 'border-[#E2E8F0] bg-[#F8F7F3]/50 hover:border-[#087F73]/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-headline text-sm font-bold text-[#142D29] truncate">{item.title}</strong>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCEDE5] text-[#103D35] font-label text-[11px] font-semibold shrink-0 tm-num">
                      {item.durationDays} ngày
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1.5 tm-num">
                    {item.destination} • {item.travelerCount} người • <strong className="text-[#087F73]">{money(item.estimatedTotalCost)}</strong>
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SAVED HISTORY (0 Credit) */}
      {history.length > 0 && (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 flex flex-col gap-4 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                Mở lại miễn phí (0 Credit)
              </span>
              <h2 className="font-headline text-lg font-bold text-[#142D29]">
                Các bộ 3 phương án đã tạo ({history.length})
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {history.map(item => {
              const active = generation?.generationId === item.generationId && mode === 'results';
              return (
                <button
                  key={item.generationId}
                  type="button"
                  onClick={() => {
                    setGeneration(item);
                    setChatOpen(false);
                    setChatScope('all');
                    setMode('results');
                    router.replace(`/ai-planner?generationId=${encodeURIComponent(item.generationId)}`);
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    active
                      ? 'border-[#103D35] bg-[#DCEDE5]/40 shadow-xs'
                      : 'border-[#E2E8F0] bg-[#F8F7F3]/50 hover:border-[#087F73]/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-headline text-sm font-bold text-[#142D29] truncate">{item.destination}</strong>
                    {item.selectedOptionId && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#DCEDE5] text-[#087F73] font-label text-[11px] font-semibold">
                        Đã chọn
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1.5 tm-num">
                    {item.durationDays} ngày • {item.travelerCount} người • {money(item.requestedBudget)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
