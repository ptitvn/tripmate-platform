package vn.tripmate.destination.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.admin.entity.DestinationCategory;
import vn.tripmate.admin.repository.DestinationCategoryRepository;
import vn.tripmate.destination.dto.Phase06aDtos.*;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.entity.DestinationImage;
import vn.tripmate.destination.repository.DestinationImageRepository;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.exception.BusinessException;

import java.text.Normalizer;
import java.util.*;

@Service
public class DestinationService {
    private static final int DEFAULT_GROUNDING_LIMIT = 8;

    private final DestinationRepository repo;
    private final DestinationImageRepository imageRepo;
    private final DestinationCategoryRepository categoryRepo;

    public DestinationService(
        DestinationRepository repo,
        DestinationImageRepository imageRepo,
        DestinationCategoryRepository categoryRepo
    ) {
        this.repo = repo;
        this.imageRepo = imageRepo;
        this.categoryRepo = categoryRepo;
    }

    @Transactional(readOnly = true)
    public PagedDestinationsDto search(
        String query,
        String category,
        String province,
        String region,
        Long maxBudgetVnd,
        String interest,
        String sort,
        int page,
        int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));
        String normQ = normalizeVietnamese(query);
        String normCat = normalizeVietnamese(category);
        String normProv = normalizeVietnamese(province);
        String normReg = normalizeVietnamese(region);
        String normInt = normalizeVietnamese(interest);

        List<Destination> all = repo.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE");
        List<Destination> filtered = all.stream()
            .filter(d -> normQ.isEmpty()
                || d.getSearchNormalized().contains(normQ)
                || normalizeVietnamese(d.getName()).contains(normQ)
                || normalizeVietnamese(d.getProvince()).contains(normQ)
                || normalizeVietnamese(d.getShortDescription()).contains(normQ))
            .filter(d -> normCat.isEmpty() || "all".equals(normCat) || normalizeVietnamese(d.getCategory()).equals(normCat))
            .filter(d -> normProv.isEmpty() || "all".equals(normProv) || normalizeVietnamese(d.getProvince()).equals(normProv))
            .filter(d -> normReg.isEmpty() || "all".equals(normReg) || normalizeVietnamese(d.getRegion()).equals(normReg))
            .filter(d -> maxBudgetVnd == null || maxBudgetVnd <= 0
                || d.getEstimatedMinCostVnd() == null
                || d.getEstimatedMinCostVnd() <= maxBudgetVnd)
            .filter(d -> normInt.isEmpty()
                || normalizeVietnamese(d.getTagsCsv()).contains(normInt)
                || normalizeVietnamese(d.getCategory()).contains(normInt))
            .toList();

        List<Destination> sorted = new ArrayList<>(filtered);
        if ("cost_asc".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparingLong(d -> d.getEstimatedMinCostVnd() != null ? d.getEstimatedMinCostVnd() : Long.MAX_VALUE));
        } else if ("cost_desc".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparingLong((Destination d) -> d.getEstimatedMaxCostVnd() != null ? d.getEstimatedMaxCostVnd() : 0L).reversed());
        } else if ("duration".equalsIgnoreCase(sort)) {
            sorted.sort(Comparator.comparingInt(Destination::getSuggestedDurationMinutes));
        } else {
            sorted.sort(Comparator.comparing(Destination::getProvince).thenComparing(Destination::getName));
        }

        int total = sorted.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) total / safeSize));
        int from = Math.min(safePage * safeSize, total);
        int to = Math.min(from + safeSize, total);
        List<DestinationDto> pageItems = sorted.subList(from, to).stream().map(this::toDto).toList();

        return new PagedDestinationsDto(pageItems, safePage, safeSize, total, totalPages);
    }

    @Transactional(readOnly = true)
    public DestinationDetailDto getDetail(String idOrSlug) {
        Destination dest = findByIdOrSlug(idOrSlug);
        List<DestinationDto> related = repo.findAllByProvinceIgnoreCaseAndStatusOrderByNameAsc(dest.getProvince(), "ACTIVE")
            .stream()
            .filter(d -> !d.getId().equals(dest.getId()))
            .limit(4)
            .map(this::toDto)
            .toList();

        List<DestinationImageSummaryDto> gallery = imageRepo
            .findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(dest.getId())
            .stream()
            .map(this::toImageSummary)
            .toList();

        return new DestinationDetailDto(
            toDto(dest),
            related,
            "Chi phí và thời lượng mang tính tham khảo. Giờ mở cửa và tình trạng hoạt động thực tế cần kiểm tra trước chuyến đi.",
            gallery
        );
    }

    private DestinationImageSummaryDto toImageSummary(DestinationImage img) {
        return new DestinationImageSummaryDto(
            img.getId(),
            img.getImageUrl(),
            img.getThumbnailUrl(),
            img.getSourceUrl(),
            img.getSourceType(),
            img.getAuthor(),
            img.getLicense(),
            img.getLicenseUrl(),
            img.getAttribution(),
            img.getAltText(),
            img.getDescription(),
            img.getWidth(),
            img.getHeight(),
            img.isCover(),
            img.getDisplayOrder(),
            img.getVerificationStatus()
        );
    }

    @Transactional(readOnly = true)
    public Destination findByIdOrSlug(String idOrSlug) {
        String key = idOrSlug == null ? "" : idOrSlug.strip();
        if (key.matches("^\\d+$")) {
            return repo.findByIdAndStatus(Long.parseLong(key), "ACTIVE")
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm yêu cầu."));
        }
        return repo.findBySlugAndStatus(key, "ACTIVE")
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm yêu cầu."));
    }

    @Transactional(readOnly = true)
    public List<String> listCategories() {
        List<DestinationCategory> configured = categoryRepo.findAllByOrderByDisplayOrderAscIdAsc();
        if (!configured.isEmpty()) {
            return configured.stream()
                .filter(DestinationCategory::isActive)
                .map(DestinationCategory::getName)
                .toList();
        }
        return repo.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE").stream()
            .map(Destination::getCategory).distinct().sorted().toList();
    }

    @Transactional(readOnly = true)
    public List<String> listRegions() {
        return List.of("Miền Bắc", "Miền Trung", "Miền Nam");
    }

    @Transactional(readOnly = true)
    public List<String> listProvinces() {
        return repo.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE").stream()
            .map(Destination::getProvince).distinct().sorted().toList();
    }

    // ==================== T059: AI DESTINATION GROUNDING ====================

    /**
     * Truy vấn & xếp hạng tối đa 8 địa điểm ứng viên từ Database cho điểm đến người dùng chọn.
     * Tuyệt đối KHÔNG gửi toàn bộ Database sang LLM và KHÔNG tiêu tốn AI Credit.
     */
    @Transactional(readOnly = true)
    public List<GroundedDestinationCandidate> findGroundedCandidates(
        String destinationQuery,
        List<String> interests,
        String avoidPlaces,
        Long maxBudgetPerPersonVnd,
        int limit
    ) {
        if (destinationQuery == null || destinationQuery.isBlank()) {
            return List.of();
        }
        String normDest = normalizeVietnamese(destinationQuery);
        String normAvoid = normalizeVietnamese(avoidPlaces);
        List<String> normInterests = interests == null
            ? List.of()
            : interests.stream().map(DestinationService::normalizeVietnamese).filter(s -> !s.isEmpty()).toList();

        List<Destination> all = repo.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE");
        List<GroundedDestinationCandidate> scored = new ArrayList<>();

        for (Destination d : all) {
            String normProv = normalizeVietnamese(d.getProvince());
            String normName = normalizeVietnamese(d.getName());
            if (!normDest.contains(normProv) && !normProv.contains(normDest) && !normName.contains(normDest)) {
                continue;
            }
            if (!normAvoid.isEmpty() && (normName.contains(normAvoid) || normalizeVietnamese(d.getTagsCsv()).contains(normAvoid))) {
                continue;
            }
            int score = 10;
            String catAndTags = normalizeVietnamese(d.getCategory() + " " + d.getTagsCsv());
            for (String interest : normInterests) {
                if (catAndTags.contains(interest)) score += 5;
            }
            if (maxBudgetPerPersonVnd != null && maxBudgetPerPersonVnd > 0 && d.getEstimatedMaxCostVnd() != null) {
                if (d.getEstimatedMaxCostVnd() <= maxBudgetPerPersonVnd / 3) score += 3;
            }
            scored.add(new GroundedDestinationCandidate(
                d.getId(), d.getSlug(), d.getName(), d.getProvince(), d.getCategory(),
                d.getAddress(), d.getEstimatedMinCostVnd(), d.getEstimatedMaxCostVnd(),
                d.getSuggestedDurationMinutes(), d.getVerificationStatus(), score
            ));
        }

        return scored.stream()
            .sorted(Comparator.comparingInt(GroundedDestinationCandidate::matchScore).reversed())
            .limit(Math.max(1, Math.min(limit, DEFAULT_GROUNDING_LIMIT)))
            .toList();
    }

    /**
     * Tạo đoạn ngữ cảnh ngắn gọn chèn vào PromptBuilder để giảm AI Hallucination.
     */
    @Transactional(readOnly = true)
    public String buildGroundingPromptBlock(
        String destinationQuery,
        List<String> interests,
        String avoidPlaces,
        Long maxBudgetPerPersonVnd
    ) {
        List<GroundedDestinationCandidate> candidates = findGroundedCandidates(
            destinationQuery, interests, avoidPlaces, maxBudgetPerPersonVnd, DEFAULT_GROUNDING_LIMIT
        );
        if (candidates.isEmpty()) {
            return "\n<database_destinations>\nChưa có danh sách địa điểm lưu sẵn trong Database cho điểm đến này. Bạn vẫn có thể đề xuất hợp lý nhưng BẮT BUỘC đánh dấu verificationStatus = \"AI_SUGGESTED_UNVERIFIED\" và không bịa tọa độ hay địa chỉ xác minh.\n</database_destinations>\n";
        }
        StringBuilder sb = new StringBuilder("\n<database_destinations>\nƯu tiên tham khảo các địa điểm có thật trong cơ sở dữ liệu TripMate sau đây khi phù hợp sở thích (vẫn kiểm tra thực tế giờ mở cửa & giá vé):\n");
        for (GroundedDestinationCandidate c : candidates) {
            sb.append("- [destId=").append(c.destinationId()).append("] ")
              .append(c.name()).append(" | Danh mục: ").append(c.category())
              .append(" | Khu vực: ").append(c.address() != null ? c.address() : c.province())
              .append(" | Thời lượng gợi ý: ").append(c.suggestedDurationMinutes()).append("p");
            if (c.estimatedMinCostVnd() != null || c.estimatedMaxCostVnd() != null) {
                sb.append(" | Tham khảo: ")
                  .append(c.estimatedMinCostVnd() != null ? c.estimatedMinCostVnd() : 0)
                  .append("-")
                  .append(c.estimatedMaxCostVnd() != null ? c.estimatedMaxCostVnd() : 0)
                  .append(" VND");
            }
            sb.append("\n");
        }
        sb.append("</database_destinations>\n");
        return sb.toString();
    }

    /**
     * Xác minh một destinationId do AI tham chiếu có thực sự tồn tại trong Database hay không.
     */
    @Transactional(readOnly = true)
    public Optional<DestinationDto> validateDestinationReference(Long destinationId) {
        if (destinationId == null || destinationId <= 0) return Optional.empty();
        return repo.findByIdAndStatus(destinationId, "ACTIVE").map(this::toDto);
    }

    public DestinationDto toDto(Destination d) {
        List<String> tags = d.getTagsCsv() == null || d.getTagsCsv().isBlank()
            ? List.of()
            : Arrays.stream(d.getTagsCsv().split(",")).map(String::strip).filter(s -> !s.isEmpty()).toList();
        return new DestinationDto(
            d.getId(), d.getSlug(), d.getName(), d.getShortDescription(), d.getDescription(),
            d.getRegion(), d.getProvince(), d.getCategory(), tags, d.getAddress(),
            d.getLatitude(), d.getLongitude(), d.getEstimatedMinCostVnd(), d.getEstimatedMaxCostVnd(),
            d.getCurrency(), d.getSuggestedDurationMinutes(), d.getCoverImageUrl(),
            d.getWebsiteUrl(), d.getSourceUrl(), d.getVerificationStatus(), d.getLastVerifiedAt()
        );
    }

    public static String normalizeVietnamese(String input) {
        if (input == null || input.isBlank()) return "";
        String decomposed = Normalizer.normalize(input.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return decomposed.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .replace('đ', 'd')
            .replaceAll("\\s+", " ");
    }
}
