package vn.tripmate.account;
public record UserDto(Long id,String name,String email,String role) {
    public static UserDto from(UserAccount u){return new UserDto(u.getId(),u.getName(),u.getEmail(),u.getRole());}
}
