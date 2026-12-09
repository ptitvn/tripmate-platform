package vn.tripmate.member;

public record MemberDto(Long id, String name) {
    public static MemberDto from(TripMember m) {
        return new MemberDto(m.getId(), m.getName());
    }
}
