package vn.tripmate.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.io.IOException;
import java.security.Principal;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.admin.service.WikimediaImageSearchService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.entity.DestinationImage;
import vn.tripmate.destination.entity.DestinationImageHistory;
import vn.tripmate.destination.repository.DestinationImageHistoryRepository;
import vn.tripmate.destination.repository.DestinationImageRepository;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.media.StorageService;

@RestController
@RequestMapping("/api/admin/destinations/images")
public class AdminDestinationImageController {

    private final DestinationImageRepository imageRepository;
    private final DestinationImageHistoryRepository historyRepository;
    private final DestinationRepository destinationRepository;
    private final WikimediaImageSearchService wikimediaSearchService;
    private final StorageService storageService;
    private final UserRepository userRepository;
    private final AdminAuditLogRepository auditLogRepository;

    public AdminDestinationImageController(
        DestinationImageRepository imageRepository,
        DestinationImageHistoryRepository historyRepository,
        DestinationRepository destinationRepository,
        WikimediaImageSearchService wikimediaSearchService,
        StorageService storageService,
        UserRepository userRepository,
        AdminAuditLogRepository auditLogRepository
    ) {
        this.imageRepository = imageRepository;
        this.historyRepository = historyRepository;
        this.destinationRepository = destinationRepository;
        this.wikimediaSearchService = wikimediaSearchService;
        this.storageService = storageService;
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
        Integer height,
        Boolean setAsCover,
        String altText,
        String description,
        String expectedCoverUrl
    ) {}

    public record UpdateImageMetaRequest(
        String altText,
        String description,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        String sourceUrl,
        String verificationStatus,
        Long expectedVersion
    ) {}

    public record ReorderImagesRequest(List<Long> orderedImageIds) {}

    public record DeleteImageRequest(Long replacementCoverImageId) {}

    public record MediaStatsDto(
        long totalDestinations,
        long totalImages,
        long activeImages,
        long destinationsMissingCover,
        long pendingImages,
        long brokenOrRejectedImages,
        long duplicateHashGroups,
        long deletedImages,
        long storageBytes,
        String storageProvider
    ) {}

    public record DestinationMediaCardDto(
        Long destinationId,
        String slug,
        String name,
        String province,
        String region,
        String category,
        String coverImageUrl,
        String sourceUrl,
        String activeImageStatus,
        String activeSourceType,
        String activeAuthor,
        String activeLicense,
        Long activeCoverImageId,
        int imageCount,
        int deletedCount,
        int pendingCount,
        boolean missingCover,
        Instant updatedAt,
        List<DestinationImage> images
    ) {}

    public record MediaOverviewResponse(
        MediaStatsDto stats,
        List<DestinationMediaCardDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        List<String> provinces,
        List<String> categories
    ) {}

    public record UploadImageResponse(
        DestinationImage image,
        boolean duplicateDetected,
        List<Long> duplicateImageIds,
        String destinationCoverUrl
    ) {}

    // ---- 1. Overview (DB-first, paginated, real stats — NO hardcoded 35) ----

    @GetMapping("/overview")
    @Transactional(readOnly = true)
    public ApiResponse<MediaOverviewResponse> getOverview(
        @RequestParam(required = false) Long destinationId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String province,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String source,
        @RequestParam(defaultValue = "false") boolean missingOnly,
        @RequestParam(defaultValue = "updated_desc") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "18") int size
    ) {
        return getOverviewInternal(destinationId, q, province, category, status, source, missingOnly, sort, page, size);
    }

    public ApiResponse<MediaOverviewResponse> getOverview(
        String q,
        String province,
        String category,
        String status,
        String source,
        boolean missingOnly,
        String sort,
        int page,
        int size
    ) {
        return getOverviewInternal(null, q, province, category, status, source, missingOnly, sort, page, size);
    }

    private ApiResponse<MediaOverviewResponse> getOverviewInternal(
        Long destinationId,
        String q,
        String province,
        String category,
        String status,
        String source,
        boolean missingOnly,
        String sort,
        int page,
        int size
    ) {
        List<Destination> allDests = destinationRepository.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE");
        List<DestinationImage> allImgs = imageRepository.findAllByOrderByDestinationIdAscIdAsc();

        Map<Long, List<DestinationImage>> byDest = new HashMap<>();
        long activeCount = 0;
        long pendingCount = 0;
        long rejectedCount = 0;
        long deletedCount = 0;
        Map<String, Integer> hashCounts = new HashMap<>();

        for (DestinationImage img : allImgs) {
            byDest.computeIfAbsent(img.getDestinationId(), k -> new ArrayList<>()).add(img);
            if (img.isDeleted()) {
                deletedCount++;
            } else {
                activeCount++;
                String st = safeUpper(img.getVerificationStatus());
                if ("PENDING".equals(st) || "IMPORTED_CANDIDATE".equals(st) || "CANDIDATE_IMPORTED".equals(st)) {
                    pendingCount++;
                } else if ("REJECTED".equals(st) || "BROKEN".equals(st)) {
                    rejectedCount++;
                }
                if (img.getImageHash() != null && !img.getImageHash().isBlank()) {
                    hashCounts.merge(img.getImageHash().trim(), 1, Integer::sum);
                }
            }
        }
        long duplicateGroups = hashCounts.values().stream().filter(c -> c > 1).count();

        List<DestinationMediaCardDto> cards = new ArrayList<>();
        long missingCovers = 0;
        for (Destination d : allDests) {
            List<DestinationImage> dImgs = byDest.getOrDefault(d.getId(), List.of());
            List<DestinationImage> activeImgs = dImgs.stream()
                .filter(i -> !i.isDeleted())
                .sorted(Comparator.comparing(DestinationImage::isCover).reversed()
                    .thenComparingInt(DestinationImage::getDisplayOrder)
                    .thenComparingLong(DestinationImage::getId))
                .toList();
            int delCnt = (int) dImgs.stream().filter(DestinationImage::isDeleted).count();
            int pendCnt = (int) activeImgs.stream()
                .filter(i -> {
                    String s = safeUpper(i.getVerificationStatus());
                    return "PENDING".equals(s) || "IMPORTED_CANDIDATE".equals(s) || "CANDIDATE_IMPORTED".equals(s);
                })
                .count();

            DestinationImage coverRec = activeImgs.stream().filter(DestinationImage::isCover).findFirst()
                .orElse(activeImgs.isEmpty() ? null : activeImgs.getFirst());

            String effectiveCover = (d.getCoverImageUrl() != null && !d.getCoverImageUrl().isBlank())
                ? d.getCoverImageUrl()
                : (coverRec != null ? coverRec.getImageUrl() : null);
            boolean missing = effectiveCover == null || effectiveCover.isBlank();
            if (missing) missingCovers++;

            List<DestinationImage> orderedAll = new ArrayList<>(activeImgs);
            dImgs.stream().filter(DestinationImage::isDeleted).forEach(orderedAll::add);

            Instant latestUpdate = d.getUpdatedAt();
            for (DestinationImage i : dImgs) {
                if (i.getUpdatedAt() != null && (latestUpdate == null || i.getUpdatedAt().isAfter(latestUpdate))) {
                    latestUpdate = i.getUpdatedAt();
                }
            }

            cards.add(new DestinationMediaCardDto(
                d.getId(), d.getSlug(), d.getName(), d.getProvince(), d.getRegion(), d.getCategory(),
                effectiveCover,
                coverRec != null && coverRec.getSourceUrl() != null ? coverRec.getSourceUrl() : d.getSourceUrl(),
                coverRec != null ? coverRec.getVerificationStatus() : (missing ? "MISSING" : d.getVerificationStatus()),
                coverRec != null ? coverRec.getSourceType() : (missing ? "NONE" : "SEED"),
                coverRec != null ? coverRec.getAuthor() : null,
                coverRec != null ? coverRec.getLicense() : null,
                coverRec != null ? coverRec.getId() : null,
                activeImgs.size(),
                delCnt,
                pendCnt,
                missing,
                latestUpdate,
                orderedAll
            ));
        }

        List<String> provinces = allDests.stream().map(Destination::getProvince).filter(Objects::nonNull).distinct().sorted().toList();
        List<String> categories = allDests.stream().map(Destination::getCategory).filter(Objects::nonNull).distinct().sorted().toList();

        String normQ = normalize(q);
        String normProv = normalize(province);
        String normCat = normalize(category);
        String normStatus = safeUpper(status);
        String normSource = safeUpper(source);

        List<DestinationMediaCardDto> filtered = cards.stream()
            .filter(c -> destinationId == null || destinationId.equals(c.destinationId()))
            .filter(c -> normQ.isEmpty() || normalize(c.name()).contains(normQ) || normalize(c.province()).contains(normQ) || normalize(c.slug()).contains(normQ))
            .filter(c -> normProv.isEmpty() || "all".equals(normProv) || normalize(c.province()).equals(normProv))
            .filter(c -> normCat.isEmpty() || "all".equals(normCat) || normalize(c.category()).equals(normCat))
            .filter(c -> !missingOnly || c.missingCover())
            .filter(c -> normStatus.isEmpty() || "ALL".equals(normStatus) || matchesStatus(c.activeImageStatus(), normStatus))
            .filter(c -> normSource.isEmpty() || "ALL".equals(normSource) || normSource.equalsIgnoreCase(c.activeSourceType()))
            .toList();

        List<DestinationMediaCardDto> sorted = new ArrayList<>(filtered);
        if ("name_asc".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparing(DestinationMediaCardDto::name, String.CASE_INSENSITIVE_ORDER));
        } else if ("province".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparing(DestinationMediaCardDto::province).thenComparing(DestinationMediaCardDto::name));
        } else if ("count_desc".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparingInt(DestinationMediaCardDto::imageCount).reversed());
        } else {
            sorted.sort(Comparator.comparing(
                DestinationMediaCardDto::updatedAt,
                Comparator.nullsLast(Comparator.reverseOrder())
            ));
        }

        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        int total = sorted.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) total / safeSize));
        int from = Math.min(safePage * safeSize, total);
        int to = Math.min(from + safeSize, total);

        MediaStatsDto stats = new MediaStatsDto(
            allDests.size(),
            allImgs.size(),
            activeCount,
            missingCovers,
            pendingCount,
            rejectedCount,
            duplicateGroups,
            deletedCount,
            storageService.totalStoredBytes(),
            storageService.providerName()
        );

        return ApiResponse.ok(
            "Tổng quan kho hình ảnh địa điểm từ cơ sở dữ liệu.",
            new MediaOverviewResponse(stats, sorted.subList(from, to), safePage, safeSize, total, totalPages, provinces, categories)
        );
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationImage>> listAllImages(
        @RequestParam(defaultValue = "false") boolean includeDeleted,
        @RequestParam(required = false) String q
    ) {
        List<DestinationImage> list = includeDeleted
            ? imageRepository.findAllByOrderByDestinationIdAscIdAsc()
            : imageRepository.findAllByIsDeletedFalseOrderByDestinationIdAscIsCoverDescDisplayOrderAscIdAsc();
        String normQ = normalize(q);
        if (!normQ.isEmpty()) {
            list = list.stream().filter(i ->
                normalize(i.getAltText()).contains(normQ)
                    || normalize(i.getDescription()).contains(normQ)
                    || normalize(i.getAuthor()).contains(normQ)
                    || normalize(i.getImageUrl()).contains(normQ)
            ).toList();
        }
        return ApiResponse.ok("Danh sách ảnh địa điểm & bản quyền.", list);
    }

    @GetMapping("/destination/{destinationId}")
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationImage>> listByDestination(@PathVariable Long destinationId) {
        return ApiResponse.ok(
            "Thư viện ảnh của địa điểm.",
            imageRepository.findByDestinationIdOrderByIsDeletedAscIsCoverDescDisplayOrderAscIdAsc(destinationId)
        );
    }

    @GetMapping("/destination/{destinationId}/history")
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationImageHistory>> getDestinationHistory(@PathVariable Long destinationId) {
        return ApiResponse.ok(
            "Lịch sử thay đổi hình ảnh địa điểm.",
            historyRepository.findTop50ByDestinationIdOrderByCreatedAtDescIdDesc(destinationId)
        );
    }

    // ---- 2. Wikimedia Commons Candidate Search (structured status & error distinction) ----

    @GetMapping("/candidates")
    public ApiResponse<List<WikimediaImageSearchService.CandidateImage>> searchWikimediaCandidates(
        @RequestParam String q,
        @RequestParam(defaultValue = "8") int limit
    ) {
        WikimediaImageSearchService.SearchResult res = wikimediaSearchService.searchCandidatesDetailed(q, limit);
        if ("RATE_LIMITED".equals(res.status())) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, res.message());
        }
        if ("TIMEOUT".equals(res.status())) {
            throw new ResponseStatusException(HttpStatus.GATEWAY_TIMEOUT, res.message());
        }
        if ("ERROR".equals(res.status())) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, res.message());
        }
        return ApiResponse.ok(res.message(), res.items());
    }

    // ---- 3. Real Multipart Upload (JPG / JPEG / PNG / WebP, max 10MB, SHA-256 dedup, thumbnail) ----

    @PostMapping(value = "/{destinationId}/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<UploadImageResponse> uploadImage(
        Principal principal,
        @PathVariable Long destinationId,
        @RequestPart("file") MultipartFile file,
        @RequestParam(defaultValue = "true") boolean setAsCover,
        @RequestParam(required = false) String altText,
        @RequestParam(required = false) String description,
        @RequestParam(required = false) String author,
        @RequestParam(required = false) String license,
        @RequestParam(required = false) String sourceUrl,
        @RequestParam(defaultValue = "false") boolean allowDuplicate
    ) {
        UserAccount admin = requireAdminUser(principal);
        Destination dest = destinationRepository.findById(destinationId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy địa điểm."));

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tệp hình ảnh để tải lên.");
        }

        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đọc nội dung tệp tải lên.");
        }

        // Store on disk (validates size <= 10MB, magic bytes, pixel bounds, strips EXIF, creates thumbnail)
        StorageService.StoredImage stored = storageService.storeDestinationImage(
            rawBytes, file.getOriginalFilename(), file.getContentType()
        );

        try {
            List<DestinationImage> dups = imageRepository.findByImageHashAndIsDeletedFalse(stored.sha256());
            if (!dups.isEmpty() && !allowDuplicate) {
                storageService.deleteQuietly(stored.storageKey());
                if (!stored.storageKey().equals(stored.thumbnailKey())) {
                    storageService.deleteQuietly(stored.thumbnailKey());
                }
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ảnh này đã tồn tại trong thư viện (trùng mã SHA-256 với ảnh #" + dups.getFirst().getId()
                        + "). Vui lòng chọn lại ảnh từ Thư viện hoặc xác nhận vẫn tải lên."
                );
            }

            String oldCoverUrl = dest.getCoverImageUrl();
            int nextOrder = imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(destinationId).size();

            if (setAsCover) {
                clearExistingCoverFlags(destinationId);
            }

            String safeAuthor = (author != null && !author.isBlank()) ? author.trim() : admin.getName();
            String safeLicense = (license != null && !license.isBlank()) ? license.trim() : "Admin Upload / Owned";
            String safeAlt = (altText != null && !altText.isBlank()) ? altText.trim() : dest.getName();
            String attribution = safeAuthor + " (" + safeLicense + ")";

            DestinationImage img = new DestinationImage(
                destinationId,
                stored.publicUrl(),
                sourceUrl != null && !sourceUrl.isBlank() ? sourceUrl.trim() : null,
                safeAuthor,
                safeLicense,
                null,
                attribution,
                stored.sha256(),
                stored.width() > 0 ? stored.width() : null,
                stored.height() > 0 ? stored.height() : null,
                setAsCover,
                "VERIFIED"
            );
            img.applyUploadMeta(
                stored.thumbnailUrl(),
                stored.storageKey(),
                storageService.providerName(),
                "UPLOAD",
                stored.mimeType(),
                stored.sizeBytes(),
                safeAlt,
                description != null ? description.trim() : null,
                nextOrder,
                admin.getId()
            );
            DestinationImage saved = imageRepository.saveAndFlush(img);

            if (setAsCover) {
                dest.updateCoverImage(saved.getImageUrl(), saved.getSourceUrl());
                destinationRepository.saveAndFlush(dest);
            }

            recordHistoryAndAudit(
                admin.getId(), destinationId, saved.getId(),
                setAsCover ? "UPLOAD_COVER" : "UPLOAD_GALLERY",
                oldCoverUrl, setAsCover ? saved.getImageUrl() : oldCoverUrl,
                "Uploaded " + stored.mimeType() + " (" + (stored.sizeBytes() / 1024) + " KB, " + stored.width() + "x" + stored.height() + ")"
            );

            List<Long> dupIds = dups.stream().map(DestinationImage::getId).toList();
            return ApiResponse.ok(
                setAsCover ? "Đã tải ảnh lên và cập nhật ảnh bìa địa điểm." : "Đã thêm ảnh vào thư viện địa điểm.",
                new UploadImageResponse(saved, !dupIds.isEmpty(), dupIds, dest.getCoverImageUrl())
            );
        } catch (RuntimeException ex) {
            // Rollback disk files if DB persistence fails (except Conflict where already deleted)
            if (!(ex instanceof ResponseStatusException rse && rse.getStatusCode().value() == 409)) {
                storageService.deleteQuietly(stored.storageKey());
                if (!stored.storageKey().equals(stored.thumbnailKey())) {
                    storageService.deleteQuietly(stored.thumbnailKey());
                }
            }
            throw ex;
        }
    }

    // ---- 4. Select Wikimedia Candidate (or reuse allowed URL) ----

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

        // Validate allowed URL sources (never accept arbitrary unsafe schemes)
        String trimmedUrl = req.imageUrl().trim();
        boolean isInternal = trimmedUrl.startsWith("/api/media/") || trimmedUrl.startsWith("/images/destinations/");
        if (!isInternal && !WikimediaImageSearchService.isAllowedWikimediaUrl(trimmedUrl)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Chỉ cho phép URL từ Wikimedia Commons (https://*.wikimedia.org) hoặc ảnh nội bộ TripMate."
            );
        }

        // Optimistic concurrency guard when two admins edit the same destination simultaneously (TEST 16)
        if (req.expectedCoverUrl() != null && !Objects.equals(req.expectedCoverUrl(), dest.getCoverImageUrl())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ảnh bìa địa điểm vừa được một Admin khác cập nhật. Vui lòng làm mới trước khi lưu."
            );
        }

        boolean asCover = req.setAsCover() == null || req.setAsCover();
        String oldCoverUrl = dest.getCoverImageUrl();
        int nextOrder = imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(destinationId).size();

        if (asCover) {
            clearExistingCoverFlags(destinationId);
        }

        DestinationImage img = new DestinationImage(
            destinationId,
            trimmedUrl,
            req.sourceUrl(),
            req.author(),
            req.license(),
            req.licenseUrl(),
            req.attribution(),
            req.imageHash(),
            req.width(),
            req.height(),
            asCover,
            "VERIFIED"
        );
        img.applyUploadMeta(
            trimmedUrl,
            null,
            isInternal ? (trimmedUrl.startsWith("/api/media/") ? "LOCAL_UPLOAD" : "LOCAL_STATIC") : "WIKIMEDIA",
            isInternal ? (trimmedUrl.startsWith("/api/media/") ? "UPLOAD" : "SEED") : "WIKIMEDIA",
            null,
            null,
            req.altText() != null && !req.altText().isBlank() ? req.altText().trim() : dest.getName(),
            req.description() != null ? req.description().trim() : null,
            nextOrder,
            admin.getId()
        );
        DestinationImage saved = imageRepository.saveAndFlush(img);

        if (asCover) {
            dest.updateCoverImage(saved.getImageUrl(), saved.getSourceUrl());
            destinationRepository.saveAndFlush(dest);
        }

        recordHistoryAndAudit(
            admin.getId(), destinationId, saved.getId(),
            asCover ? "WIKIMEDIA_SELECT_COVER" : "WIKIMEDIA_ADD_GALLERY",
            oldCoverUrl, asCover ? saved.getImageUrl() : oldCoverUrl,
            "Selected image (" + (req.license() != null ? req.license() : "verified") + "): " + saved.getImageUrl()
        );

        return ApiResponse.ok(
            asCover ? "Đã lưu và cập nhật ảnh bìa mới cho địa điểm." : "Đã thêm ảnh ứng viên vào thư viện địa điểm.",
            saved
        );
    }

    // ---- 5. Set existing image as active cover ----

    @PostMapping("/{imageId}/set-cover")
    @Transactional
    public ApiResponse<DestinationImage> setAsCover(Principal principal, @PathVariable Long imageId) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        if (img.isDeleted()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đặt ảnh đã xóa làm ảnh bìa. Hãy khôi phục ảnh trước.");
        }
        Destination dest = destinationRepository.findById(img.getDestinationId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy địa điểm."));

        String oldCoverUrl = dest.getCoverImageUrl();
        clearExistingCoverFlags(dest.getId());
        img.setCover(true);
        img.markVerification("VERIFIED");
        DestinationImage saved = imageRepository.saveAndFlush(img);

        dest.updateCoverImage(saved.getImageUrl(), saved.getSourceUrl());
        destinationRepository.saveAndFlush(dest);

        recordHistoryAndAudit(
            admin.getId(), dest.getId(), saved.getId(),
            "SET_COVER",
            oldCoverUrl, saved.getImageUrl(),
            "Set existing image #" + saved.getId() + " as cover"
        );
        return ApiResponse.ok("Đã đặt làm ảnh bìa cho " + dest.getName() + ".", saved);
    }

    // ---- 6. Edit metadata & verification (with optimistic locking) ----

    @PatchMapping("/{imageId}")
    @Transactional
    public ApiResponse<DestinationImage> updateMetadata(
        Principal principal,
        @PathVariable Long imageId,
        @RequestBody UpdateImageMetaRequest req
    ) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        if (req.expectedVersion() != null && req.expectedVersion() != img.getVersion()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dữ liệu ảnh vừa được Admin khác thay đổi. Vui lòng tải lại.");
        }
        img.updateMetadata(req.altText(), req.description(), req.author(), req.license(), req.licenseUrl(), req.attribution(), req.sourceUrl());
        if (req.verificationStatus() != null && !req.verificationStatus().isBlank()) {
            img.markVerification(req.verificationStatus().trim().toUpperCase(Locale.ROOT));
        }
        try {
            DestinationImage saved = imageRepository.saveAndFlush(img);
            recordHistoryAndAudit(
                admin.getId(), saved.getDestinationId(), saved.getId(),
                "UPDATE_META",
                saved.getImageUrl(), saved.getImageUrl(),
                "Updated metadata/status=" + saved.getVerificationStatus()
            );
            return ApiResponse.ok("Đã cập nhật thông tin hình ảnh.", saved);
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Xung đột cập nhật đồng thời. Vui lòng làm mới dữ liệu.");
        }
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
        DestinationImage saved = imageRepository.saveAndFlush(img);
        recordHistoryAndAudit(
            admin.getId(), saved.getDestinationId(), saved.getId(),
            "VERIFY",
            saved.getImageUrl(), saved.getImageUrl(),
            "status=" + status
        );
        return ApiResponse.ok("Đã cập nhật trạng thái kiểm duyệt ảnh.", saved);
    }

    // ---- 7. Reorder gallery ----

    @PutMapping("/destination/{destinationId}/reorder")
    @Transactional
    public ApiResponse<List<DestinationImage>> reorderImages(
        Principal principal,
        @PathVariable Long destinationId,
        @RequestBody ReorderImagesRequest req
    ) {
        UserAccount admin = requireAdminUser(principal);
        List<DestinationImage> existing = imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(destinationId);
        Map<Long, DestinationImage> byId = new HashMap<>();
        existing.forEach(i -> byId.put(i.getId(), i));

        List<Long> orderedIds = req.orderedImageIds() == null ? List.of() : req.orderedImageIds();
        int idx = 0;
        for (Long id : orderedIds) {
            DestinationImage img = byId.get(id);
            if (img != null) {
                img.setDisplayOrder(idx++);
                imageRepository.save(img);
            }
        }
        recordHistoryAndAudit(admin.getId(), destinationId, null, "REORDER", null, null, "Reordered " + idx + " images");
        return ApiResponse.ok(
            "Đã cập nhật thứ tự thư viện ảnh.",
            imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(destinationId)
        );
    }

    // ---- 8. Soft delete & Restore (never leaves Destination.coverImageUrl pointing to deleted image) ----

    @DeleteMapping("/{imageId}")
    @Transactional
    public ApiResponse<Void> deleteImage(
        Principal principal,
        @PathVariable Long imageId,
        @RequestParam(required = false) Long replacementCoverImageId
    ) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        if (img.isDeleted()) {
            return ApiResponse.ok("Ảnh này đã được đưa vào lưu trữ trước đó.", null);
        }

        Destination dest = destinationRepository.findById(img.getDestinationId()).orElse(null);
        String oldCoverUrl = dest != null ? dest.getCoverImageUrl() : img.getImageUrl();
        String newCoverUrl = oldCoverUrl;

        if (img.isCover() && dest != null) {
            List<DestinationImage> others = imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(dest.getId())
                .stream()
                .filter(o -> !o.getId().equals(img.getId()))
                .toList();

            DestinationImage replacement = null;
            if (replacementCoverImageId != null) {
                replacement = others.stream()
                    .filter(o -> o.getId().equals(replacementCoverImageId))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh thay thế không hợp lệ."));
            } else if (!others.isEmpty()) {
                replacement = others.getFirst();
            }

            if (replacement != null) {
                replacement.setCover(true);
                imageRepository.save(replacement);
                dest.updateCoverImage(replacement.getImageUrl(), replacement.getSourceUrl());
                newCoverUrl = replacement.getImageUrl();
            } else {
                // No replacement remains — clear cover cleanly so Destination never points to deleted image
                dest.updateAdminFields(
                    dest.getName(), dest.getShortDescription(), dest.getDescription(),
                    dest.getRegion(), dest.getProvince(), dest.getCategory(), dest.getTagsCsv(),
                    dest.getAddress(), dest.getLatitude(), dest.getLongitude(),
                    dest.getEstimatedMinCostVnd(), dest.getEstimatedMaxCostVnd(), dest.getSuggestedDurationMinutes(),
                    null, dest.getWebsiteUrl(), dest.getSourceUrl(), dest.getSearchNormalized()
                );
                newCoverUrl = null;
            }
            destinationRepository.save(dest);
        }

        img.softDelete(admin.getId());
        imageRepository.saveAndFlush(img);

        recordHistoryAndAudit(
            admin.getId(), img.getDestinationId(), img.getId(),
            "SOFT_DELETE",
            oldCoverUrl, newCoverUrl,
            "Soft-deleted image #" + img.getId() + " (" + img.getImageUrl() + ")"
        );
        return ApiResponse.ok("Đã chuyển ảnh vào lưu trữ (có thể khôi phục).", null);
    }

    @PostMapping("/{imageId}/restore")
    @Transactional
    public ApiResponse<DestinationImage> restoreImage(
        Principal principal,
        @PathVariable Long imageId,
        @RequestParam(defaultValue = "false") boolean setAsCover
    ) {
        UserAccount admin = requireAdminUser(principal);
        DestinationImage img = imageRepository.findById(imageId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh địa điểm."));
        Destination dest = destinationRepository.findById(img.getDestinationId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy địa điểm."));

        String oldCoverUrl = dest.getCoverImageUrl();
        img.restore();
        if (setAsCover || oldCoverUrl == null || oldCoverUrl.isBlank()) {
            clearExistingCoverFlags(dest.getId());
            img.setCover(true);
            dest.updateCoverImage(img.getImageUrl(), img.getSourceUrl());
            destinationRepository.save(dest);
        }
        DestinationImage saved = imageRepository.saveAndFlush(img);

        recordHistoryAndAudit(
            admin.getId(), dest.getId(), saved.getId(),
            "RESTORE",
            oldCoverUrl, dest.getCoverImageUrl(),
            "Restored image #" + saved.getId() + (saved.isCover() ? " as cover" : "")
        );
        return ApiResponse.ok("Đã khôi phục ảnh thành công.", saved);
    }

    // ---- Helpers ----

    private void clearExistingCoverFlags(Long destinationId) {
        List<DestinationImage> existing = imageRepository.findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(destinationId);
        for (DestinationImage old : existing) {
            if (old.isCover()) {
                old.setCover(false);
                imageRepository.save(old);
            }
        }
    }

    private void recordHistoryAndAudit(
        Long adminUserId,
        Long destinationId,
        Long imageId,
        String actionType,
        String oldCoverUrl,
        String newCoverUrl,
        String note
    ) {
        historyRepository.save(new DestinationImageHistory(
            destinationId, imageId, adminUserId, actionType, oldCoverUrl, newCoverUrl, note
        ));
        auditLogRepository.save(new AdminAuditLog(
            adminUserId,
            "DESTINATION_IMAGE_" + actionType,
            "DESTINATION",
            String.valueOf(destinationId),
            "SUCCESS",
            "imageId=" + imageId + "; old=" + oldCoverUrl + "; new=" + newCoverUrl + "; " + note,
            null,
            null
        ));
    }

    private UserAccount requireAdminUser(Principal principal) {
        if (principal == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập.");
        return userRepository.findByEmail(principal.getName().toLowerCase(Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại."));
    }

    private static boolean matchesStatus(String raw, String filter) {
        String s = safeUpper(raw);
        return switch (filter) {
            case "VERIFIED" -> "VERIFIED".equals(s);
            case "PENDING" -> "PENDING".equals(s) || "IMPORTED_CANDIDATE".equals(s) || "CANDIDATE_IMPORTED".equals(s);
            case "REJECTED" -> "REJECTED".equals(s) || "BROKEN".equals(s);
            case "MISSING" -> "MISSING".equals(s);
            default -> s.equals(filter);
        };
    }

    private static String safeUpper(String s) {
        return s == null ? "" : s.trim().toUpperCase(Locale.ROOT);
    }

    private static String normalize(String input) {
        if (input == null || input.isBlank()) return "";
        return Normalizer.normalize(input.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
            .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .replace('đ', 'd')
            .replaceAll("\\s+", " ");
    }
}
