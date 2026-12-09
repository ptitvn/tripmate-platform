package vn.tripmate.ai;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AiSuggestRequest(
    @NotNull Long tripId,
    @Size(max = 400) String preferences,
    boolean offlineTemplate
) {}
