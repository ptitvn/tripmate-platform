package vn.tripmate.ai.action;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Danh sách công cụ (Tool Registry) được backend định nghĩa tường minh cho AI Agent Phase 12.
 * Tuyệt đối không cho mô hình tự gọi URL, chạy SQL hay kích hoạt thao tác ngoài danh sách này
 * (thanh toán, chuyển tiền, đặt phòng, xóa chuyến đi, xóa tài khoản, đổi quyền bị cấm).
 */
@Component
public class AiToolRegistry {
    public record ToolDefinition(
        String toolName,
        String displayName,
        String description,
        boolean requiresEditPermission,
        boolean supportsUndo
    ) {}

    private static final Map<String, ToolDefinition> TOOLS = Map.of(
        AiActionDtos.TOOL_ADD_CHECKLIST, new ToolDefinition(
            AiActionDtos.TOOL_ADD_CHECKLIST,
            "Thêm mục vào Checklist",
            "Đề xuất thêm một hoặc nhiều vật dụng vào checklist hành lý của chuyến đi (chỉ lưu sau khi người dùng xác nhận).",
            true,
            true
        ),
        AiActionDtos.TOOL_ADD_ACTIVITY, new ToolDefinition(
            AiActionDtos.TOOL_ADD_ACTIVITY,
            "Thêm hoạt động vào Lịch trình",
            "Đề xuất thêm hoạt động vào ngày và khung giờ phù hợp trong lịch trình chuyến đi (kiểm tra trùng giờ, hoạt động khóa và ngân sách).",
            true,
            true
        )
    );

    public Optional<ToolDefinition> find(String toolName) {
        return Optional.ofNullable(TOOLS.get(toolName));
    }

    public boolean isSupported(String toolName) {
        return toolName != null && TOOLS.containsKey(toolName);
    }

    public List<ToolDefinition> listAll() {
        return List.copyOf(TOOLS.values());
    }

    public Set<String> allowedToolNames() {
        return TOOLS.keySet();
    }
}
