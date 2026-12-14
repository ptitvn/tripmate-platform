package vn.tripmate.admin;

import java.security.Principal;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.entity.DestinationImage;
import vn.tripmate.destination.repository.DestinationImageRepository;

@RestController
@RequestMapping("/api/admin/destinations/images")
public class AdminDestinationImageController {

    private final DestinationImageRepository imageRepository;
    private final UserRepository userRepository;
    private final AdminAuditLogRepository auditLogRepository;

    public AdminDestinationImageController(
        DestinationImageRepository imageRepository,
        UserRepository userRepository,
        AdminAuditLogRepository auditLogRepository
    ) {
        this.imageRepository = imageRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
    }

    public record VerifyImageRequest(String verificationStatus) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationImage>> listAllImages() {
        return ApiResponse.ok("Danh sách ảnh địa điểm & bản quyền.", imageRepository.findAllByOrderByDestinationIdAscIdAsc());
    }

    @PatchMapping("/{imageId}/verify")
    @Transactional
    public ApiResponse<DestinationImage> verifyImage(
        Principal principal,
        @PathVariable Long imageId,
        @RequestBody VerifyImageRequest req
    ) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        String status = req.verificationStatus() == null ? "VERIFIED" : req.verificationStatus().trim().toUpperCase(Locale.ROOT);
        img.markVerification(status);
        imageRepository.save(img);
        auditLogRepository.save(new AdminAuditLog(
            admin.getId(),
            "DESTINATION_IMAGE_VERIFIED",
            "DESTINATION_IMAGE",
            String.valueOf(img.getId()),
            "SUCCESS",
            "status=" + status + ", url=" + img.getImageUrl(),
            null,
            null
        ));
        return ApiResponse.ok("Đã cập nhật trạng thái xác minh ảnh.", img);
    }

    @DeleteMapping("/{imageId}")
    @Transactional
    public ApiResponse<Void> deleteImage(Principal principal, @PathVariable Long imageId) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        imageRepository.delete(img);
        auditLogRepository.save(new AdminAuditLog(
            admin.getId(),
            "DESTINATION_IMAGE_DELETED",
            "DESTINATION_IMAGE",
            String.valueOf(imageId),
            "SUCCESS",
            "Deleted image " + img.getImageUrl(),
            null,
            null
        ));
        return ApiResponse.ok("Đã xóa ảnh địa điểm.", null);
    }

    private UserAccount requireAdminUser(Principal principal) {
        if (principal == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập.");
        return userRepository.findByEmail(principal.getName().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại."));
    }
}
