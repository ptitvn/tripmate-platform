package vn.tripmate.ai;

import java.util.List;

public record AiSuggestResponse(String source, String disclaimer, List<AiDraftActivityDto> activities) {}
