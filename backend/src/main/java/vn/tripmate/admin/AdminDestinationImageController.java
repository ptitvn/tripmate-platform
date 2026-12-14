package vn.tripmate.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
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
import vn.tripmate.admin.service.WikimediaImageSearchService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.entity.DestinationImage;
import vn.tripmate.destination.repository.DestinationImageRepository;
import vn.tripmate.destination.repository.DestinationRepository;

@RestController
@RequestMapping("/api/admin/destinations/images")
public class AdminDestinationImageController {

    private final DestinationImageRepository imageRepository;
    private final DestinationRepository destinationRepository;
    private final WikimediaImageSearchService wikimediaSearchService;
    private final UserRepository userRepository;
    private final AdminAuditLogRepository auditLogRepository;

    public AdminDestinationImageController(
        DestinationImageRepository imageRepository,
        DestinationRepository destinationRepository,
        WikimediaImageSearchService wikimediaSearchService,
        UserRepository userRepository,
        AdminAuditLogRepository auditLogRepository
    ) {
        this.imageRepository = imageRepository;
        this.destinationRepository = destinationRepository;
        this.wikimediaSearchService = wikimediaSearchService;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
    }

    public record VerifyImageRequest(String verificationStatus) {}

    public record SelectCandidateRequest(
        @NotBlank String imageUrl,
        String sourceUrl,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        String imageHash,
        Integer width,
        Integer height
    ) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationImage>> listAllImages() {
        return ApiResponse.ok("Danh sách ảnh địa điểm & bản quyền.", imageRepository.findAllByOrderByDestinationIdAscIdAsc());
    }

    @GetMapping("/candidates")
    public ApiResponse<List<WikimediaImageSearchService.CandidateImage>> searchWikimediaCandidates(
        @RequestParam String q,
        @RequestParam(defaultValue = "8") int limit
    ) {
        return ApiResponse.ok(
            "Danh sách ảnh ứng viên Wikimedia Commons có giấy phép mở.",
            wikimediaSearchService.searchCandidates(q, limit)
        );
    }

    @PostMapping("/{destinationId}/select")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<DestinationImage> selectCoverImage(
        Principal principal,
        @PathVariable Long destinationId,
        @Valid @RequestBody SelectCandidateRequest req
    ) {
        UserAccount admin = requireAdminUser(principal);
        Destination dest = destinationRepository.findById(destinationId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy địa điểm."));

        // Bỏ cờ cover ở các ảnh cũ của địa điểm này
        List<DestinationImage> existing = imageRepository.findByDestinationIdOrderByIsCoverDescIdAsc(destinationId);
        for (DestinationImage old : existing) {
            if (old.isCover()) {
                old.setCover(false);
                imageRepository.save(old);
            }
        }

        DestinationImage saved = imageRepository.save(new DestinationImage(
            destinationId,
            req.imageUrl().trim(),
            req.sourceUrl(),
            req.author(),
            req.license(),
            req.licenseUrl(),
            req.attribution(),
            req.imageHash(),
            req.width(),
            req.height(),
            true,
            "VERIFIED"
        ));

        dest.updateCoverImage(saved.getImageUrl(), saved.getSourceUrl());
        destinationRepository.save(dest);

        auditLogRepository.save(new AdminAuditLog(
            admin.getId(),
            "DESTINATION_IMAGE_SELECTED",
            "DESTINATION",
            String.valueOf(destinationId),
            "SUCCESS",
            "Selected verified Wikimedia cover image: " + saved.getImageUrl(),
            null,
            null
        ));

        return ApiResponse.ok("Đã lưu và xác minh ảnh đại diện mới cho địa điểm.", saved);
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
