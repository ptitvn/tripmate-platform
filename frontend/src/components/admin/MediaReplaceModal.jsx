'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorText } from '@/lib/api';
import { fetchCsrfHeader } from '@/lib/csrf';
import {
  formatFileSize,
  getImageSourceLabel,
  getImageStatusLabel,
  resolveTravelImage,
} from '@/lib/travel-images';

const ASPECT_OPTIONS = [
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
  { key: '4:3', label: '4:3', ratio: 4 / 3 },
  { key: '1:1', label: '1:1', ratio: 1 },
];

const STATUS_BADGE = {
  VERIFIED: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  IMPORTED_CANDIDATE: 'bg-amber-50 text-amber-800 border-amber-200',
  CANDIDATE_IMPORTED: 'bg-amber-50 text-amber-800 border-amber-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  BROKEN: 'bg-red-50 text-red-700 border-red-200',
  MISSING: 'bg-slate-100 text-slate-600 border-slate-200',
};

const ACTION_LABELS = {
  UPLOAD_COVER: 'Tải lên làm ảnh bìa',
  UPLOAD_GALLERY: 'Thêm ảnh vào thư viện',
  WIKIMEDIA_SELECT_COVER: 'Chọn ảnh Wikimedia làm bìa',
  WIKIMEDIA_ADD_GALLERY: 'Thêm ảnh Wikimedia vào thư viện',
  SET_COVER: 'Đặt làm ảnh bìa',
  VERIFY: 'Cập nhật kiểm duyệt',
  UPDATE_META: 'Chỉnh sửa thông tin ảnh',
  REORDER: 'Sắp xếp thứ tự thư viện',
  SOFT_DELETE: 'Đưa ảnh vào lưu trữ',
  RESTORE: 'Khôi phục ảnh',
};

function renderCroppedBlob(imgEl, rotationDeg, aspectRatio, outputMime = 'image/jpeg') {
  return new Promise((resolve, reject) => {
    try {
      const natW = imgEl.naturalWidth;
      const natH = imgEl.naturalHeight;
      const swapped = rotationDeg % 180 !== 0;
      const rotW = swapped ? natH : natW;
      const rotH = swapped ? natW : natH;

      let cropW = rotW;
      let cropH = rotH;
      if (aspectRatio) {
        if (rotW / rotH > aspectRatio) {
          cropW = Math.round(rotH * aspectRatio);
        } else {
          cropH = Math.round(rotW / aspectRatio);
        }
      }

      const maxEdge = 1800;
      const scale = Math.min(1, maxEdge / Math.max(cropW, cropH));
      const outW = Math.max(1, Math.round(cropW * scale));
      const outH = Math.max(1, Math.round(cropH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.drawImage(
        imgEl,
        -Math.round((natW * scale) / 2),
        -Math.round((natH * scale) / 2),
        Math.round(natW * scale),
        Math.round(natH * scale)
      );
      canvas.toBlob(
        blob => (blob ? resolve({ blob, width: outW, height: outH }) : reject(new Error('Không thể xử lý ảnh.'))),
        outputMime,
        0.88
      );
    } catch (err) {
      reject(err);
    }
  });
}

export default function MediaReplaceModal({
  destination,
  initialTab = 'upload',
  onClose,
  onSaved,
}) {
  const [tab, setTab] = useState(initialTab);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Current live destination gallery & history
  const [destImages, setDestImages] = useState(destination?.images || []);
  const [history, setHistory] = useState([]);
  const [currentCoverUrl, setCurrentCoverUrl] = useState(destination?.coverImageUrl || '');

  // TAB 1: Upload from computer
  const fileInputRef = useRef(null);
  const previewImgRef = useRef(null);
  const xhrRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState('');
  const [rotation, setRotation] = useState(0);
  const [aspectKey, setAspectKey] = useState('16:9');
  const [setAsCover, setSetAsCover] = useState(true);
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [meta, setMeta] = useState({
    altText: destination?.name || '',
    description: '',
    author: '',
    license: 'Admin Upload / Owned',
    sourceUrl: '',
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadConflict, setUploadConflict] = useState('');

  // TAB 2: Wikimedia Commons search
  const [wikiQuery, setWikiQuery] = useState(`${destination?.name || ''} ${destination?.province || ''}`.trim());
  const [wikiResults, setWikiResults] = useState([]);
  const [wikiState, setWikiState] = useState({ status: 'IDLE', message: '' });
  const [wikiSearching, setWikiSearching] = useState(false);
  const [zoomedCand, setZoomedCand] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // TAB 3: Global library
  const [libraryQuery, setLibraryQuery] = useState('');
  const [libraryItems, setLibraryItems] = useState([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [selectedLibraryItem, setSelectedLibraryItem] = useState(null);

  // TAB 4: Edit image metadata inline
  const [editingMetaImg, setEditingMetaImg] = useState(null);

  const currentResolved = resolveTravelImage({
    slug: destination?.slug,
    name: destination?.name,
    province: destination?.province,
    imageUrl: currentCoverUrl,
  });

  const destId = destination?.destinationId;

  const refreshDestinationImages = useCallback(async () => {
    if (!destId) return;
    try {
      const [imgRes, histRes] = await Promise.all([
        api(`/admin/destinations/images/destination/${destId}`),
        api(`/admin/destinations/images/destination/${destId}/history`),
      ]);
      const list = Array.isArray(imgRes?.data) ? imgRes.data : [];
      setDestImages(list);
      const cover = list.find(i => !i.deleted && i.cover);
      if (cover) setCurrentCoverUrl(cover.imageUrl);
      setHistory(Array.isArray(histRes?.data) ? histRes.data : []);
    } catch {
      // Keep existing state if background refresh fails
    }
  }, [destId]);

  useEffect(() => {
    const t = setTimeout(() => {
      refreshDestinationImages();
    }, 0);
    return () => clearTimeout(t);
  }, [refreshDestinationImages]);

  useEffect(() => {
    if (tab !== 'library') return undefined;
    let active = true;
    const t = setTimeout(() => {
      setLibraryLoading(true);
      api(`/admin/destinations/images?includeDeleted=false&q=${encodeURIComponent(libraryQuery.trim())}`)
        .then(res => {
          if (active) setLibraryItems(Array.isArray(res?.data) ? res.data : []);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLibraryLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [tab, libraryQuery]);

  useEffect(() => {
    return () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
      if (xhrRef.current) xhrRef.current.abort();
    };
  }, [previewObjectUrl]);

  function handlePickedFile(file) {
    setError('');
    setNotice('');
    setUploadConflict('');
    setAllowDuplicate(false);
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Chỉ hỗ trợ định dạng ảnh JPG, JPEG, PNG hoặc WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Dung lượng tệp vượt quá giới hạn 10 MB.');
      return;
    }
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setSelectedFile(file);
    setPreviewObjectUrl(URL.createObjectURL(file));
    setRotation(0);
    setUploadProgress(0);
  }

  async function handleUploadSubmit(forceDup = false) {
    if (!selectedFile) {
      setError('Vui lòng chọn tệp ảnh từ máy tính trước.');
      return;
    }
    setBusy(true);
    setUploading(true);
    setError('');
    setNotice('');
    setUploadConflict('');
    setUploadProgress(5);

    try {
      let uploadBlob = selectedFile;
      let uploadName = selectedFile.name;

      // Apply client-side crop/rotate when preview image is ready (for JPG/PNG/WebP canvas re-render)
      const ratioObj = ASPECT_OPTIONS.find(a => a.key === aspectKey);
      if (previewImgRef.current && previewImgRef.current.naturalWidth > 0) {
        const mime = selectedFile.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const out = await renderCroppedBlob(previewImgRef.current, rotation, ratioObj?.ratio, mime);
        uploadBlob = out.blob;
        uploadName = selectedFile.name.replace(/\.[^.]+$/, '') + (mime === 'image/png' ? '.png' : '.jpg');
      }

      const formData = new FormData();
      formData.append('file', uploadBlob, uploadName);

      const csrf = await fetchCsrfHeader();
      const params = new URLSearchParams({
        setAsCover: String(setAsCover),
        allowDuplicate: String(forceDup || allowDuplicate),
      });
      if (meta.altText.trim()) params.set('altText', meta.altText.trim());
      if (meta.description.trim()) params.set('description', meta.description.trim());
      if (meta.author.trim()) params.set('author', meta.author.trim());
      if (meta.license.trim()) params.set('license', meta.license.trim());
      if (meta.sourceUrl.trim()) params.set('sourceUrl', meta.sourceUrl.trim());

      const resData = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open('POST', `/api/admin/destinations/images/${destination.destinationId}/upload?${params.toString()}`, true);
        xhr.withCredentials = true;
        xhr.setRequestHeader(csrf.headerName, csrf.token);
        xhr.upload.onprogress = evt => {
          if (evt.lengthComputable) {
            setUploadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 95)));
          }
        };
        xhr.onload = () => {
          xhrRef.current = null;
          let json = null;
          try {
            json = JSON.parse(xhr.responseText || '{}');
          } catch {}
          if (xhr.status >= 200 && xhr.status < 300) {
            setUploadProgress(100);
            resolve(json);
          } else {
            const msg = json?.message || `Tải ảnh thất bại (HTTP ${xhr.status}).`;
            const e = new Error(msg);
            e.status = xhr.status;
            reject(e);
          }
        };
        xhr.onerror = () => {
          xhrRef.current = null;
          reject(new Error('Lỗi kết nối mạng khi tải ảnh lên máy chủ.'));
        };
        xhr.onabort = () => {
          xhrRef.current = null;
          reject(new Error('Đã hủy tải ảnh lên.'));
        };
        xhr.send(formData);
      });

      const newCover = resData?.data?.destinationCoverUrl;
      if (newCover) setCurrentCoverUrl(newCover);
      setNotice(resData?.message || 'Đã tải ảnh lên thành công.');
      setSelectedFile(null);
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        setPreviewObjectUrl('');
      }
      await refreshDestinationImages();
      if (onSaved) onSaved(newCover);
    } catch (err) {
      if (err?.status === 409) {
        setUploadConflict(err.message);
      } else {
        setError(err?.message || 'Không thể tải ảnh lên.');
      }
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleSearchWikimedia(e) {
    e?.preventDefault();
    if (!wikiQuery.trim()) return;
    setWikiSearching(true);
    setError('');
    setWikiState({ status: 'LOADING', message: '' });
    try {
      const res = await api(`/admin/destinations/images/candidates?q=${encodeURIComponent(wikiQuery.trim())}&limit=12`);
      const items = Array.isArray(res?.data) ? res.data : [];
      setWikiResults(items);
      setWikiState({
        status: items.length > 0 ? 'OK' : 'NO_RESULTS',
        message: res?.message || (items.length ? `Tìm thấy ${items.length} ảnh ứng viên.` : 'Không tìm thấy kết quả phù hợp.'),
      });
    } catch (err) {
      setWikiResults([]);
      const status = err?.status || 0;
      const code = status === 429 ? 'RATE_LIMITED' : status === 504 ? 'TIMEOUT' : 'ERROR';
      setWikiState({ status: code, message: errorText(err) });
      setError(errorText(err));
    } finally {
      setWikiSearching(false);
    }
  }

  async function handleSaveWikimedia(cand, asCover) {
    setBusy(true);
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const res = await api(`/admin/destinations/images/${destination.destinationId}/select`, {
        method: 'POST',
        body: JSON.stringify({
          imageUrl: cand.previewUrl,
          sourceUrl: cand.sourceUrl,
          author: cand.author,
          license: cand.license,
          licenseUrl: cand.licenseUrl,
          attribution: cand.attribution,
          imageHash: cand.sha1,
          width: cand.width,
          height: cand.height,
          setAsCover: asCover,
          altText: destination?.name || '',
          expectedCoverUrl: asCover ? currentCoverUrl : undefined,
        }),
      });
      if (asCover) setCurrentCoverUrl(cand.previewUrl);
      setSelectedCandidate(null);
      setNotice(res?.message || (asCover ? 'Đã cập nhật ảnh bìa Wikimedia.' : 'Đã thêm ảnh vào thư viện.'));
      await refreshDestinationImages();
      if (onSaved) onSaved(asCover ? cand.previewUrl : currentCoverUrl);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleReuseLibraryImage(item, asCover = true) {
    setBusy(true);
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const res = await api(`/admin/destinations/images/${destination.destinationId}/select`, {
        method: 'POST',
        body: JSON.stringify({
          imageUrl: item.imageUrl,
          sourceUrl: item.sourceUrl,
          author: item.author,
          license: item.license,
          licenseUrl: item.licenseUrl,
          attribution: item.attribution,
          imageHash: item.imageHash,
          width: item.width,
          height: item.height,
          setAsCover: asCover,
          altText: item.altText || destination?.name || '',
          description: item.description || '',
          expectedCoverUrl: asCover ? currentCoverUrl : undefined,
        }),
      });
      if (asCover) setCurrentCoverUrl(item.imageUrl);
      setSelectedLibraryItem(null);
      setNotice(res?.message || 'Đã cập nhật ảnh từ thư viện.');
      await refreshDestinationImages();
      if (onSaved) onSaved(asCover ? item.imageUrl : currentCoverUrl);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleSetCover(imageId) {
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      const res = await api(`/admin/destinations/images/${imageId}/set-cover`, { method: 'POST' });
      if (res?.data?.imageUrl) setCurrentCoverUrl(res.data.imageUrl);
      setNotice(res?.message || 'Đã đặt làm ảnh bìa.');
      await refreshDestinationImages();
      if (onSaved) onSaved(res?.data?.imageUrl);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleVerify(imageId, status) {
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      const res = await api(`/admin/destinations/images/${imageId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus: status }),
      });
      setNotice(res?.message || 'Đã cập nhật trạng thái kiểm duyệt.');
      await refreshDestinationImages();
      if (onSaved) onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleDelete(img) {
    const activeOthers = destImages.filter(i => !i.deleted && i.id !== img.id);
    const msg = img.cover && activeOthers.length > 0
      ? 'Ảnh này đang là ảnh bìa. Hệ thống sẽ tự chuyển ảnh bìa sang ảnh kế tiếp và lưu trữ ảnh này (có thể khôi phục). Tiếp tục?'
      : img.cover
        ? 'Đây là ảnh duy nhất còn lại. Xóa mềm sẽ chuyển địa điểm sang trạng thái chưa có ảnh cho tới khi bạn chọn/khôi phục ảnh mới. Tiếp tục?'
        : 'Đưa ảnh này vào lưu trữ? (Bạn có thể khôi phục bất cứ lúc nào.)';
    if (!window.confirm(msg)) return;
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      const replacementParam = img.cover && activeOthers.length > 0 ? `?replacementCoverImageId=${activeOthers[0].id}` : '';
      const res = await api(`/admin/destinations/images/${img.id}${replacementParam}`, { method: 'DELETE' });
      setNotice(res?.message || 'Đã đưa ảnh vào lưu trữ.');
      await refreshDestinationImages();
      if (onSaved) onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleRestore(imageId, asCover = false) {
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      const res = await api(`/admin/destinations/images/${imageId}/restore?setAsCover=${asCover}`, { method: 'POST' });
      if (res?.data?.cover) setCurrentCoverUrl(res.data.imageUrl);
      setNotice(res?.message || 'Đã khôi phục ảnh.');
      await refreshDestinationImages();
      if (onSaved) onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleMoveOrder(idx, dir) {
    const active = destImages.filter(i => !i.deleted);
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= active.length) return;
    const copy = [...active];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      await api(`/admin/destinations/images/destination/${destination.destinationId}/reorder`, {
        method: 'PUT',
        body: JSON.stringify({ orderedImageIds: copy.map(i => i.id) }),
      });
      await refreshDestinationImages();
      setNotice('Đã cập nhật thứ tự thư viện ảnh.');
      if (onSaved) onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  async function handleSaveMetaEdit(e) {
    e.preventDefault();
    if (!editingMetaImg) return;
    setBusy(true);
    setUploading(true);
    setError('');
    try {
      await api(`/admin/destinations/images/${editingMetaImg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          altText: editingMetaImg.altText || '',
          description: editingMetaImg.description || '',
          author: editingMetaImg.author || '',
          license: editingMetaImg.license || '',
          sourceUrl: editingMetaImg.sourceUrl || '',
          verificationStatus: editingMetaImg.verificationStatus,
          expectedVersion: editingMetaImg.version,
        }),
      });
      setEditingMetaImg(null);
      setNotice('Đã cập nhật thông tin ảnh.');
      await refreshDestinationImages();
      if (onSaved) onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
      setUploading(false);
    }
  }

  const activeImages = destImages.filter(i => !i.deleted);
  const deletedImages = destImages.filter(i => i.deleted);

  const nextPreviewUrl =
    tab === 'upload' && previewObjectUrl
      ? previewObjectUrl
      : tab === 'wikimedia' && selectedCandidate
        ? selectedCandidate.previewUrl
        : tab === 'library' && selectedLibraryItem
          ? selectedLibraryItem.imageUrl
          : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Quản lý ảnh — ${destination?.name}`}
    >
      <div className="w-full max-w-[1040px] max-h-[92vh] rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3 bg-[#F8F7F3]">
          <div className="min-w-0">
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
              Địa điểm #{destination?.destinationId} · {destination?.province}
            </p>
            <h2 className="font-headline text-lg font-bold text-[#102F43] truncate">
              {destination?.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#E6F7F7]/50 text-[#102F43] flex items-center justify-center text-lg"
            aria-label="Đóng cửa sổ"
          >
            ×
          </button>
        </div>

        {/* Before / After Strip */}
        <div className="px-5 py-3 border-b border-[#E2E8F0] bg-white grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-3">
            <img
              src={currentResolved.url}
              alt="Ảnh hiện tại"
              className="w-20 h-14 rounded-lg object-cover border border-[#E2E8F0] bg-[#F8F7F3] shrink-0"
            />
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase text-[#64748B]">Ảnh hiện tại</span>
              <p className="font-medium text-[#102F43] truncate">{getImageSourceLabel('', currentCoverUrl)}</p>
              <p className="text-[11px] text-[#64748B] truncate">{currentResolved.license || 'Chưa có thông tin'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {nextPreviewUrl ? (
              <img
                src={nextPreviewUrl}
                alt="Ảnh mới xem trước"
                className="w-20 h-14 rounded-lg object-cover border-2 border-[#007F7B] bg-[#F8F7F3] shrink-0"
                style={tab === 'upload' ? { transform: `rotate(${rotation}deg)` } : undefined}
              />
            ) : (
              <div className="w-20 h-14 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F7F3] flex items-center justify-center text-[10px] text-[#64748B] shrink-0">
                Chưa chọn
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase text-[#007F7B]">Ảnh mới (xem trước)</span>
              <p className="font-medium text-[#102F43] truncate">
                {selectedFile
                  ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                  : selectedCandidate
                    ? selectedCandidate.license
                    : selectedLibraryItem
                      ? `Ảnh #${selectedLibraryItem.id}`
                      : 'Chọn ảnh ở các tab bên dưới'}
              </p>
              {tab === 'upload' && selectedFile && (
                <p className="text-[11px] text-[#64748B]">Xoay {rotation}° · Tỷ lệ {aspectKey}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-[#E2E8F0] flex flex-wrap gap-1.5 bg-white">
          {[
            ['upload', 'Tải ảnh từ máy tính'],
            ['wikimedia', 'Tìm ảnh Wikimedia Commons'],
            ['library', 'Thư viện ảnh'],
            ['gallery', `Thư viện địa điểm (${activeImages.length}) & Lịch sử`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setError('');
                setNotice('');
              }}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-label font-semibold border-b-2 transition-colors ${
                tab === key
                  ? 'border-[#007F7B] text-[#0B253B] bg-[#E6F7F7]/35'
                  : 'border-transparent text-[#64748B] hover:text-[#102F43]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {notice && (
            <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/55 px-3.5 py-2.5 text-xs text-[#0B253B] font-medium">
              {notice}
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}
          {uploadConflict && (
            <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
              <span>{uploadConflict}</span>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setAllowDuplicate(true);
                  handleUploadSubmit(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
              >
                Vẫn tải lên
              </button>
            </div>
          )}

          {/* TAB 1: UPLOAD */}
          {tab === 'upload' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => {
                    e.preventDefault();
                    setDragOver(false);
                    handlePickedFile(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                    dragOver ? 'border-[#007F7B] bg-[#E6F7F7]/35' : 'border-[#CBD5E1] bg-[#F8F7F3] hover:border-[#007F7B]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={e => handlePickedFile(e.target.files?.[0])}
                  />
                  {previewObjectUrl ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-full max-h-[260px] overflow-hidden rounded-xl bg-black/5 flex items-center justify-center">
                        <img
                          ref={previewImgRef}
                          src={previewObjectUrl}
                          alt="Xem trước ảnh tải lên"
                          className="max-h-[250px] object-contain transition-transform"
                          style={{ transform: `rotate(${rotation}deg)` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#64748B]">
                        {selectedFile?.name} · {formatFileSize(selectedFile?.size)} — Nhấn để đổi tệp khác
                      </p>
                    </div>
                  ) : (
                    <div className="py-6 flex flex-col items-center gap-2">
                      <span className="material-symbols-outlined text-4xl text-[#007F7B]" aria-hidden="true">cloud_upload</span>
                      <p className="font-semibold text-sm text-[#102F43]">Kéo thả ảnh vào đây hoặc nhấn để chọn từ máy tính</p>
                      <p className="text-[11px] text-[#64748B]">Hỗ trợ JPG, JPEG, PNG, WebP · Tối đa 10 MB · Tự động xóa metadata riêng tư & tạo thumbnail</p>
                    </div>
                  )}
                </div>

                {previewObjectUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8F7F3] rounded-xl p-2.5 border border-[#E2E8F0]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#64748B] font-semibold mr-1">Tỷ lệ cắt:</span>
                      {ASPECT_OPTIONS.map(a => (
                        <button
                          key={a.key}
                          type="button"
                          onClick={() => setAspectKey(a.key)}
                          className={`px-2.5 py-1 rounded-lg border font-semibold ${
                            aspectKey === a.key
                              ? 'border-[#007F7B] bg-[#0B253B] text-white'
                              : 'border-[#E2E8F0] bg-white text-[#102F43]'
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setRotation(r => (r + 90) % 360)}
                      className="px-3 py-1 rounded-lg border border-[#E2E8F0] bg-white font-semibold hover:border-[#007F7B]"
                    >
                      ↻ Xoay 90°
                    </button>
                  </div>
                )}

                {uploadProgress > 0 && (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px] text-[#64748B]">
                      <span>Tiến trình tải lên</span>
                      <span className="font-mono">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div className="h-full bg-[#007F7B] transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3">
                <label className="inline-flex items-center gap-2 font-semibold text-[#102F43]">
                  <input type="checkbox" checked={setAsCover} onChange={e => setSetAsCover(e.target.checked)} />
                  <span>Đặt làm ảnh bìa ngay sau khi tải lên</span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[#64748B] font-semibold">Văn bản thay thế (Alt text)</span>
                  <input value={meta.altText} onChange={e => setMeta(m => ({ ...m, altText: e.target.value }))} className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[#64748B] font-semibold">Mô tả ngắn</span>
                  <textarea rows={2} value={meta.description} onChange={e => setMeta(m => ({ ...m, description: e.target.value }))} className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[#64748B] font-semibold">Tác giả / Nguồn ảnh</span>
                  <input value={meta.author} onChange={e => setMeta(m => ({ ...m, author: e.target.value }))} placeholder="VD: TripMate Media Team" className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[#64748B] font-semibold">Giấy phép sử dụng</span>
                  <input value={meta.license} onChange={e => setMeta(m => ({ ...m, license: e.target.value }))} className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[#64748B] font-semibold">Liên kết nguồn (tùy chọn)</span>
                  <input value={meta.sourceUrl} onChange={e => setMeta(m => ({ ...m, sourceUrl: e.target.value }))} placeholder="https://…" className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2" />
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: WIKIMEDIA */}
          {tab === 'wikimedia' && (
            <div className="flex flex-col gap-4 text-xs">
              <form onSubmit={handleSearchWikimedia} className="flex flex-col sm:flex-row gap-2">
                <input
                  value={wikiQuery}
                  onChange={e => setWikiQuery(e.target.value)}
                  placeholder="Tên địa điểm tiếng Việt hoặc tiếng Anh (VD: Thien Mu Pagoda Hue)…"
                  className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={wikiSearching}
                  className="px-5 py-2.5 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold disabled:opacity-50"
                >
                  {wikiSearching ? 'Đang tìm…' : 'Tìm ảnh ứng viên'}
                </button>
              </form>

              {wikiState.status !== 'IDLE' && wikiState.status !== 'LOADING' && wikiState.status !== 'OK' && (
                <div className={`rounded-xl p-3.5 border ${wikiState.status === 'NO_RESULTS' ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-amber-50 border-amber-300 text-amber-900'}`}>
                  <strong>
                    {wikiState.status === 'NO_RESULTS'
                      ? 'Không có kết quả: '
                      : wikiState.status === 'RATE_LIMITED'
                        ? 'Giới hạn yêu cầu (429): '
                        : wikiState.status === 'TIMEOUT'
                          ? 'Quá thời gian chờ: '
                          : 'Lỗi dịch vụ Wikimedia: '}
                  </strong>
                  {wikiState.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {wikiResults.map(c => (
                  <div
                    key={c.commonsTitle}
                    className={`rounded-xl border overflow-hidden flex flex-col ${
                      selectedCandidate?.commonsTitle === c.commonsTitle
                        ? 'border-2 border-[#007F7B] bg-[#E6F7F7]/20'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div
                      className="aspect-[16/10] bg-slate-100 cursor-zoom-in overflow-hidden"
                      onClick={() => setZoomedCand(c)}
                    >
                      <img src={c.previewUrl} alt={c.commonsTitle} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="p-3 flex flex-col gap-1 flex-1">
                      <strong className="line-clamp-1 text-[#102F43]" title={c.commonsTitle}>{c.commonsTitle.replace('File:', '')}</strong>
                      <span className="text-[11px] text-[#64748B] truncate">Tác giả: {c.author}</span>
                      <span className="text-[11px] text-[#007F7B] font-semibold">{c.license} · {c.width}×{c.height}</span>
                      <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCandidate(c)}
                          className="px-2.5 py-1 rounded-lg bg-[#0B253B] text-white text-[11px] font-semibold"
                        >
                          Chọn làm bìa
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSaveWikimedia(c, false)}
                          className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] text-[#102F43] text-[11px] font-semibold"
                        >
                          + Thư viện
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GLOBAL LIBRARY */}
          {tab === 'library' && (
            <div className="flex flex-col gap-3 text-xs">
              <input
                value={libraryQuery}
                onChange={e => setLibraryQuery(e.target.value)}
                placeholder="Tìm ảnh theo mô tả, alt text, tác giả hoặc URL…"
                className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
              />
              {libraryLoading ? (
                <div className="h-32 rounded-xl bg-[#F8F7F3] animate-pulse" />
              ) : libraryItems.length === 0 ? (
                <p className="text-[#64748B] py-6 text-center">Không tìm thấy ảnh phù hợp trong thư viện.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {libraryItems.map(item => {
                    const isDup = item.imageHash && libraryItems.filter(x => x.imageHash === item.imageHash).length > 1;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setSelectedLibraryItem(item)}
                        className={`text-left rounded-xl border overflow-hidden flex flex-col ${
                          selectedLibraryItem?.id === item.id ? 'border-2 border-[#007F7B] bg-[#E6F7F7]/20' : 'border-[#E2E8F0] bg-white'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                          <img src={item.thumbnailUrl || item.imageUrl} alt={item.altText || ''} className="w-full h-full object-cover" loading="lazy" />
                          {isDup && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-600 text-white text-[10px] font-semibold">
                              Trùng mã
                            </span>
                          )}
                        </div>
                        <div className="p-2 flex flex-col gap-0.5">
                          <span className="font-semibold text-[#102F43] truncate">#{item.id} · {item.altText || `Địa điểm #${item.destinationId}`}</span>
                          <span className="text-[10px] text-[#64748B] truncate">{getImageSourceLabel(item.sourceType, item.imageUrl)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GALLERY & HISTORY */}
          {tab === 'gallery' && (
            <div className="flex flex-col gap-5 text-xs">
              <div className="flex flex-col gap-2">
                <h3 className="font-headline font-bold text-sm text-[#102F43]">Ảnh đang hoạt động ({activeImages.length})</h3>
                {activeImages.length === 0 ? (
                  <p className="text-[#64748B]">Chưa có ảnh nào trong thư viện địa điểm này.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {activeImages.map((img, idx) => (
                      <div key={img.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] p-3 flex flex-wrap items-center gap-3">
                        <img
                          src={img.thumbnailUrl || img.imageUrl}
                          alt={img.altText || ''}
                          className="w-20 h-14 rounded-lg object-cover border border-[#E2E8F0] bg-white shrink-0"
                        />
                        <div className="flex-1 min-w-[180px]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="text-[#102F43]">#{img.id} · {img.altText || 'Không có alt text'}</strong>
                            {img.cover && (
                              <span className="px-2 py-0.5 rounded-full bg-[#0B253B] text-white text-[10px] font-semibold">Ảnh bìa</span>
                            )}
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${STATUS_BADGE[img.verificationStatus] || 'bg-slate-100'}`}>
                              {getImageStatusLabel(img.verificationStatus)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {getImageSourceLabel(img.sourceType, img.imageUrl)} · {img.license || '—'} · {img.width && img.height ? `${img.width}×${img.height}` : '—'} · {formatFileSize(img.fileSizeBytes)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          <button type="button" disabled={idx === 0 || busy} onClick={() => handleMoveOrder(idx, -1)} className="px-2 py-1 rounded border border-[#E2E8F0] bg-white disabled:opacity-30" title="Đưa lên">↑</button>
                          <button type="button" disabled={idx === activeImages.length - 1 || busy} onClick={() => handleMoveOrder(idx, 1)} className="px-2 py-1 rounded border border-[#E2E8F0] bg-white disabled:opacity-30" title="Đưa xuống">↓</button>
                          {!img.cover && (
                            <button type="button" disabled={busy} onClick={() => handleSetCover(img.id)} className="px-2.5 py-1 rounded bg-[#0B253B] text-white font-semibold">Đặt làm bìa</button>
                          )}
                          <button type="button" disabled={busy} onClick={() => handleVerify(img.id, 'VERIFIED')} className="px-2.5 py-1 rounded border border-[#007F7B]/40 text-[#007F7B] bg-white font-semibold">Duyệt</button>
                          <button type="button" disabled={busy} onClick={() => setEditingMetaImg({ ...img })} className="px-2.5 py-1 rounded border border-[#E2E8F0] bg-white font-semibold">Sửa</button>
                          <button type="button" disabled={busy} onClick={() => handleDelete(img)} className="px-2.5 py-1 rounded border border-red-200 text-red-700 bg-white font-semibold">Xóa</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {editingMetaImg && (
                <form onSubmit={handleSaveMetaEdit} className="rounded-xl border border-[#007F7B]/40 bg-[#E6F7F7]/25 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <h4 className="sm:col-span-2 font-bold text-[#0B253B]">Chỉnh sửa metadata ảnh #{editingMetaImg.id}</h4>
                  <input value={editingMetaImg.altText || ''} onChange={e => setEditingMetaImg(m => ({ ...m, altText: e.target.value }))} placeholder="Alt text" className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2" />
                  <input value={editingMetaImg.author || ''} onChange={e => setEditingMetaImg(m => ({ ...m, author: e.target.value }))} placeholder="Tác giả" className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2" />
                  <input value={editingMetaImg.license || ''} onChange={e => setEditingMetaImg(m => ({ ...m, license: e.target.value }))} placeholder="Giấy phép" className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2" />
                  <select value={editingMetaImg.verificationStatus || 'VERIFIED'} onChange={e => setEditingMetaImg(m => ({ ...m, verificationStatus: e.target.value }))} className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
                    <option value="VERIFIED">Đã xác minh</option>
                    <option value="PENDING">Chờ kiểm duyệt</option>
                    <option value="REJECTED">Bị từ chối</option>
                  </select>
                  <textarea rows={2} value={editingMetaImg.description || ''} onChange={e => setEditingMetaImg(m => ({ ...m, description: e.target.value }))} placeholder="Mô tả ảnh" className="sm:col-span-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2" />
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingMetaImg(null)} className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white">Hủy</button>
                    <button type="submit" disabled={busy} className="px-4 py-1.5 rounded-lg bg-[#0B253B] text-white font-semibold">Lưu thông tin</button>
                  </div>
                </form>
              )}

              {deletedImages.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline font-bold text-sm text-[#64748B]">Ảnh đã lưu trữ ({deletedImages.length})</h3>
                  {deletedImages.map(img => (
                    <div key={img.id} className="rounded-xl border border-dashed border-[#CBD5E1] bg-slate-50 p-3 flex flex-wrap items-center gap-3 opacity-85">
                      <img src={img.thumbnailUrl || img.imageUrl} alt="" className="w-16 h-12 rounded-lg object-cover grayscale" />
                      <div className="flex-1 min-w-[160px]">
                        <p className="font-semibold text-[#102F43]">#{img.id} · {img.altText || 'Đã lưu trữ'}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{img.imageUrl}</p>
                      </div>
                      <button type="button" disabled={busy} onClick={() => handleRestore(img.id, false)} className="px-3 py-1 rounded-lg border border-[#E2E8F0] bg-white font-semibold">Khôi phục</button>
                      <button type="button" disabled={busy} onClick={() => handleRestore(img.id, true)} className="px-3 py-1 rounded-lg bg-[#007F7B] text-white font-semibold">Khôi phục làm bìa</button>
                    </div>
                  ))}
                </div>
              )}

              {history.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline font-bold text-sm text-[#102F43]">Lịch sử thay đổi gần đây</h3>
                  <div className="rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] bg-white">
                    {history.slice(0, 12).map(h => (
                      <div key={h.id} className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[#0B253B]">{ACTION_LABELS[h.actionType] || h.actionType}</span>
                        <span className="text-[#64748B] truncate max-w-[420px]">{h.note}</span>
                        <span className="font-mono text-[#64748B]">{h.createdAt ? new Date(h.createdAt).toLocaleString('vi-VN') : ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8F7F3] flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              if (xhrRef.current) xhrRef.current.abort();
              onClose();
            }}
            className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#102F43] font-semibold"
          >
            {uploading ? 'Hủy tải lên' : 'Đóng'}
          </button>

          <div className="flex items-center gap-2">
            {tab === 'upload' && (
              <button
                type="button"
                disabled={busy || !selectedFile}
                onClick={() => handleUploadSubmit(false)}
                className="px-5 py-2 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold disabled:opacity-45"
              >
                {busy ? 'Đang tải lên…' : 'Lưu thay đổi'}
              </button>
            )}
            {tab === 'wikimedia' && selectedCandidate && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSaveWikimedia(selectedCandidate, true)}
                className="px-5 py-2 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold disabled:opacity-45"
              >
                {busy ? 'Đang lưu…' : 'Lưu ảnh bìa đã chọn'}
              </button>
            )}
            {tab === 'library' && selectedLibraryItem && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleReuseLibraryImage(selectedLibraryItem, true)}
                className="px-5 py-2 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold disabled:opacity-45"
              >
                {busy ? 'Đang lưu…' : 'Lưu ảnh đã chọn'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Zoom preview overlay for Wikimedia candidate */}
      {zoomedCand && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoomedCand(null)}
        >
          <div className="max-w-4xl w-full bg-white rounded-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <img src={zoomedCand.previewUrl} alt={zoomedCand.commonsTitle} className="w-full max-h-[75vh] object-contain bg-black" />
            <div className="p-3 flex items-center justify-between text-xs">
              <span className="font-semibold truncate">{zoomedCand.commonsTitle.replace('File:', '')} — {zoomedCand.license}</span>
              <button type="button" onClick={() => setZoomedCand(null)} className="px-3 py-1 rounded-lg bg-[#0B253B] text-white">Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
