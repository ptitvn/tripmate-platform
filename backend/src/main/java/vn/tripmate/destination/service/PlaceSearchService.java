package vn.tripmate.destination.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.repository.DestinationRepository;

/**
 * Phase 10 (T126): Global Place Search kết hợp PostgreSQL Destination Database
 * với External Place Search (Google Places API (New) nếu cấu hình key, hoặc OpenStreetMap Nominatim miễn phí).
 * Không dùng LLM bịa tọa độ hay địa điểm; luôn cung cấp Google Maps Search URL chuẩn xác.
 */
@Service
public class PlaceSearchService {

    private static final Logger log = LoggerFactory.getLogger(PlaceSearchService.class);
    private static final Duration CACHE_TTL = Duration.ofMinutes(5);

    private final DestinationRepository destinationRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String googlePlacesApiKey;
    private final boolean externalSearchEnabled;

    private final Map<String, CachedSearch> externalCache = new ConcurrentHashMap<>();

    public PlaceSearchService(
        DestinationRepository destinationRepository,
        ObjectMapper objectMapper,
        @Value("${GOOGLE_PLACES_API_KEY:}") String googlePlacesApiKey,
        @Value("${tripmate.places.external-enabled:true}") boolean externalSearchEnabled
    ) {
        this.destinationRepository = destinationRepository;
        this.objectMapper = objectMapper;
        this.googlePlacesApiKey = googlePlacesApiKey == null ? "" : googlePlacesApiKey.trim();
        this.externalSearchEnabled = externalSearchEnabled;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .build();
    }

    public record PlaceResult(
        String id,
        String source,
        String slug,
        String name,
        String province,
        String category,
        String address,
        String shortDescription,
        Double latitude,
        Double longitude,
        String imageUrl,
        String verificationStatus,
        String googleMapsUrl,
        String directionsUrl,
        String attribution
    ) {}

    public record GlobalSearchResponse(
        String query,
        String providerUsed,
        boolean googlePlacesConfigured,
        String providerNotice,
        String googleMapsSearchUrl,
        int databaseCount,
        int externalCount,
        List<PlaceResult> databaseResults,
        List<PlaceResult> externalResults
    ) {}

    private record CachedSearch(Instant expiresAt, String provider, String notice, List<PlaceResult> items) {}

    @Transactional(readOnly = true)
    public GlobalSearchResponse search(String rawQuery, String category, int limit) {
        String query = rawQuery == null ? "" : rawQuery.trim();
        String normalizedQuery = stripAccents(query);
        int maxResults = Math.max(1, Math.min(limit <= 0 ? 12 : limit, 35));

        List<PlaceResult> dbResults = searchDatabase(normalizedQuery, category, maxResults);

        String encodedQuery = URLEncoder.encode(query.isEmpty() ? "Việt Nam" : query, StandardCharsets.UTF_8);
        String googleMapsSearchUrl = "https://www.google.com/maps/search/?api=1&query=" + encodedQuery;

        List<PlaceResult> externalResults = List.of();
        String providerUsed = "DATABASE_ONLY";
        String providerNotice = "Hiển thị dữ liệu từ cơ sở dữ liệu địa điểm TripMate.";

        if (query.length() >= 2 && externalSearchEnabled) {
            CachedSearch ext = searchExternal(query, normalizedQuery);
            externalResults = ext.items();
            providerUsed = ext.provider();
            providerNotice = ext.notice();
        }

        return new GlobalSearchResponse(
            query,
            providerUsed,
            !googlePlacesApiKey.isBlank(),
            providerNotice,
            googleMapsSearchUrl,
            dbResults.size(),
            externalResults.size(),
            dbResults,
            externalResults
        );
    }

    private List<PlaceResult> searchDatabase(String normalizedQuery, String category, int maxResults) {
        String catFilter = (category == null || category.isBlank() || "ALL".equalsIgnoreCase(category))
            ? null
            : category.trim().toUpperCase(Locale.ROOT);

        List<Destination> all = destinationRepository.findAllByStatusOrderByProvinceAscNameAsc("ACTIVE");
        List<PlaceResult> matched = new ArrayList<>();

        for (Destination d : all) {
            if (catFilter != null && (d.getCategory() == null || !catFilter.equalsIgnoreCase(d.getCategory()))) {
                continue;
            }
            if (!normalizedQuery.isEmpty()) {
                String hay = stripAccents(
                    String.join(" ",
                        safe(d.getName()),
                        safe(d.getProvince()),
                        safe(d.getRegion()),
                        safe(d.getAddress()),
                        safe(d.getShortDescription()),
                        safe(d.getCategory())
                    )
                );
                if (!hay.contains(normalizedQuery)) {
                    continue;
                }
            }
            String mapQ = URLEncoder.encode(d.getName() + ", " + safe(d.getProvince()), StandardCharsets.UTF_8);
            matched.add(new PlaceResult(
                "db-" + d.getId(),
                "DATABASE",
                d.getSlug(),
                d.getName(),
                d.getProvince(),
                d.getCategory(),
                d.getAddress(),
                d.getShortDescription(),
                d.getLatitude(),
                d.getLongitude(),
                d.getCoverImageUrl(),
                d.getVerificationStatus(),
                "https://www.google.com/maps/search/?api=1&query=" + mapQ,
                "https://www.google.com/maps/dir/?api=1&destination=" + mapQ,
                "TripMate PostgreSQL"
            ));
            if (matched.size() >= maxResults) {
                break;
            }
        }
        return matched;
    }

    private CachedSearch searchExternal(String query, String normalizedQuery) {
        CachedSearch cached = externalCache.get(normalizedQuery);
        if (cached != null && cached.expiresAt().isAfter(Instant.now())) {
            return cached;
        }

        CachedSearch fresh;
        if (!googlePlacesApiKey.isBlank()) {
            fresh = queryGooglePlaces(query);
        } else {
            fresh = queryNominatim(query);
        }

        if (externalCache.size() > 200) {
            externalCache.clear();
        }
        externalCache.put(normalizedQuery, fresh);
        return fresh;
    }

    private CachedSearch queryGooglePlaces(String query) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("textQuery", query);
            body.put("languageCode", "vi");
            body.put("regionCode", "VN");
            body.put("maxResultCount", 6);

            HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("https://places.googleapis.com/v1/places:searchText"))
                .timeout(Duration.ofSeconds(6))
                .header("Content-Type", "application/json")
                .header("X-Goog-Api-Key", googlePlacesApiKey)
                .header("X-Goog-FieldMask", "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.primaryTypeDisplayName")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(resp.body());
                List<PlaceResult> items = new ArrayList<>();
                for (JsonNode p : root.path("places")) {
                    String name = p.path("displayName").path("text").asText("");
                    if (name.isBlank()) continue;
                    String addr = p.path("formattedAddress").asText("");
                    Double lat = p.path("location").has("latitude") ? p.path("location").path("latitude").asDouble() : null;
                    Double lng = p.path("location").has("longitude") ? p.path("location").path("longitude").asDouble() : null;
                    String mapsUrl = p.path("googleMapsUri").asText("");
                    String enc = URLEncoder.encode(name + (addr.isBlank() ? "" : ", " + addr), StandardCharsets.UTF_8);
                    if (mapsUrl.isBlank()) {
                        mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + enc;
                    }
                    String dirUrl = (lat != null && lng != null)
                        ? "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng
                        : "https://www.google.com/maps/dir/?api=1&destination=" + enc;
                    items.add(new PlaceResult(
                        "gp-" + p.path("id").asText(String.valueOf(items.size())),
                        "GOOGLE_PLACES",
                        null,
                        name,
                        extractProvince(addr),
                        p.path("primaryTypeDisplayName").path("text").asText("Địa điểm"),
                        addr,
                        "Kết quả trực tiếp từ Google Places API (New).",
                        lat,
                        lng,
                        null,
                        "EXTERNAL_VERIFIED",
                        mapsUrl,
                        dirUrl,
                        "Google Places"
                    ));
                }
                return new CachedSearch(
                    Instant.now().plus(CACHE_TTL),
                    "GOOGLE_PLACES",
                    "Kết quả mở rộng được truy vấn trực tiếp từ Google Places API (New).",
                    items
                );
            }
            log.warn("Google Places API returned HTTP {}", resp.statusCode());
        } catch (Exception ex) {
            log.warn("Google Places API error: {}: {}", ex.getClass().getSimpleName(), ex.getMessage());
        }
        return queryNominatim(query);
    }

    private CachedSearch queryNominatim(String query) {
        try {
            String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
            String url = "https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=vn&accept-language=vi&q=" + encoded;
            HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(5))
                .header("User-Agent", "TripMateAI-StudentPlatform/1.0 (https://github.com/ptitvn/tripmate-platform)")
                .header("Accept", "application/json")
                .GET()
                .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() >= 200 && resp.statusCode() < 300) {
                JsonNode arr = objectMapper.readTree(resp.body());
                List<PlaceResult> items = new ArrayList<>();
                if (arr.isArray()) {
                    for (JsonNode item : arr) {
                        String displayName = item.path("display_name").asText("");
                        String name = item.path("name").asText("");
                        if (name.isBlank() && !displayName.isBlank()) {
                            name = displayName.split(",")[0].trim();
                        }
                        if (name.isBlank()) continue;
                        Double lat = parseDoubleOrNull(item.path("lat").asText(""));
                        Double lng = parseDoubleOrNull(item.path("lon").asText(""));
                        JsonNode addrNode = item.path("address");
                        String province = firstNonBlank(
                            addrNode.path("city").asText(""),
                            addrNode.path("state").asText(""),
                            addrNode.path("province").asText(""),
                            extractProvince(displayName)
                        );
                        String type = firstNonBlank(item.path("type").asText(""), item.path("class").asText(""), "Địa điểm");
                        String enc = URLEncoder.encode(name + (province.isBlank() ? "" : ", " + province), StandardCharsets.UTF_8);
                        String mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + enc;
                        String dirUrl = (lat != null && lng != null)
                            ? "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng
                            : "https://www.google.com/maps/dir/?api=1&destination=" + enc;
                        items.add(new PlaceResult(
                            "osm-" + item.path("place_id").asText(String.valueOf(items.size())),
                            "OPENSTREETMAP",
                            null,
                            name,
                            province.isBlank() ? "Việt Nam" : province,
                            type,
                            displayName,
                            "Địa điểm tìm thấy ngoài cơ sở dữ liệu mẫu qua OpenStreetMap Nominatim.",
                            lat,
                            lng,
                            null,
                            "EXTERNAL_GEOCODED",
                            mapsUrl,
                            dirUrl,
                            "© OpenStreetMap contributors"
                        ));
                    }
                }
                return new CachedSearch(
                    Instant.now().plus(CACHE_TTL),
                    "OPENSTREETMAP_NOMINATIM",
                    items.isEmpty()
                        ? "Chưa tìm thấy tọa độ cấu trúc từ OpenStreetMap cho từ khóa này. Bạn vẫn có thể xem trực tiếp trên Google Maps."
                        : "Tìm kiếm địa điểm mở rộng qua OpenStreetMap Nominatim (miễn phí, không phát sinh chi phí Google Places).",
                    items
                );
            }
            log.warn("OpenStreetMap Nominatim returned HTTP {}", resp.statusCode());
        } catch (Exception ex) {
            log.warn("OpenStreetMap Nominatim error: {}: {}", ex.getClass().getSimpleName(), ex.getMessage());
        }

        return new CachedSearch(
            Instant.now().plus(Duration.ofSeconds(30)),
            "MAPS_QUERY_FALLBACK",
            "Không thể kết nối dịch vụ tìm kiếm địa điểm bên ngoài lúc này. Bản đồ đang dùng chế độ tìm trực tiếp theo từ khóa trên Google Maps.",
            List.of()
        );
    }

    private static String stripAccents(String input) {
        if (input == null) return "";
        String norm = Normalizer.normalize(input, Normalizer.Form.NFD)
            .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .replace('đ', 'd')
            .replace('Đ', 'D');
        return norm.toLowerCase(Locale.ROOT).trim();
    }

    private static String safe(String v) {
        return v == null ? "" : v;
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private static Double parseDoubleOrNull(String s) {
        try {
            return (s == null || s.isBlank()) ? null : Double.parseDouble(s);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static String extractProvince(String address) {
        if (address == null || address.isBlank()) return "Việt Nam";
        String[] parts = address.split(",");
        if (parts.length >= 2) {
            return parts[parts.length - 2].trim();
        }
        return parts[0].trim();
    }
}
