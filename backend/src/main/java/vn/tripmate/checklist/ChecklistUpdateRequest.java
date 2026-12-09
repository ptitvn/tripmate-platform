package vn.tripmate.checklist;

import jakarta.validation.constraints.Size;

public record ChecklistUpdateRequest(@Size(max = 120) String title, Boolean done) {}
