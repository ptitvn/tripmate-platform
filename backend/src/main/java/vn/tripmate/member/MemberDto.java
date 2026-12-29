package vn.tripmate.member;

public record MemberDto(Long id, String name, Long userId) {
    public MemberDto(Long id, String name) {
        this(id, name, null);
    }

    public static MemberDto from(TripMember m) {
        return new MemberDto(m.getId(), m.getName(), m.getUserId());
    }
}
