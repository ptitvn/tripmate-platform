package vn.tripmate.checklist;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChecklistCreateRequest(@NotBlank @Size(max = 120) String title) {}
