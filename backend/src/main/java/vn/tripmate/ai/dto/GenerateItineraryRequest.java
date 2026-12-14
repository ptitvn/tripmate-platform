package vn.tripmate.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GenerateItineraryRequest(
    @NotBlank(message = "Thiếu mã phiên tạo phương án (generationId).")
    @Size(max = 64)
    String generationId,

    @NotBlank(message = "Vui lòng chọn một phương án (optionId).")
    @Size(max = 64)
    String optionId,

    @Size(max = 80)
    String idempotencyKey,

    Boolean regenerate
) {}
