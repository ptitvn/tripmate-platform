package vn.tripmate.member;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MemberRequest(@NotBlank @Size(max = 60) String name) {}
