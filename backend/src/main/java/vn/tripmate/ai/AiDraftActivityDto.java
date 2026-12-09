package vn.tripmate.ai;

import java.time.LocalDate;

public record AiDraftActivityDto(LocalDate date, String time, String title, String place, String note) {}
