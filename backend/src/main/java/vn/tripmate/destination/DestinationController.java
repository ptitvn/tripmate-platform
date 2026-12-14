package vn.tripmate.destination;

import org.springframework.web.bind.annotation.*;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.dto.Phase06aDtos.*;
import vn.tripmate.destination.service.DestinationService;

import java.util.List;

@RestController
public class DestinationController {
    private final DestinationService service;

    public DestinationController(DestinationService service) {
        this.service = service;
    }

    @GetMapping("/api/destinations")
    public ApiResponse<PagedDestinationsDto> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String province,
        @RequestParam(required = false) String region,
        @RequestParam(required = false) Long maxBudget,
        @RequestParam(required = false) String interest,
        @RequestParam(defaultValue = "name") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ApiResponse.ok(
            "Danh sách địa điểm du lịch.",
            service.search(q, category, province, region, maxBudget, interest, sort, page, size)
        );
    }

    @GetMapping("/api/destinations/{idOrSlug}")
    public ApiResponse<DestinationDetailDto> getDetail(@PathVariable String idOrSlug) {
        return ApiResponse.ok("Chi tiết địa điểm du lịch.", service.getDetail(idOrSlug));
    }

    @GetMapping("/api/destination-categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok("Danh mục địa điểm.", service.listCategories());
    }

    @GetMapping("/api/regions")
    public ApiResponse<List<String>> regions() {
        return ApiResponse.ok("Vùng miền.", service.listRegions());
    }

    @GetMapping("/api/provinces")
    public ApiResponse<List<String>> provinces() {
        return ApiResponse.ok("Tỉnh/thành phố.", service.listProvinces());
    }
}
