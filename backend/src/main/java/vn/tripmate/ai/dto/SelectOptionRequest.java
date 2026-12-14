package vn.tripmate.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SelectOptionRequest(
    @NotBlank(message = "Vui lòng chọn mã phương án.") @Size(max = 60) String optionId
) {}
