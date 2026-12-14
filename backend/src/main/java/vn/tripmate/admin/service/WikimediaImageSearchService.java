package vn.tripmate.admin.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Công cụ tự động tìm ảnh ứng viên từ Wikimedia Commons API công khai
 * (không cần API key, không phát sinh chi phí, tuân thủ User-Agent & kiểm tra giấy phép mở).
 */
@Service
public class WikimediaImageSearchService {

    private static final Logger log = LoggerFactory.getLogger(WikimediaImageSearchService.class);
    private static final String USER_AGENT =
        "TripMateAI-AdminImageFinder/1.0 (https://github.com/ptitvn/tripmate-platform; student-project)";
    private static final Set<String> ALLOWED_MIMES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final List<String> ALLOWED_LICENSES = List.of(
        "cc-by-sa", "cc by-sa", "cc-by", "cc by", "cc0", "public domain", "pd-", "pd "
    );

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public WikimediaImageSearchService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();
    }

    public record CandidateImage(
        String commonsTitle,
        String previewUrl,
        String originalUrl,
        String sourceUrl,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        int width,
        int height,
        String sha1
    ) {}

    public List<CandidateImage> searchCandidates(String query, int limit) {
        if (query == null || query.isBlank()) return List.of();
        int maxItems = Math.max(1, Math.min(limit <= 0 ? 8 : limit, 15));

        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6"
                + "&gsrsearch=" + encoded
                + "&gsrlimit=" + Math.min(maxItems * 2, 20)
                + "&prop=imageinfo&iiprop=url%7Cextmetadata%7Csize%7Cmime%7Csha1&iiurlwidth=960&format=json";

            HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .header("User-Agent", USER_AGENT)
                .header("Accept", "application/json")
                .GET()
                .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                log.warn("Wikimedia Commons search returned HTTP {}", resp.statusCode());
                return List.of();
            }

            JsonNode pages = objectMapper.readTree(resp.body()).path("query").path("pages");
            if (!pages.isObject()) return List.of();

            List<CandidateImage> results = new ArrayList<>();
            for (Map.Entry<String, JsonNode> entry : pages.properties()) {
                JsonNode page = entry.getValue();
                String title = page.path("title").asText("");
                if (isRejectedTitle(title)) continue;

                JsonNode info = page.path("imageinfo").path(0);
                if (info.isMissingNode()) continue;

                String mime = info.path("mime").asText("");
                if (!ALLOWED_MIMES.contains(mime)) continue;

                int width = info.path("width").asInt(0);
                int height = info.path("height").asInt(0);
                if (width < 600 || height < 380) continue;

                JsonNode meta = info.path("extmetadata");
                String license = stripHtml(meta.path("LicenseShortName").path("value").asText(""));
                String licenseUrl = stripHtml(meta.path("LicenseUrl").path("value").asText(""));
                if (!isAllowedLicense(license, licenseUrl)) continue;

                String author = stripHtml(meta.path("Artist").path("value").asText(""));
                if (author.isBlank()) author = "Wikimedia Commons Contributor";
                if (author.length() > 160) author = author.substring(0, 160);

                String previewUrl = info.path("thumburl").asText(info.path("url").asText(""));
                String originalUrl = info.path("url").asText("");
                String sourceUrl = info.path("descriptionurl").asText("");
                String sha1 = info.path("sha1").asText("");
                String attribution = author + " / Wikimedia Commons (" + license + ")";

                results.add(new CandidateImage(
                    title,
                    previewUrl,
                    originalUrl,
                    sourceUrl,
                    author,
                    license,
                    licenseUrl.isBlank() ? "https://commons.wikimedia.org/wiki/Commons:Licensing" : licenseUrl,
                    attribution,
                    width,
                    height,
                    sha1
                ));
            }

            results.sort(Comparator.comparingInt(CandidateImage::width).reversed());
            return results.size() > maxItems ? results.subList(0, maxItems) : results;
        } catch (Exception ex) {
            log.warn("Wikimedia Commons search error: {}", ex.getMessage());
            return List.of();
        }
    }

    private static boolean isRejectedTitle(String title) {
        String lower = title.toLowerCase(Locale.ROOT);
        return lower.contains("map") || lower.contains("logo") || lower.contains("icon")
            || lower.contains("flag") || lower.contains("coat of arms") || lower.contains("diagram")
            || lower.contains("cemetery") || lower.endsWith(".svg") || lower.endsWith(".pdf");
    }

    private static boolean isAllowedLicense(String license, String licenseUrl) {
        String combined = (license + " " + licenseUrl).toLowerCase(Locale.ROOT);
        if (combined.isBlank() || combined.contains("non-free") || combined.contains("fair use") || combined.contains("copyrighted")) {
            return false;
        }
        return ALLOWED_LICENSES.stream().anyMatch(combined::contains);
    }

    private static String stripHtml(String s) {
        if (s == null) return "";
        return s.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").trim();
    }
}
