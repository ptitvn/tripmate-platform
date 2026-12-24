import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getRequiredAdminApisForTab,
  translateAuditAction,
  translateViolationCategory,
  VIOLATION_CATEGORIES,
} from '../src/lib/admin-navigation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');

test('Phase 17.1C: all 9 official violation categories are defined and localized in Vietnamese', () => {
  assert.equal(VIOLATION_CATEGORIES.length, 9);
  const codes = VIOLATION_CATEGORIES.map((c) => c.code);
  assert.deepEqual(codes, [
    'SPAM_ADS',
    'SCAM_FRAUD',
    'MISLEADING_INFO',
    'INAPPROPRIATE_CONTENT',
    'OFFENSIVE_LANGUAGE',
    'COPYRIGHT_VIOLATION',
    'PRIVACY_VIOLATION',
    'DANGEROUS_CONTENT',
    'OTHER',
  ]);
  assert.equal(translateViolationCategory('SPAM_ADS'), 'Spam hoặc quảng cáo');
  assert.equal(translateViolationCategory('SCAM_FRAUD'), 'Lừa đảo');
  assert.equal(translateViolationCategory('DANGEROUS_CONTENT'), 'Nội dung nguy hiểm');
  assert.equal(translateViolationCategory('COPYRIGHT_VIOLATION'), 'Vi phạm bản quyền');
});

test('Phase 17.1C: moderation audit action codes translate to clear Vietnamese descriptions', () => {
  assert.equal(translateAuditAction('MODERATION_MARK_REVIEWING'), 'Chuyển báo cáo sang trạng thái Đang xem xét');
  assert.equal(translateAuditAction('MODERATION_DISMISS_REPORTS'), 'Bác bỏ báo cáo vi phạm cộng đồng');
  assert.equal(translateAuditAction('MODERATION_WARN_AUTHOR'), 'Cảnh cáo tác giả bài viết cộng đồng');
  assert.equal(translateAuditAction('MODERATION_HIDE_POST'), 'Tạm ẩn bài viết cộng đồng vi phạm');
  assert.equal(translateAuditAction('MODERATION_REMOVE_POST'), 'Gỡ bài viết cộng đồng vi phạm');
  assert.equal(translateAuditAction('MODERATION_RESTORE_POST'), 'Khôi phục hiển thị bài viết cộng đồng');
  assert.deepEqual(getRequiredAdminApisForTab('moderation'), ['moderationStats', 'moderationQueue']);
});

test('Phase 17.1C: legacy hardcoded moderation reason is removed and dedicated module owns all 7 tabs & 6 actions', () => {
  const adminPage = fs.readFileSync(path.join(SRC_DIR, 'app/admin/page.jsx'), 'utf8');
  const modComp = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminCommunityModeration.jsx'), 'utf8');
  const userComp = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminUserManagement.jsx'), 'utf8');

  assert.equal(adminPage.includes('Xử lý từ Admin Console:'), false);
  assert.equal(modComp.includes('Xử lý từ Admin Console:'), false);

  for (const tabId of ['ALL_REPORTS', 'PENDING', 'REVIEWING', 'RESOLVED', 'DISMISSED', 'HIDDEN_POSTS', 'ALL_POSTS']) {
    assert.equal(modComp.includes(tabId), true, `Missing queue tab ${tabId}`);
  }
  for (const act of ['MARK_REVIEWING', 'DISMISS_REPORTS', 'WARN_AUTHOR', 'HIDE_POST', 'REMOVE_POST', 'RESTORE_POST']) {
    assert.equal(modComp.includes(act), true, `Missing workflow action ${act}`);
  }

  // Author account management deep-link (Section 05.7)
  assert.equal(modComp.includes('/admin?tab=users&userId='), true);
  assert.equal(userComp.includes("searchParams.get('userId')"), true);
});
