'use client';
import { useState } from 'react';
import { errorText } from '@/lib/api';
import { submitAiFeedback } from '@/services/ai-phase05.service';

const REASONS = [
  ['HELPFUL', 'Hữu ích & sát nhu cầu'],
  ['SCHEDULE_DENSE', 'Lịch trình hơi dày'],
  ['BUDGET_ISSUE', 'Ngân sách chưa sát thực tế'],
  ['INACCURATE_PLACE', 'Địa điểm chưa chính xác'],
  ['NOT_HELPFUL', 'Chưa phù hợp sở thích'],
];

export default function AiFeedbackBox({ generationId = null, itineraryId = null }) {
  const [selectedType, setSelectedType] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  if (done) {
    return (
      <section className="rounded-xl border border-success/40 bg-success-container p-4 text-xs text-on-success-container">
        Cảm ơn bạn đã gửi phản hồi chất lượng AI. Phản hồi này giúp cải thiện prompt trong các bản cập nhật sau và không tự động thay đổi hồ sơ cá nhân của bạn.
      </section>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedType || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await submitAiFeedback({
        generationId,
        itineraryId,
        feedbackType: selectedType,
        rating: selectedType === 'HELPFUL' ? 5 : 2,
        reason: REASONS.find(([k]) => k === selectedType)?.[1] || '',
        comment: comment.trim() || null,
      });
      setDone(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col gap-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="font-title text-sm text-on-surface">Đánh giá chất lượng kết quả AI (Tùy chọn)</strong>
        <span className="text-on-surface-muted">0 AI Credit</span>
      </div>
      {error && <p className="text-error">{error}</p>}
      <div className="flex flex-wrap gap-1.5">
        {REASONS.map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => setSelectedType(code)}
            className={`px-3 py-1.5 rounded-full border transition-colors ${
              selectedType === code
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border bg-background text-on-surface hover:border-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {selectedType && (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Nhận xét thêm (tùy chọn)…"
            className="flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-1.5 rounded-md bg-primary text-on-primary font-label font-semibold disabled:opacity-50"
          >
            {submitting ? 'Đang gửi…' : 'Gửi phản hồi'}
          </button>
        </form>
      )}
    </section>
  );
}
