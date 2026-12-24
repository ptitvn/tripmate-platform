export function isSafeInternalHref(href) {
  if (typeof href !== 'string') return false;
  const trimmed = href.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\');
}

export function getRouteContextSuggestions({
  pathname = '/',
  isGuest = false,
  mode = 'general',
  plannerScope = 'all',
  generation = null,
  currentTripId = null,
  globalScope = 'general',
}) {
  if (isGuest) {
    return [
      'Cách lập lịch trình bằng AI Travel Planner?',
      'Mời bạn vào nhóm ở đâu?',
      'Cách tìm chỗ ở theo ngân sách?',
      'Tôi muốn tạo tài khoản để dùng AI',
    ];
  }

  if (mode === 'planner' && generation) {
    if (plannerScope === 'all') {
      return [
        'So sánh 3 phương án này.',
        'Phương án nào tiết kiệm nhất?',
        'Kết hợp phương án 1 và phương án 3.',
        'Tôi chưa ưng, hãy đề xuất hướng khác.',
      ];
    }
    return [
      'Giảm ngân sách phương án này.',
      'Thay đổi địa điểm ăn uống.',
      'Thêm hoạt động buổi tối.',
      'Tôi muốn ít di chuyển hơn.',
    ];
  }

  const path = pathname || '/';

  if (currentTripId || globalScope.startsWith('trip:')) {
    if (path.includes('/budget') || path.includes('/split')) {
      return [
        'Tôi đã chi bao nhiêu?',
        'Tôi còn bao nhiêu ngân sách?',
        'Tôi đang nợ ai?',
        'Khoản chi nào lớn nhất?',
      ];
    }
    if (path.includes('/checklist')) {
      return [
        'Tôi còn thiếu vật dụng nào?',
        'Những nhiệm vụ nào chưa hoàn thành?',
        'Gợi ý hành lý cho chuyến đi này.',
      ];
    }
    return [
      'Tóm tắt chuyến đi này.',
      'Sắp xếp lại ngày thứ hai.',
      'Giảm thời gian di chuyển.',
      'Thêm địa điểm ăn uống.',
    ];
  }

  if (path === '/app/dashboard' || path === '/dashboard' || path === '/app') {
    return [
      'Tôi có chuyến đi nào sắp tới?',
      'Gợi ý điểm đến cuối tuần.',
      'Tôi cần chuẩn bị gì cho chuyến đi tiếp theo?',
    ];
  }

  if (path.startsWith('/app/ai-planner') || path.startsWith('/ai-planner')) {
    return [
      'Tạo lịch trình theo sở thích của tôi.',
      'Gợi ý chuyến đi tiết kiệm.',
      'Tôi muốn một chuyến đi thư giãn.',
    ];
  }

  if (path.startsWith('/app/explore') || path.startsWith('/explore')) {
    return [
      'Gợi ý địa điểm phù hợp với tôi.',
      'Địa điểm nào phù hợp cho cặp đôi?',
      'Gợi ý nơi ít đông người.',
    ];
  }

  if (path.startsWith('/app/map') || path.startsWith('/map')) {
    return [
      'Gần đây có địa điểm nào thú vị?',
      'Gợi ý quán ăn gần địa điểm này.',
      'Sắp xếp tuyến đường hợp lý.',
    ];
  }

  if (path.startsWith('/app/stays') || path.startsWith('/stays')) {
    return [
      'Gợi ý khu vực lưu trú phù hợp.',
      'So sánh những chỗ ở đã lưu.',
      'Tôi nên ở gần khu vực nào?',
    ];
  }

  if (path.startsWith('/app/budget') || path.startsWith('/app/split') || path === '/budget' || path === '/split') {
    return [
      'Tôi đã chi bao nhiêu?',
      'Tôi còn bao nhiêu ngân sách?',
      'Tôi đang nợ ai?',
      'Khoản chi nào lớn nhất?',
    ];
  }

  if (path.startsWith('/app/checklist') || path === '/checklist') {
    return [
      'Tôi còn thiếu vật dụng nào?',
      'Những nhiệm vụ nào chưa hoàn thành?',
      'Gợi ý hành lý cho chuyến đi này.',
    ];
  }

  if (path.startsWith('/app/community') || path === '/community') {
    return [
      'Gợi ý bài viết phù hợp.',
      'Hướng dẫn chia sẻ lịch trình.',
      'Hướng dẫn báo cáo bài viết.',
    ];
  }

  if (
    path.startsWith('/app/profile') ||
    path.startsWith('/app/settings') ||
    path === '/profile' ||
    path === '/settings'
  ) {
    return [
      'Hướng dẫn cập nhật hồ sơ.',
      'Làm sao để đổi mật khẩu?',
      'Hướng dẫn cài đặt thông báo.',
    ];
  }

  return [
    'Cuối tuần này tôi nên đi đâu?',
    'Lên kế hoạch du lịch với 3 triệu đồng.',
    'Tôi có chuyến đi nào sắp tới?',
    'Gợi ý địa điểm phù hợp sở thích của tôi.',
  ];
}

export function groupConversationsByDate(conversations = [], now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDay = 24 * 60 * 60 * 1000;
  const startOfYesterday = startOfToday - oneDay;
  const startOf7Days = startOfToday - 6 * oneDay;
  const startOf30Days = startOfToday - 29 * oneDay;

  const groups = {
    today: [],
    yesterday: [],
    last7Days: [],
    last30Days: [],
    earlier: [],
  };

  for (const conv of conversations) {
    const ts = conv?.updatedAt ? new Date(conv.updatedAt).getTime() : 0;
    if (ts >= startOfToday) {
      groups.today.push(conv);
    } else if (ts >= startOfYesterday) {
      groups.yesterday.push(conv);
    } else if (ts >= startOf7Days) {
      groups.last7Days.push(conv);
    } else if (ts >= startOf30Days) {
      groups.last30Days.push(conv);
    } else {
      groups.earlier.push(conv);
    }
  }
  return groups;
}

export function formatRelativeTimeVi(iso, now = new Date()) {
  if (!iso) return '';
  const date = new Date(iso);
  const ts = date.getTime();
  if (Number.isNaN(ts)) return '';
  const diffMs = Math.max(0, now.getTime() - ts);
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} ngày trước`;
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function formatAssistantError(err, fallbackText = '') {
  const status = err?.status ?? null;
  const code = String(err?.code || '').toUpperCase();
  const rawMessage = String(err?.message || fallbackText || '');

  if (status === 401 || code === 'UNAUTHORIZED') {
    return {
      kind: 'auth',
      message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục (tin nhắn của bạn vẫn được giữ).',
      retryable: false,
    };
  }
  if (status === 403 || code === 'FORBIDDEN') {
    return {
      kind: 'forbidden',
      message: 'Bạn không có quyền truy cập dữ liệu hoặc chuyến đi này.',
      retryable: false,
    };
  }
  if (status === 404 || code === 'NOT_FOUND' || code === 'TRIP_NOT_FOUND') {
    return {
      kind: 'not_found',
      message: 'Dữ liệu chuyến đi hoặc cuộc trò chuyện không còn tồn tại.',
      retryable: false,
    };
  }
  if (status === 402 || code.includes('CREDIT') || rawMessage.toLowerCase().includes('hết credit')) {
    return {
      kind: 'credits',
      message: 'Tài khoản đã hết AI Credit. Bạn vẫn có thể xem hướng dẫn miễn phí hoặc nạp thêm Credit.',
      retryable: false,
    };
  }
  if (status === 429 || code.includes('RATE_LIMIT') || code.includes('DAILY_LIMIT') || code.includes('QUOTA')) {
    return {
      kind: 'rate_limit',
      message: rawMessage && !rawMessage.includes('Exception')
        ? rawMessage
        : 'Bạn đã đạt giới hạn lượt hỏi AI tạm thời. Vui lòng đợi một chút rồi thử lại.',
      retryable: true,
    };
  }
  if (status === 409 || code === 'VERSION_CONFLICT') {
    return {
      kind: 'conflict',
      message: 'Phương án đã thay đổi ở tab khác. Hãy tải lại dữ liệu trước khi tiếp tục.',
      retryable: false,
      isConflict: true,
    };
  }
  if (status === 502 || status === 503 || status === 504 || code.includes('GEMINI') || code.includes('OVERLOAD')) {
    return {
      kind: 'overload',
      message: 'Trợ lý Gemini đang quá tải hoặc tạm gián đoạn. Tin nhắn của bạn vẫn được giữ, hãy thử lại sau ít giây.',
      retryable: true,
    };
  }
  if (
    err?.name === 'TypeError' ||
    rawMessage.toLowerCase().includes('failed to fetch') ||
    rawMessage.toLowerCase().includes('network')
  ) {
    return {
      kind: 'network',
      message: 'Mất kết nối tới máy chủ. Vui lòng kiểm tra mạng rồi nhấn Thử lại.',
      retryable: true,
    };
  }
  const safeMsg =
    rawMessage && !rawMessage.includes('Exception') && !rawMessage.includes('AIza') && rawMessage.length <= 240
      ? rawMessage
      : 'AI chưa thể xử lý yêu cầu lúc này. Tin nhắn của bạn vẫn được giữ nguyên.';
  return {
    kind: 'generic',
    message: safeMsg,
    retryable: true,
  };
}
