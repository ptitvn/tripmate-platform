'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RevealSection } from '@/components/ui/MotionPrimitives';
import { money } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { getCreditPolicy } from '@/services/ai-phase05.service';
import { getBillingConfig } from '@/services/billing.service';

const DEFAULT_POLICY = {
  generateThreeOptions: 1,
  generateDetailedItinerary: 2,
  replaceActivity: 1,
  regenerateSingleDay: 1,
  naturalLanguageAdjustment: 1,
  aiSmartChecklist: 1,
  manualEdit: 0,
};

const CREDIT_PACKAGES = [
  {
    code: 'PACK_SMALL',
    name: 'Gói Nhỏ',
    credits: 15,
    priceVnd: 19000,
    badge: 'Phù hợp 1–2 chuyến đi ngắn',
    target: 'Cá nhân hoặc cặp đôi đi du lịch cuối tuần',
    fullTripsEstimate: 'Khoảng 5 lịch trình cơ bản (3 Credits / lịch trình đầy đủ)',
    features: [
      'Dùng cho tất cả tính năng AI đang hỗ trợ trên TripMate',
      'Tạo 3 phương án tổng quan (1 Credit / lượt)',
      'Tạo lịch trình chi tiết từng ngày (2 Credits / lượt)',
      'Thay thế hoạt động, tạo lại 1 ngày hoặc điều chỉnh tự nhiên (1 Credit / lượt)',
      'Tự động hoàn lại Credit vào ví nếu quá trình tạo lịch trình gặp sự cố',
    ],
    recommended: false,
  },
  {
    code: 'PACK_STANDARD',
    name: 'Gói Chuẩn',
    credits: 40,
    priceVnd: 39000,
    badge: 'Phổ biến nhất • Tiết kiệm 23%/Credit',
    target: 'Người đi du lịch thường xuyên hoặc hay tùy chỉnh lịch trình',
    fullTripsEstimate: 'Khoảng 13 lịch trình cơ bản + dư Credit để tối ưu nhiều lần',
    features: [
      'Đầy đủ tất cả tính năng AI Travel Planner & AI Smart Checklist',
      'Chi phí trung bình chỉ 975đ / Credit (thấp hơn Gói Nhỏ)',
      'Thoải mái so sánh nhiều điểm đến và thay đổi hoạt động theo ý thích',
      'Chỉnh sửa thủ công, lưu chuyến đi và chia tiền nhóm hoàn toàn miễn phí',
      'Tự động hoàn lại Credit vào ví nếu quá trình tạo lịch trình gặp sự cố',
    ],
    recommended: true,
  },
  {
    code: 'PACK_GROUP',
    name: 'Gói Nhóm',
    credits: 100,
    priceVnd: 79000,
    badge: 'Tiết kiệm nhất • Chỉ 790đ/Credit',
    target: 'Nhóm bạn, gia đình lớn hoặc người tổ chức nhiều chuyến đi trong năm',
    fullTripsEstimate: 'Khoảng 33 lịch trình cơ bản hoặc nhiều chuyến đi dài ngày',
    features: [
      'Đầy đủ tất cả tính năng AI Travel Planner & AI Smart Checklist',
      'Chi phí trung bình thấp nhất: 790đ / Credit',
      'Phù hợp cho trưởng nhóm lập kế hoạch nhiều phương án để cả nhóm bình chọn',
      'Theo dõi toàn bộ lịch sử sử dụng & giao dịch minh bạch trong Quản lý AI Credits',
      'Tự động hoàn lại Credit vào ví nếu quá trình tạo lịch trình gặp sự cố',
    ],
    recommended: false,
  },
];

const PRICING_FAQS = [
  {
    q: 'Gói Credit khác gì với gói thuê bao (Subscription)?',
    a: 'Gói Credit là hình thức mua theo lượt dùng AI (pay-as-you-go), không tự động gia hạn hàng tháng. Mọi tính năng quản lý chuyến đi, ngân sách, chia tiền và chỉnh sửa thủ công đều miễn phí bất kể bạn có mua Credit hay không.',
  },
  {
    q: '1 Credit có phải là 1 chuyến đi hoàn chỉnh không?',
    a: 'Không. Một quy trình lập lịch trình đầy đủ gồm: Tạo 3 phương án tổng quan (1 Credit) + Tạo lịch trình chi tiết từng ngày từ phương án đã chọn (2 Credits) = 3 Credits. Các thao tác chỉnh sửa thủ công, lưu thành chuyến đi, xem lại hoặc xuất lịch trình đều 0 Credit.',
  },
  {
    q: 'Thanh toán hiện tại trên hệ thống hoạt động như thế nào?',
    a: 'Hiện tại TripMate AI đang vận hành chế độ thanh toán thử nghiệm để bạn trải nghiệm quy trình chọn gói và nạp Credit an toàn — chưa thu tiền thật.',
  },
  {
    q: 'Điều gì xảy ra nếu yêu cầu AI bị lỗi hoặc timeout?',
    a: 'Hệ thống chỉ trừ Credit khi tạo lịch trình thành công và tự động hoàn lại toàn bộ số Credit vào ví nếu yêu cầu AI gặp sự cố.',
  },
];

export default function PricingContent({ inWorkspace = false } = {}) {
  const { user } = useAuth();
  const [policy, setPolicy] = useState(DEFAULT_POLICY);
  const [sandboxEnabled, setSandboxEnabled] = useState(null);

  useEffect(() => {
    let active = true;
    getCreditPolicy()
      .then(p => {
        if (active && p) setPolicy(prev => ({ ...prev, ...p }));
      })
      .catch(() => {});
    getBillingConfig()
      .then(cfg => {
        if (active && cfg) setSandboxEnabled(Boolean(cfg.sandboxEnabled));
      })
      .catch(() => {
        if (active) setSandboxEnabled(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const usageRows = [
    ['AI tạo 3 phương án du lịch tổng quan', `${policy.generateThreeOptions} Credit`, 'Phân tích sở thích & gợi ý 3 phương án phù hợp'],
    ['AI tạo lịch trình chi tiết từng ngày', `${policy.generateDetailedItinerary} Credits`, 'Lịch trình theo khung giờ + dự toán ngân sách'],
    ['AI đề xuất thay thế 1 hoạt động', `${policy.replaceActivity} Credit`, 'Tối ưu 1 hoạt động không làm mất lịch trình gốc'],
    ['AI tạo lại 1 ngày trong lịch trình', `${policy.regenerateSingleDay} Credit`, 'Tái tạo riêng 1 ngày cụ thể'],
    ['AI điều chỉnh bằng ngôn ngữ tự nhiên', `${policy.naturalLanguageAdjustment} Credit`, 'Áp dụng yêu cầu tùy biến linh hoạt'],
    ['AI Smart Checklist hành lý', '1 Credit', 'Gợi ý hành lý theo điểm đến & thời tiết'],
    ['Chỉnh sửa thủ công / Lưu Trip / Xem lại / Undo', `${policy.manualEdit} Credit (Miễn phí)`, 'Không giới hạn số lần thực hiện'],
    ['Quản lý chuyến đi, ngân sách, chia tiền nhóm', '0 Credit (Miễn phí)', 'Tự động tính toán ngân sách & chia tiền minh bạch'],
  ];

  return (
    <>
      <main className="w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 flex flex-col gap-12 tm-fade-in">
        {/* Header */}
        <section className="text-center max-w-3xl mx-auto flex flex-col items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-secondary text-primary text-xs font-label font-semibold">
            Bảng giá AI Credits • Giai đoạn thử nghiệm
          </span>
          <h1 className="font-headline text-3xl sm:text-4xl font-bold text-on-surface">
            Minh bạch từng Credit, dùng đến đâu trả đến đó
          </h1>
          <p className="text-sm text-on-surface-muted leading-relaxed">
            Không tự động gia hạn hàng tháng. Các gói Credit dùng chung toàn bộ tính năng AI hiện có trên TripMate AI — khác biệt ở số lượng Credit và chi phí trung bình trên mỗi Credit.
          </p>
        </section>

        {/* Pricing Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {CREDIT_PACKAGES.map((pkg, idx) => {
            const avgPerCredit = Math.round(pkg.priceVnd / pkg.credits);
            const creditsRoute = inWorkspace ? '/app/billing/credits' : '/app/billing/credits';
            const checkoutHref = user
              ? `${creditsRoute}?tab=buy&package=${pkg.code}`
              : `/login?next=${encodeURIComponent(`/app/billing/credits?tab=buy&package=${pkg.code}`)}`;

            return (
              <RevealSection key={pkg.code} delayMs={idx * 70} className="flex">
                <article
                  className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 w-full tm-card-hover ${
                    pkg.recommended
                      ? 'border-primary bg-surface shadow-md ring-1 ring-primary/20'
                      : 'border-border bg-surface shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-headline text-xl font-bold text-on-surface">{pkg.name}</h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold ${
                          pkg.recommended ? 'bg-primary text-on-primary' : 'bg-secondary text-primary'
                        }`}
                      >
                        {pkg.credits} Credits
                      </span>
                    </div>

                    <p className="text-xs font-label text-primary">{pkg.badge}</p>

                    <div className="pb-4 border-b border-border">
                      <p className="font-headline text-3xl font-extrabold text-on-surface tm-num">{money(pkg.priceVnd)}</p>
                      <p className="text-xs text-on-surface-muted mt-1 tm-num">
                        Trung bình <strong className="text-on-surface">{money(avgPerCredit)}</strong> / Credit • Mua lẻ không tự gia hạn
                      </p>
                    </div>

                    <div className="rounded-lg bg-background border border-border p-3 text-xs flex flex-col gap-1">
                      <span className="font-semibold text-on-surface">Phù hợp với:</span>
                      <span className="text-on-surface-muted">{pkg.target}</span>
                      <span className="text-primary font-medium mt-1">{pkg.fullTripsEstimate}</span>
                    </div>

                    <ul className="flex flex-col gap-2 text-xs text-on-surface-muted">
                      {pkg.features.map(f => (
                        <li key={f} className="flex items-start gap-2">
                          <span className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">
                            check_circle
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <Link
                      href={checkoutHref}
                      className={`w-full py-2.5 px-4 rounded-lg text-center font-label text-xs font-semibold transition-colors ${
                        pkg.recommended
                          ? 'bg-primary text-on-primary hover:bg-primary-hover'
                          : 'border border-primary text-primary hover:bg-secondary/60'
                      }`}
                    >
                      Chọn {pkg.name}
                    </Link>
                    <p className="text-[11px] text-center text-on-surface-muted">
                      {sandboxEnabled === false
                        ? 'Cổng thanh toán hiện đang tạm đóng'
                        : 'Chế độ thử nghiệm — chưa thu tiền thật'}
                    </p>
                  </div>
                </article>
              </RevealSection>
            );
          })}
        </section>

        {/* Credit Usage Comparison Table */}
        <RevealSection>
          <section className="rounded-2xl border border-border bg-surface p-6 lg:p-8 shadow-sm flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-xl font-bold text-on-surface">
                Bảng quy đổi mức tiêu hao AI Credits
              </h2>
              <p className="text-xs text-on-surface-muted mt-1">
                Áp dụng thống nhất theo Credit Policy từ Backend. Mọi chức năng quản lý chuyến đi & tài chính đều miễn phí 0 Credit.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-on-surface-muted">
                    <th className="py-2.5 pr-4 font-label">Tính năng</th>
                    <th className="py-2.5 px-4 font-label">Mức Credit</th>
                    <th className="py-2.5 pl-4 font-label">Ghi chú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {usageRows.map(([feat, cost, note]) => (
                    <tr key={feat}>
                      <td className="py-3 pr-4 font-medium text-on-surface">{feat}</td>
                      <td className="py-3 px-4 tm-num font-semibold text-primary whitespace-nowrap">{cost}</td>
                      <td className="py-3 pl-4 text-on-surface-muted">{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </RevealSection>

        {/* How Credits Work + Refund Policy */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <RevealSection>
            <div className="rounded-2xl border border-border bg-surface p-6 h-full flex flex-col gap-3">
              <h3 className="font-headline text-lg font-bold text-on-surface">Hướng dẫn mua & sử dụng Credit</h3>
              <ol className="list-decimal list-inside flex flex-col gap-2 text-xs text-on-surface-muted leading-relaxed">
                <li>Đăng nhập tài khoản TripMate AI và chọn gói Credit phù hợp.</li>
                <li>Kiểm tra chi tiết đơn hàng (giá tiền và số Credit được xác thực trực tiếp từ Backend).</li>
                <li>Xác nhận thanh toán qua môi trường Sandbox để kiểm thử luồng đối soát.</li>
                <li>Số dư Credit được cộng vào ví và ghi nhận minh bạch trong Sổ giao dịch (Credit Ledger).</li>
              </ol>
              <Link href={inWorkspace ? '/app/billing/credits' : '/ai-credits'} className="text-xs font-label font-semibold text-primary hover:underline mt-auto pt-2">
                Xem ví AI Credits & Lịch sử giao dịch →
              </Link>
            </div>
          </RevealSection>

          <RevealSection delayMs={70}>
            <div className="rounded-2xl border border-border bg-surface p-6 h-full flex flex-col gap-3">
              <h3 className="font-headline text-lg font-bold text-on-surface">Chính sách hoàn Credit & Hỗ trợ</h3>
              <ul className="flex flex-col gap-2 text-xs text-on-surface-muted leading-relaxed">
                <li>• <strong>Hoàn Credit tự động:</strong> Nếu AI Provider timeout, lỗi kết nối hoặc trả dữ liệu không hợp lệ, Credit đặt giữ sẽ tự động hoàn lại 100%.</li>
                <li>• <strong>Không trừ trùng:</strong> Mỗi thao tác AI có mã Idempotency Key giúp tránh trừ Credit hai lần khi nhấn đúp hoặc tải lại trang.</li>
                <li>• <strong>Minh bạch trạng thái Sandbox:</strong> Các giao dịch mua Credit hiện ở chế độ Sandbox thử nghiệm, không phát sinh giao dịch ngân hàng thật.</li>
              </ul>
              <Link href="/contact" className="text-xs font-label font-semibold text-primary hover:underline mt-auto pt-2">
                Liên hệ đội ngũ hỗ trợ TripMate AI →
              </Link>
            </div>
          </RevealSection>
        </section>

        {/* FAQ */}
        <RevealSection>
          <section className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
            <h2 className="font-headline text-xl font-bold text-on-surface text-center">Câu hỏi thường gặp về Credit</h2>
            <div className="flex flex-col gap-3">
              {PRICING_FAQS.map(item => (
                <details key={item.q} className="group rounded-xl border border-border bg-surface p-4">
                  <summary className="font-headline text-sm font-semibold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <span className="material-symbols-outlined text-[18px] text-primary transition-transform group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <p className="text-xs text-on-surface-muted mt-2.5 leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </RevealSection>
      </main>
    </>
  );
}
