package vn.tripmate.admin;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.AdminDestinationImageController.*;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.admin.service.WikimediaImageSearchService;
import vn.tripmate.destination.dto.Phase06aDtos.DestinationDetailDto;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.entity.DestinationImage;
import vn.tripmate.destination.repository.DestinationImageHistoryRepository;
import vn.tripmate.destination.repository.DestinationImageRepository;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.media.MediaFileController;
import vn.tripmate.media.StorageService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_p171_media;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class Phase171MediaManagementTest {

    @TempDir
    static Path tempUploadDir;

    @DynamicPropertySource
    static void registerProps(DynamicPropertyRegistry registry) {
        registry.add("tripmate.storage.upload-dir", () -> tempUploadDir.toString());
    }

    @Autowired private AdminDestinationImageController controller;
    @Autowired private MediaFileController mediaFileController;
    @Autowired private StorageService storageService;
    @Autowired private DestinationRepository destinationRepository;
    @Autowired private DestinationImageRepository imageRepository;
    @Autowired private DestinationImageHistoryRepository historyRepository;
    @Autowired private AdminAuditLogRepository auditLogRepository;
    @Autowired private DestinationService destinationService;
    @Autowired private UserRepository userRepository;

    private static byte[] makeJpegBytes(Color color, int w, int h) throws Exception {
        BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(color);
        g.fillRect(0, 0, w, h);
        g.setColor(Color.WHITE);
        g.fillOval(w / 4, h / 4, w / 2, h / 2);
        g.dispose();
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, "jpg", bos);
        return bos.toByteArray();
    }

    private java.security.Principal createTestAdminPrincipal() {
        String email = "p171-admin-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.local";
        userRepository.saveAndFlush(UserAccount.createAdmin("Phase 17.1 Test Admin", email, "test-encoded-password-hash"));
        return () -> email;
    }

    private Destination createTestDestination(String slug, String name) {
        return destinationRepository.saveAndFlush(new Destination(
            slug, name, "Mô tả ngắn", "Mô tả chi tiết địa điểm kiểm thử Phase 17.1",
            "Miền Trung", "Thừa Thiên Huế", "Văn hóa", "chùa,sông",
            "Huế", 16.453, 107.545, 0L, 50000L, 90,
            "/images/destinations/hue/chua-thien-mu-song-huong.webp",
            null, null, "ACTIVE",
            "chua thien mu hue test " + slug
        ));
    }

    @Test
    void uploadReplaceGallerySoftDeleteRestoreDuplicateAndHistoryWorkEndToEnd() throws Exception {
        java.security.Principal admin = createTestAdminPrincipal();
        Destination dest = createTestDestination("p171-dest-" + UUID.randomUUID().toString().substring(0, 8), "Chùa Thiên Mụ QA");
        String initialCover = dest.getCoverImageUrl();

        // TEST 01 & 02: Upload real JPEG image and set as cover
        byte[] img1Bytes = makeJpegBytes(new Color(16, 61, 53), 1200, 750);
        MockMultipartFile file1 = new MockMultipartFile("file", "thien-mu-1.jpg", "image/jpeg", img1Bytes);
        var up1 = controller.uploadImage(admin, dest.getId(), file1, true, "Chùa Thiên Mụ mới", "Ảnh test", "QA", "Owned", null, false);
        assertThat(up1.data().image().getImageUrl()).startsWith("/api/media/");
        assertThat(up1.data().image().getThumbnailUrl()).contains("-thumb.");
        assertThat(up1.data().destinationCoverUrl()).isEqualTo(up1.data().image().getImageUrl());

        // TEST 03: Destination Detail API immediately reflects new cover + gallery
        DestinationDetailDto detail = destinationService.getDetail(dest.getSlug());
        assertThat(detail.destination().coverImageUrl()).isEqualTo(up1.data().image().getImageUrl());
        assertThat(detail.gallery()).hasSize(1);

        // Public /api/media/{key} serves real JPEG bytes with nosniff
        String key1 = up1.data().image().getStorageKey();
        var mediaResp = mediaFileController.getMedia(key1);
        assertThat(mediaResp.getHeaders().getContentType()).isEqualTo(MediaType.IMAGE_JPEG);
        assertThat(mediaResp.getHeaders().getFirst("X-Content-Type-Options")).isEqualTo("nosniff");
        assertThat(mediaResp.getBody()).isNotEmpty();

        // TEST 10: Duplicate SHA-256 rejected with 409 CONFLICT
        MockMultipartFile dupFile = new MockMultipartFile("file", "thien-mu-dup.jpg", "image/jpeg", img1Bytes);
        ResponseStatusException dupEx = assertThrows(ResponseStatusException.class, () ->
            controller.uploadImage(admin, dest.getId(), dupFile, false, "Dup", null, null, null, null, false)
        );
        assertThat(dupEx.getStatusCode().value()).isEqualTo(409);

        // TEST 08: Upload 2nd distinct image into gallery, reorder, set as cover
        byte[] img2Bytes = makeJpegBytes(new Color(8, 127, 115), 1000, 625);
        MockMultipartFile file2 = new MockMultipartFile("file", "thien-mu-2.jpg", "image/jpeg", img2Bytes);
        var up2 = controller.uploadImage(admin, dest.getId(), file2, false, "Góc sông Hương", "Ảnh 2", "QA", "Owned", null, false);
        assertThat(destinationService.getDetail(dest.getSlug()).gallery()).hasSize(2);
        assertThat(destinationService.getDetail(dest.getSlug()).destination().coverImageUrl())
            .isEqualTo(up1.data().image().getImageUrl());

        controller.reorderImages(admin, dest.getId(),
            new ReorderImagesRequest(List.of(up2.data().image().getId(), up1.data().image().getId())));
        controller.setAsCover(admin, up2.data().image().getId());
        assertThat(destinationService.getDetail(dest.getSlug()).destination().coverImageUrl())
            .isEqualTo(up2.data().image().getImageUrl());

        // TEST 16: Concurrent Admin edit with stale expectedCoverUrl -> 409 CONFLICT
        ResponseStatusException conflictEx = assertThrows(ResponseStatusException.class, () ->
            controller.selectCoverImage(admin, dest.getId(), new SelectCandidateRequest(
                "https://upload.wikimedia.org/wikipedia/commons/test.jpg",
                "https://commons.wikimedia.org/wiki/File:Test.jpg",
                "Author", "CC BY-SA 4.0", null, "Attr", "sha", 800, 600,
                true, "Alt", null, initialCover // stale cover URL!
            ))
        );
        assertThat(conflictEx.getStatusCode().value()).isEqualTo(409);

        // TEST 09: Soft-delete active cover switches to remaining image, then restore old cover
        controller.deleteImage(admin, up2.data().image().getId(), up1.data().image().getId());
        assertThat(destinationService.getDetail(dest.getSlug()).destination().coverImageUrl())
            .isEqualTo(up1.data().image().getImageUrl());
        assertThat(imageRepository.findById(up2.data().image().getId()).orElseThrow().isDeleted()).isTrue();

        controller.restoreImage(admin, up2.data().image().getId(), true);
        assertThat(destinationService.getDetail(dest.getSlug()).destination().coverImageUrl())
            .isEqualTo(up2.data().image().getImageUrl());

        // TEST 13: Overview includes newly created destination dynamically (not capped at 35)
        var overview = controller.getOverview(dest.getName(), null, null, null, null, false, "updated_desc", 0, 18);
        assertThat(overview.data().items()).anyMatch(c -> c.destinationId().equals(dest.getId()));
        assertThat(overview.data().stats().storageBytes()).isGreaterThan(0);

        // History & Audit log persisted
        assertThat(historyRepository.findTop50ByDestinationIdOrderByCreatedAtDescIdDesc(dest.getId())).isNotEmpty();
        assertThat(auditLogRepository.findAll()).anyMatch(l -> l.getActionType().startsWith("DESTINATION_IMAGE_"));
    }

    @Test
    void rejectsInvalidMimeExecutableAndOversizedFilesAndPathTraversal() {
        // Fake executable renamed .jpg -> rejected by magic bytes!
        byte[] fakeBytes = "MZ\u0090\u0000not-an-image-executable-content".getBytes(StandardCharsets.UTF_8);
        ResponseStatusException badMime = assertThrows(ResponseStatusException.class, () ->
            storageService.storeDestinationImage(fakeBytes, "shell.jpg", "image/jpeg")
        );
        assertThat(badMime.getStatusCode().value()).isEqualTo(400);

        // Oversized (> 10MB) -> 413
        byte[] tooBig = new byte[10 * 1024 * 1024 + 1024];
        ResponseStatusException bigEx = assertThrows(ResponseStatusException.class, () ->
            storageService.storeDestinationImage(tooBig, "huge.jpg", "image/jpeg")
        );
        assertThat(bigEx.getStatusCode().value()).isEqualTo(413);

        // Path traversal rejected
        assertThat(storageService.read("../.env")).isEmpty();
        assertThat(storageService.read("..\\pom.xml")).isEmpty();

        // Wikimedia URL allowlist
        assertThat(WikimediaImageSearchService.isAllowedWikimediaUrl("https://upload.wikimedia.org/wikipedia/commons/a/ab/Photo.jpg")).isTrue();
        assertThat(WikimediaImageSearchService.isAllowedWikimediaUrl("https://evil.example.com/payload.jpg")).isFalse();
        assertThat(WikimediaImageSearchService.isAllowedWikimediaUrl("javascript:alert(1)")).isFalse();
    }
}
