package vn.tripmate.ai.service;

import org.springframework.stereotype.Component;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.GuideTopicDto;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.NavActionDto;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * Danh mục hướng dẫn thao tác đã xác minh theo đúng chức năng & đường dẫn có thật trong TripMate AI.
 * 0 LLM call, 0 Credit, dùng chung cho cả khách chưa đăng nhập và người dùng đã đăng nhập.
 * Tuyệt đối không chứa đường dẫn hoặc thông tin quản trị (/admin).
 */
@Component
public class TripMateGuideCatalog {

    private static final List<GuideEntry> ENTRIES = List.of(
        new GuideEntry(
            "invite-members",
            "Mời bạn vào nhóm ở đâu?",
            "Chuyến đi & Cộng tác",
            List.of("moi ban", "moi thanh vien", "them thanh vien", "nhom o dau", "chia se chuyen", "share trip", "cong tac"),
            "Để mời bạn bè vào chuyến đi trên TripMate AI:\n1. Mở mục **Chuyến đi của tôi** và chọn chuyến đi bạn muốn chia sẻ.\n2. Chọn tab **Thành viên** để mời bạn bè qua email hoặc chọn nút **Chia sẻ** để sao chép liên kết xem lịch trình.\n3. Bạn có thể quản lý vai trò (chủ chuyến / thành viên) trực tiếp trong tab Thành viên.",
            List.of(new NavActionDto("Mở Chuyến đi của tôi", "/app/trips")),
            List.of("Chia tiền nhóm ở đâu?", "Làm sao tạo chuyến đi mới?", "Cách dùng AI lập lịch trình?")
        ),
        new GuideEntry(
            "map-add-place",
            "Cách thêm điểm từ Bản đồ vào lịch trình?",
            "Khám phá & Bản đồ",
            List.of("them diem", "ban do", "google map", "tim dia diem", "luu yeu thich"),
            "Để tìm địa điểm trên bản đồ và thêm vào chuyến đi:\n1. Mở mục **Bản đồ** hoặc **Khám phá**.\n2. Tìm kiếm địa điểm theo tên hoặc tỉnh thành, xem thông tin tham quan.\n3. Nhấn **Thêm vào chuyến đi** (chọn chuyến đi và ngày phù hợp) hoặc nhấn biểu tượng trái tim để lưu vào **Yêu thích**.",
            List.of(
                new NavActionDto("Mở Bản đồ du lịch", "/app/map"),
                new NavActionDto("Mở Khám phá", "/app/explore")
            ),
            List.of("Tìm chỗ ở theo ngân sách thế nào?", "Mời bạn vào nhóm ở đâu?")
        ),
        new GuideEntry(
            "stays-budget",
            "Cách tìm chỗ ở theo ngân sách?",
            "Chỗ ở",
            List.of("tim cho o", "tim phong", "khach san", "homestay", "luu tru", "dat phong"),
            "Để tìm và lưu chỗ ở phù hợp ngân sách:\n1. Mở mục **Tìm chỗ ở**.\n2. Nhập điểm đến, ngày nhận/trả phòng và mức ngân sách dự kiến mỗi đêm.\n3. So sánh các liên kết tìm kiếm đối tác (Booking, Agoda, Airbnb) và nhấn **Lưu chỗ ở vào chuyến đi** để ghi nhớ chi phí dự kiến.\n(Lưu ý: TripMate AI không tự đặt phòng hộ và không hiển thị tình trạng còn phòng theo thời gian thực.)",
            List.of(new NavActionDto("Mở Tìm chỗ ở", "/app/stays")),
            List.of("Quản lý ngân sách chuyến đi ở đâu?", "Mời bạn vào nhóm ở đâu?")
        ),
        new GuideEntry(
            "split-budget",
            "Chia tiền nhóm và quản lý ngân sách ở đâu?",
            "Tài chính & Chia tiền",
            List.of("chia tien", "cong no", "ngan sach", "chi tieu", "quyet toan", "split", "budget"),
            "TripMate AI tách rõ hai màn hình tài chính:\n• **Ngân sách & Chi tiêu**: theo dõi tổng ngân sách, so sánh dự toán AI với chi thực tế và ghi nhận từng khoản chi.\n• **Chia tiền nhóm**: hỗ trợ chia đều, chia theo số tiền, phần trăm hoặc số phần, tự động tối giản số lần chuyển khoản công nợ.",
            List.of(
                new NavActionDto("Mở Ngân sách", "/app/budget"),
                new NavActionDto("Mở Chia tiền nhóm", "/app/split")
            ),
            List.of("Mời bạn vào nhóm ở đâu?", "Checklist hành lý ở đâu?")
        ),
        new GuideEntry(
            "checklist-utilities",
            "Quản lý checklist hành lý ở đâu?",
            "Tiện ích chuyến đi",
            List.of("checklist", "hanh ly", "can mang gi", "chuan bi do"),
            "Bạn có thể quản lý danh sách đồ cần mang tại mục **Checklist** hoặc trực tiếp trong tab **Checklist** của từng chuyến đi. Hệ thống hỗ trợ lọc theo trạng thái (Chưa chuẩn bị / Đã hoàn thành), đánh dấu hoàn tất và phân công công việc chuẩn bị.",
            List.of(new NavActionDto("Mở Checklist", "/app/checklist")),
            List.of("Chia tiền nhóm ở đâu?", "Cách dùng AI lập lịch trình?")
        ),
        new GuideEntry(
            "ai-planner-howto",
            "Cách lập lịch trình bằng AI Travel Planner?",
            "AI Travel Planner",
            List.of("ai planner", "lap lich trinh", "tao 3 phuong an", "lich trinh ai", "khao sat"),
            "Quy trình lập lịch trình với **AI Travel Planner**:\n1. Điền khảo sát sở thích ngắn gọn (điểm đến, thời gian, ngân sách, nhịp độ) — hoàn toàn miễn phí.\n2. AI đề xuất **3 phương án khác biệt** (tốn 1 AI Credit). Bạn có thể bấm **Hỏi AI** trên từng thẻ để chỉnh sửa hoặc ghép phương án trước khi chọn.\n3. Chọn phương án ưng ý để tạo **Lịch trình chi tiết từng ngày** (tốn 2 AI Credits), sau đó lưu thành chuyến đi thật để dùng chung với nhóm.",
            List.of(
                new NavActionDto("Mở AI Travel Planner", "/app/ai-planner"),
                new NavActionDto("Xem Lịch sử AI", "/ai-history")
            ),
            List.of("Xem AI Credits còn lại ở đâu?", "Mời bạn vào nhóm ở đâu?")
        ),
        new GuideEntry(
            "credits-account",
            "Xem AI Credits và cài đặt tài khoản ở đâu?",
            "Tài khoản & Credits",
            List.of("credit", "so du", "luot ai", "doi mat khau", "ho so", "cai dat", "dang nhap google"),
            "Bạn có thể:\n• Kiểm tra số **AI Credits** còn lại và lịch sử giao dịch tại mục **AI Credits**.\n• Cập nhật họ tên, sở thích du lịch cá nhân tại **Hồ sơ** và quản lý mật khẩu/bảo mật tại **Cài đặt**.\n• TripMate AI hỗ trợ đăng nhập bằng email/mật khẩu hoặc tài khoản Google.",
            List.of(
                new NavActionDto("Xem AI Credits", "/app/billing/credits"),
                new NavActionDto("Mở Hồ sơ & Cài đặt", "/app/profile")
            ),
            List.of("Cách lập lịch trình bằng AI Travel Planner?", "Mời bạn vào nhóm ở đâu?")
        )
    );

    public List<GuideTopicDto> getPublicTopics() {
        return ENTRIES.stream()
            .map(e -> new GuideTopicDto(e.id(), e.question(), e.category(), e.answer(), e.actions()))
            .toList();
    }

    /**
     * Chỉ khớp khi câu hỏi thực sự mang ý định hỏi cách dùng chức năng/vị trí trên website TripMate,
     * tránh bắt nhầm câu hỏi tự do (ý tưởng du lịch, dịch thuật, kiến thức phổ thông).
     */
    public Optional<GuideMatch> matchWebsiteGuide(String rawMessage) {
        if (rawMessage == null || rawMessage.isBlank()) return Optional.empty();
        String norm = normalize(rawMessage);

        // Nếu người dùng hỏi dịch thuật hoặc lên ý tưởng du lịch chung -> để Gemini xử lý
        if (norm.contains("dich cau") || norm.contains("dich sang") || norm.contains("translate")
            || norm.contains("di choi cuoi tuan") || norm.contains("goi y diem den")
            || norm.contains("thoi tiet") || norm.contains("chi di trong ngay")) {
            return Optional.empty();
        }

        boolean looksLikeHowTo = norm.contains("o dau") || norm.contains("cach ") || norm.contains("lam sao")
            || norm.contains("nhu the nao") || norm.contains("the nao") || norm.contains("huong dan")
            || norm.contains("vao dau") || norm.contains("chuc nang") || norm.contains("tren web")
            || norm.contains("tripmate") || norm.contains("moi ban") || norm.contains("chia tien")
            || norm.contains("ai credit") || norm.contains("credits");

        if (!looksLikeHowTo) {
            return Optional.empty();
        }

        for (GuideEntry entry : ENTRIES) {
            for (String kw : entry.keywords()) {
                if (norm.contains(kw)) {
                    return Optional.of(new GuideMatch(entry.id(), entry.answer(), entry.actions(), entry.followUpSuggestions()));
                }
            }
        }
        return Optional.empty();
    }

    private static String normalize(String input) {
        String nfd = Normalizer.normalize(input, Normalizer.Form.NFD);
        return nfd.replaceAll("\\p{M}+", "")
            .replace('đ', 'd')
            .replace('Đ', 'D')
            .toLowerCase(Locale.ROOT)
            .replaceAll("\\s+", " ")
            .trim();
    }

    private record GuideEntry(
        String id,
        String question,
        String category,
        List<String> keywords,
        String answer,
        List<NavActionDto> actions,
        List<String> followUpSuggestions
    ) {}

    public record GuideMatch(
        String topicId,
        String answer,
        List<NavActionDto> navActions,
        List<String> suggestions
    ) {}
}
