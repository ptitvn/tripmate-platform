package vn.tripmate.destination;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.service.PlaceSearchService;

@RestController
@RequestMapping("/api/places")
public class PlaceSearchController {

    private final PlaceSearchService placeSearchService;

    public PlaceSearchController(PlaceSearchService placeSearchService) {
        this.placeSearchService = placeSearchService;
    }

    @GetMapping("/search")
    public ApiResponse<PlaceSearchService.GlobalSearchResponse> search(
        @RequestParam(defaultValue = "") String q,
        @RequestParam(defaultValue = "ALL") String category,
        @RequestParam(defaultValue = "20") int limit
    ) {
        return ApiResponse.ok("Tìm kiếm địa điểm thành công.", placeSearchService.search(q, category, limit));
    }

    @GetMapping("/autocomplete")
    public ApiResponse<PlaceSearchService.GlobalSearchResponse> autocomplete(
        @RequestParam(defaultValue = "") String q
    ) {
        return ApiResponse.ok("Gợi ý địa điểm.", placeSearchService.search(q, "ALL", 8));
    }
}
