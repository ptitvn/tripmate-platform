'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatRelativeTimeVi, groupConversationsByDate } from '@/lib/assistant-context';
import styles from './GlobalAiAssistant.module.css';

export default function AssistantHistoryPanel({
  conversations = [],
  activeConvId = null,
  loading = false,
  error = null,
  onRetry,
  onSelect,
  onNewConversation,
  onRename,
  onDelete,
  onBack,
  onClosePanel,
  onHeaderPointerDown,
  onHeaderDoubleClick,
  isDragging = false,
}) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [renameError, setRenameError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [menuState, setMenuState] = useState(null); // { conv, top, left }
  const renameInputRef = useRef(null);

  // 300ms debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  // Select text automatically when opening inline rename
  useEffect(() => {
    if (editingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingId]);

  // Close floating menu on outside click or ESC
  useEffect(() => {
    if (!menuState) return undefined;
    const handleOutside = e => {
      if (e.target.closest?.('[data-history-menu="true"]')) return;
      setMenuState(null);
    };
    const handleEsc = e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setMenuState(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc, true);
    };
  }, [menuState]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      c =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.previewText || '').toLowerCase().includes(q)
    );
  }, [conversations, debouncedSearch]);

  const grouped = useMemo(() => groupConversationsByDate(filtered), [filtered]);

  const sections = [
    { key: 'today', label: 'Hôm nay', items: grouped.today },
    { key: 'yesterday', label: 'Hôm qua', items: grouped.yesterday },
    { key: 'last7Days', label: '7 ngày qua', items: grouped.last7Days },
    { key: 'last30Days', label: '30 ngày qua', items: grouped.last30Days },
    { key: 'earlier', label: 'Trước đó', items: grouped.earlier },
  ].filter(sec => sec.items.length > 0);

  async function handleSaveRename(convId) {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setRenameError('Vui lòng nhập tiêu đề cuộc trò chuyện.');
      return;
    }
    if (busyId) return;
    setRenameError('');
    setBusyId(convId);
    try {
      await onRename(convId, trimmed);
      setEditingId(null);
      setEditingTitle('');
    } catch {
      setRenameError('Không thể đổi tên lúc này. Vui lòng thử lại.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || busyId) return;
    const convId = deleteTarget.conversationId;
    setBusyId(convId);
    try {
      await onDelete(convId);
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  function openMenu(e, conv) {
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 196;
    const left = Math.min(window.innerWidth - menuWidth - 12, Math.max(12, rect.right - menuWidth));
    const top = Math.min(window.innerHeight - 110, rect.bottom + 6);
    setMenuState({ conv, top, left });
  }

  return (
    <div className={styles.historyPanel} role="region" aria-label="Lịch sử trò chuyện">
      {/* Single 72px History Header */}
      <header
        className={`${styles.historyHeader} ${onHeaderPointerDown ? styles.headerDraggable : ''} ${isDragging ? styles.headerDragging : ''}`}
        onPointerDown={onHeaderPointerDown}
        onDoubleClick={onHeaderDoubleClick}
        title={onHeaderPointerDown ? 'Giữ chuột để di chuyển khung AI (nhấp đúp để đặt lại vị trí)' : undefined}
      >
        <div className={styles.historyHeaderLeft}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onBack}
            aria-label="Quay lại"
            title="Quay lại"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <h2 className={styles.historyHeaderTitle}>Lịch sử trò chuyện</h2>
        </div>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onClosePanel}
          aria-label="Đóng"
          title="Đóng"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </header>

      {/* Fixed Search & New Conversation Button */}
      <div className={styles.historyControls}>
        <div className={styles.historySearchBox}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            className={styles.historySearchInput}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm kiếm cuộc trò chuyện..."
            aria-label="Tìm kiếm cuộc trò chuyện"
          />
          {search && (
            <button
              type="button"
              className={styles.historyClearBtn}
              aria-label="Xóa từ khóa"
              onClick={() => {
                setSearch('');
                setDebouncedSearch('');
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>

        <button
          type="button"
          className={styles.historyNewConvBtn}
          onClick={onNewConversation}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          <span>Cuộc trò chuyện mới</span>
        </button>
      </div>

      {/* Scrollable History List / States */}
      <div className={styles.historyList}>
        {loading ? (
          <div>
            {[0, 1, 2, 3].map(idx => (
              <div key={idx} className={styles.skeletonItem} aria-hidden="true">
                <div className={styles.skeletonCircle} />
                <div className={styles.skeletonLines}>
                  <div className={styles.skeletonLine} style={{ width: '58%' }} />
                  <div className={styles.skeletonLine} style={{ width: '88%' }} />
                  <div className={styles.skeletonLine} style={{ width: '32%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className={styles.historyStateBox} role="alert">
            <div className={styles.historyStateIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <h3 className={styles.historyStateTitle}>Không thể tải lịch sử</h3>
            <p className={styles.historyStateDesc}>{error}</p>
            {onRetry && (
              <button type="button" className={styles.historyStateBtn} onClick={onRetry}>
                Thử lại
              </button>
            )}
          </div>
        ) : conversations.length === 0 ? (
          <div className={styles.historyStateBox}>
            <div className={styles.historyStateIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h3 className={styles.historyStateTitle}>Chưa có cuộc trò chuyện nào</h3>
            <p className={styles.historyStateDesc}>Bắt đầu trò chuyện cùng TripMate AI.</p>
            <button type="button" className={styles.historyStateBtn} onClick={onNewConversation}>
              Bắt đầu trò chuyện
            </button>
          </div>
        ) : sections.length === 0 ? (
          <div className={styles.historyStateBox}>
            <div className={styles.historyStateIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h3 className={styles.historyStateTitle}>Không tìm thấy cuộc trò chuyện phù hợp.</h3>
            <button
              type="button"
              className={styles.historyStateBtn}
              onClick={() => {
                setSearch('');
                setDebouncedSearch('');
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          sections.map(sec => (
            <div key={sec.key} className={styles.historyGroup}>
              <div className={styles.historyGroupLabel}>{sec.label}</div>
              {sec.items.map(c => {
                const isActive = activeConvId === c.conversationId;
                const isEditing = editingId === c.conversationId;

                return (
                  <div
                    key={c.conversationId}
                    className={`${styles.conversationItem} ${isActive ? styles.conversationItemActive : ''}`}
                  >
                    {isEditing ? (
                      <div className={styles.renameBox}>
                        <input
                          ref={renameInputRef}
                          type="text"
                          maxLength={180}
                          value={editingTitle}
                          onChange={e => {
                            setEditingTitle(e.target.value);
                            if (renameError) setRenameError('');
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveRename(c.conversationId);
                            }
                            if (e.key === 'Escape') {
                              e.preventDefault();
                              e.stopPropagation();
                              setEditingId(null);
                              setEditingTitle('');
                              setRenameError('');
                            }
                          }}
                          className={styles.renameInput}
                          aria-label="Nhập tên mới cho cuộc trò chuyện"
                        />
                        {renameError && <p className={styles.renameError}>{renameError}</p>}
                        <div className={styles.renameActions}>
                          <button
                            type="button"
                            className={styles.renameCancelBtn}
                            onClick={() => {
                              setEditingId(null);
                              setEditingTitle('');
                              setRenameError('');
                            }}
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            disabled={busyId === c.conversationId}
                            className={styles.renameSaveBtn}
                            onClick={() => handleSaveRename(c.conversationId)}
                          >
                            {busyId === c.conversationId ? 'Đang lưu...' : 'Lưu'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.conversationOpenBtn}
                          onClick={() => onSelect(c)}
                        >
                          <span className={styles.conversationIconBox} aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                          </span>
                          <span className={styles.conversationContent}>
                            <span className={styles.conversationTitle}>
                              {c.title || 'Cuộc trò chuyện'}
                            </span>
                            {c.previewText && (
                              <span className={styles.conversationPreview}>
                                {c.previewText.replace(/[*_`#]/g, '')}
                              </span>
                            )}
                            <span className={`${styles.conversationTime} tm-num`}>
                              {formatRelativeTimeVi(c.updatedAt)}
                            </span>
                          </span>
                        </button>

                        <button
                          type="button"
                          className={styles.moreMenuBtn}
                          aria-label={`Tùy chọn cho ${c.title || 'cuộc trò chuyện'}`}
                          title="Tùy chọn"
                          data-history-menu="true"
                          onClick={e => {
                            e.stopPropagation();
                            openMenu(e, c);
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <circle cx="12" cy="12" r="1" />
                            <circle cx="19" cy="12" r="1" />
                            <circle cx="5" cy="12" r="1" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Floating Portal Three-Dot Menu (never clipped by list overflow) */}
      {menuState &&
        createPortal(
          <div
            className={styles.actionMenuPortal}
            style={{ top: `${menuState.top}px`, left: `${menuState.left}px` }}
            role="menu"
            data-history-menu="true"
          >
            <button
              type="button"
              role="menuitem"
              className={styles.actionMenuItem}
              onClick={() => {
                const target = menuState.conv;
                setMenuState(null);
                setRenameError('');
                setEditingId(target.conversationId);
                setEditingTitle(target.title || '');
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <span>Đổi tên</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={`${styles.actionMenuItem} ${styles.actionMenuItemDanger}`}
              onClick={() => {
                const target = menuState.conv;
                setMenuState(null);
                setDeleteTarget(target);
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
              <span>Xóa cuộc trò chuyện</span>
            </button>
          </div>,
          document.body
        )}

      {/* Styled Delete Confirmation Modal */}
      {deleteTarget &&
        createPortal(
          <div
            className={styles.confirmModalOverlay}
            role="presentation"
            onClick={() => {
              if (!busyId) setDeleteTarget(null);
            }}
          >
            <div
              className={styles.confirmModalDialog}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="del-conv-title"
              onClick={e => e.stopPropagation()}
            >
              <h3 id="del-conv-title" className={styles.confirmModalTitle}>
                Xóa cuộc trò chuyện?
              </h3>
              <p className={styles.confirmModalDesc}>
                Bạn có chắc muốn xóa cuộc trò chuyện này?
              </p>
              <div className={styles.confirmModalConvName}>
                {deleteTarget.title || 'Cuộc trò chuyện'}
              </div>
              <p className={styles.confirmModalNote}>Hành động này không thể hoàn tác.</p>
              <div className={styles.confirmModalActions}>
                <button
                  type="button"
                  className={styles.modalCancelBtn}
                  disabled={Boolean(busyId)}
                  onClick={() => setDeleteTarget(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className={styles.modalDeleteBtn}
                  disabled={Boolean(busyId)}
                  onClick={handleConfirmDelete}
                >
                  {busyId ? 'Đang xóa...' : 'Xóa cuộc trò chuyện'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
