package vn.tripmate.account;
import jakarta.persistence.*;
@Entity
@Table(name="app_users", uniqueConstraints=@UniqueConstraint(name="uk_user_email",columnNames="email"))
public class UserAccount {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=80) private String name;
    @Column(nullable=false,length=160) private String email;
    @Column(nullable=false,length=100) private String passwordHash;
    @Column(nullable=false,length=20) private String role="USER";
    protected UserAccount() {}
    public UserAccount(String name,String email,String passwordHash){this.name=name;this.email=email;this.passwordHash=passwordHash;}
    public Long getId(){return id;} public String getName(){return name;} public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public String getRole(){return role;}
}
