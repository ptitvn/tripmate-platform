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
  selectAiOption,
} from '@/services/ai-planner.service';
import AiQuestionnaire from './AiQuestionnaire';
import AiResultsView from './AiResultsView';
import AiItineraryView from './AiItineraryView';
import AiFeedbackBox from './AiFeedbackBox';
import { getTravelPreferences } from '@/services/ai-phase05.service';
import { useAuth } from '@/context/AuthContext';

const DRAFT_PREFIX = 'tripmate_ai_draft_u_';

function createInitialForm() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    origin: 'Hà Nội',
    destination: 'Đà Lạt',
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
    interests: ['Thiên nhiên', 'Ẩm thực', 'Cafe'],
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
  'Đang phân tích sở thích du lịch và các ràng buộc của bạn…',
  'Đang xây dựng 3 phương án du lịch khác biệt và cân đối ngân sách…',
  'Đang kiểm chứng cấu trúc JSON và tính toán lại chi phí VND…',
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
  const draftKey = user?.id ? `${DRAFT_PREFIX}${user.id}` : null;

  const [step, setStep] = useState(1);
  const [draftRestoredFor, setDraftRestoredFor] = useState(null);

  const [form, setForm] = useState(() => {
    const base = createInitialForm();
    if (urlDest) {
      return { ...base, destination: urlDest, undecidedDestination: false };
    }
    return base;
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
  const [error, setError] = useState('');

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

    const existing = itineraries.find(
      it => it.generationId === generation.generationId && it.selectedOptionId === optionId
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
      setError(errorText(e));
      loadMetadata();
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs">
              <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
              <span>AI Travel Planner</span>
            </span>
          </div>
          <h1 className="font-headline text-headline-md text-on-surface">
            Thiết kế 3 phương án du lịch cá nhân hóa bằng AI
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Trả lời nhanh 9 bước khảo sát để nhận 3 phương án khác biệt kèm bảng phân bổ ngân sách VND và so sánh trực quan.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-lg border border-border bg-background px-4 py-2.5 text-right">
            <p className="text-[11px] font-label uppercase text-on-surface-muted">AI Credits còn lại</p>
            <p className="font-mono text-title-lg font-bold text-primary tabular-nums">
              {quota ? `${quota.creditsRemaining} credits` : '…'}
            </p>
            {quota && (
              <p className="text-[11px] text-on-surface-muted">
                Hôm nay: {quota.dailyRequestsUsed}/{quota.dailyRequestLimit} lượt
              </p>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 flex items-start justify-between gap-3 text-on-error-container text-sm">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError('')} aria-label="Đóng thông báo lỗi" className="font-bold">
            ×
          </button>
        </div>
      )}

      {/* MODE: LOADING */}
      {mode === 'loading' && (
        <section
          aria-busy="true"
          className="rounded-xl border border-border bg-surface p-10 text-center flex flex-col items-center gap-4 shadow-sm"
        >
          <span className="w-14 h-14 rounded-2xl bg-primary-container text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[32px] animate-spin">progress_activity</span>
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">
            TripMate AI đang tạo 3 phương án du lịch cho bạn
          </h2>
          <p className="font-body text-body-md text-primary font-medium">{LOADING_PHASES[phaseIdx]}</p>
          <p className="text-xs text-on-surface-muted max-w-md">
            Hệ thống chỉ gọi 1 lượt AI duy nhất để sinh 3 phương án tóm tắt và tự tính lại toàn bộ chi phí VND phía server. Vui lòng không đóng trang.
          </p>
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

      {/* MODE: ITINERARY LOADING */}
      {mode === 'itinerary_loading' && (
        <section
          aria-busy="true"
          className="rounded-xl border border-border bg-surface p-10 text-center flex flex-col items-center gap-4 shadow-sm"
        >
          <span className="w-14 h-14 rounded-2xl bg-primary-container text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[32px] animate-spin">progress_activity</span>
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">
            TripMate AI đang xây dựng lịch trình chi tiết từng ngày
          </h2>
          <p className="font-body text-body-md text-primary font-medium">
            {ITINERARY_LOADING_PHASES[phaseIdx % ITINERARY_LOADING_PHASES.length]}
          </p>
          <p className="text-xs text-on-surface-muted max-w-md">
            Hệ thống sẽ kiểm tra khung giờ, tính lại dự toán 9 hạng mục VND bằng Java và lưu lịch trình vào Database. Vui lòng không đóng trang.
          </p>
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
                it => it.generationId === generation.generationId && it.selectedOptionId === generation.selectedOptionId
              ) || null
            }
            quota={quota}
            onEditPreferences={() => {
              setMode('questionnaire');
              router.replace('/ai-planner');
            }}
          />
          <AiFeedbackBox generationId={generation.generationId} />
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
        <section className="rounded-xl border border-border bg-surface p-gutter-lg flex flex-col gap-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">
              Lịch trình chi tiết AI đã lưu ({itineraries.length}) — Xem lại miễn phí (0 Credit)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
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
                  className={`p-3.5 rounded-lg border text-left transition-colors ${
                    active ? 'border-primary bg-secondary/60' : 'border-border bg-background hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-title text-sm text-on-surface truncate">{item.title}</strong>
                    <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary font-label text-[11px] shrink-0">
                      {item.durationDays} ngày
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-muted mt-1">
                    {item.destination} • {item.travelerCount} người • {money(item.estimatedTotalCost)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SAVED HISTORY (0 Credit) */}
      {history.length > 0 && (
        <section className="rounded-xl border border-border bg-surface p-gutter-lg flex flex-col gap-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">
              Lịch sử phương án AI đã lưu ({history.length}) — Xem lại miễn phí (0 Credit)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.map(item => {
              const active = generation?.generationId === item.generationId && mode === 'results';
              return (
                <button
                  key={item.generationId}
                  type="button"
                  onClick={() => {
                    setGeneration(item);
                    setMode('results');
                    router.replace(`/ai-planner?generationId=${encodeURIComponent(item.generationId)}`);
                  }}
                  className={`p-3.5 rounded-lg border text-left transition-colors ${
                    active ? 'border-primary bg-secondary/60' : 'border-border bg-background hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-title text-sm text-on-surface truncate">{item.destination}</strong>
                    {item.selectedOptionId && (
                      <span className="px-2 py-0.5 rounded-full bg-success-container text-success font-label text-[11px]">
                        Đã chọn
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-muted mt-1">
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
