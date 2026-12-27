import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatAssistantError,
  formatRelativeTimeVi,
  getRouteContextSuggestions,
  groupConversationsByDate,
  isSafeInternalHref,
} from '../src/lib/assistant-context.js';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

test('Phase 17.1I: route-aware suggestions cover all TripMate modules and planner options', () => {
  assert.deepEqual(
    getRouteContextSuggestions({ pathname: '/app/dashboard' }),
    [
      'Tôi có chuyến đi nào sắp tới?',
      'Gợi ý điểm đến cuối tuần.',
      'Tôi cần chuẩn bị gì cho chuyến đi tiếp theo?',
    ]
  );
  assert.deepEqual(
    getRouteContextSuggestions({ pathname: '/app/ai-planner' }),
    [
      'Tạo lịch trình theo sở thích của tôi.',
      'Gợi ý chuyến đi tiết kiệm.',
      'Tôi muốn một chuyến đi thư giãn.',
    ]
  );
  assert.deepEqual(
    getRouteContextSuggestions({
      pathname: '/app/ai-planner',
      mode: 'planner',
      plannerScope: 'opt-2',
      generation: { generationId: 'g1', options: [{ optionId: 'opt-1' }, { optionId: 'opt-2' }] },
    }),
    [
      'Giảm ngân sách phương án này.',
      'Thay đổi địa điểm ăn uống.',
      'Thêm hoạt động buổi tối.',
      'Tôi muốn ít di chuyển hơn.',
    ]
  );
  assert.ok(getRouteContextSuggestions({ pathname: '/app/explore' }).includes('Gợi ý địa điểm phù hợp với tôi.'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/map' }).includes('Sắp xếp tuyến đường hợp lý.'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/stays' }).includes('So sánh những chỗ ở đã lưu.'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/budget' }).includes('Tôi còn bao nhiêu ngân sách?'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/checklist' }).includes('Tôi còn thiếu vật dụng nào?'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/community' }).includes('Hướng dẫn báo cáo bài viết.'));
  assert.ok(getRouteContextSuggestions({ pathname: '/app/settings' }).includes('Làm sao để đổi mật khẩu?'));
  assert.ok(getRouteContextSuggestions({ isGuest: true }).length === 4);
});

test('Phase 17.1I: groupConversationsByDate groups into today, yesterday, last7Days, last30Days, earlier', () => {
  const now = new Date('2026-12-23T15:00:00+07:00');
  const convs = [
    { conversationId: '1', updatedAt: '2026-12-23T10:00:00+07:00' },
    { conversationId: '2', updatedAt: '2026-12-22T18:00:00+07:00' },
    { conversationId: '3', updatedAt: '2026-12-19T09:00:00+07:00' },
    { conversationId: '4', updatedAt: '2026-12-01T09:00:00+07:00' },
    { conversationId: '5', updatedAt: '2026-11-01T09:00:00+07:00' },
  ];
  const grouped = groupConversationsByDate(convs, now);
  assert.equal(grouped.today.length, 1);
  assert.equal(grouped.yesterday.length, 1);
  assert.equal(grouped.last7Days.length, 1);
  assert.equal(grouped.last30Days.length, 1);
  assert.equal(grouped.earlier.length, 1);
  assert.equal(formatRelativeTimeVi('2026-12-23T14:55:00+07:00', now), '5 phút trước');
  assert.equal(formatRelativeTimeVi('2026-12-23T13:00:00+07:00', now), '2 giờ trước');
});

test('Phase 17.1I: formatAssistantError handles all error categories cleanly without leaking secrets', () => {
  assert.equal(formatAssistantError({ status: 401 }).kind, 'auth');
  assert.equal(formatAssistantError({ status: 403 }).kind, 'forbidden');
  assert.equal(formatAssistantError({ status: 404 }).kind, 'not_found');
  assert.equal(formatAssistantError({ status: 402, code: 'INSUFFICIENT_CREDITS' }).kind, 'credits');
  assert.equal(formatAssistantError({ status: 429 }).kind, 'rate_limit');
  assert.equal(formatAssistantError({ status: 409 }).isConflict, true);
  assert.equal(formatAssistantError({ status: 503 }).kind, 'overload');
  const secretErr = formatAssistantError({ message: 'NullPointerException AIzaSySecretKey123' });
  assert.ok(!secretErr.message.includes('AIza'));
  assert.ok(!secretErr.message.includes('Exception'));
});

test('Phase 17.1I: isSafeInternalHref only allows single-slash internal paths', () => {
  assert.equal(isSafeInternalHref('/app/trips'), true);
  assert.equal(isSafeInternalHref('//evil.com'), false);
  assert.equal(isSafeInternalHref('javascript:alert(1)'), false);
  assert.equal(isSafeInternalHref('https://example.com'), false);
});

test('Phase 17.1I: TripMateChat uses React Portal, safe Markdown (no dangerouslySetInnerHTML), and pure JSX', () => {
  const chatSrc = fs.readFileSync(path.join(SRC_ROOT, 'components/ai/TripMateChat.jsx'), 'utf8');
  const mdSrc = fs.readFileSync(path.join(SRC_ROOT, 'components/ai/AssistantMarkdown.jsx'), 'utf8');
  const ctxSrc = fs.readFileSync(path.join(SRC_ROOT, 'context/GlobalAiAssistantContext.jsx'), 'utf8');
  assert.ok(chatSrc.includes('createPortal('));
  assert.ok(!chatSrc.includes('dangerouslySetInnerHTML'));
  assert.ok(!mdSrc.includes('dangerouslySetInnerHTML'));
  assert.ok(chatSrc.includes('Hỏi TripMate bất cứ điều gì...'));
  assert.ok(chatSrc.includes('handleHeaderPointerDown'));
  assert.ok(ctxSrc.includes('handleFabPointerDown'));
});
