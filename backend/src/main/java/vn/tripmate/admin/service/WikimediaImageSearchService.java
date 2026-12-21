package vn.tripmate.admin.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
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
 * Tìm ảnh ứng viên từ Wikimedia Commons API công khai (miễn phí, không cần API key).
 * Phân biệt rõ NO_RESULTS, RATE_LIMITED (429), TIMEOUT và UPSTREAM_ERROR — không bao giờ nuốt lỗi trả mảng rỗng.
 */
@Service
public class WikimediaImageSearchService {

    private static final Logger log = LoggerFactory.getLogger(WikimediaImageSearchService.class);
    private static final String USER_AGENT =
        "TripMateAI-AdminImageFinder/1.1 (https://github.com/ptitvn/tripmate-platform; student-project)";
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

    public record SearchResult(
        String status, // OK | NO_RESULTS | RATE_LIMITED | TIMEOUT | ERROR
        String message,
        List<CandidateImage> items
    ) {}

    public List<CandidateImage> searchCandidates(String query, int limit) {
        return searchCandidatesDetailed(query, limit).items();
    }

    public SearchResult searchCandidatesDetailed(String query, int limit) {
        if (query == null || query.isBlank()) {
            return new SearchResult("NO_RESULTS", "Vui lòng nhập từ khóa địa điểm.", List.of());
        }
        int maxItems = Math.max(1, Math.min(limit <= 0 ? 12 : limit, 20));

        try {
            String encoded = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            String url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6"
                + "&gsrsearch=" + encoded
                + "&gsrlimit=" + Math.min(maxItems * 2, 24)
                + "&prop=imageinfo&iiprop=url%7Cextmetadata%7Csize%7Cmime%7Csha1&iiurlwidth=960&format=json";

            HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .header("User-Agent", USER_AGENT)
                .header("Accept", "application/json")
                .GET()
                .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            int status = resp.statusCode();
            if (status == 429) {
                log.warn("Wikimedia Commons rate limited (HTTP 429)");
                return new SearchResult(
                    "RATE_LIMITED",
                    "Wikimedia Commons đang giới hạn tốc độ yêu cầu (HTTP 429). Vui lòng thử lại sau ít phút hoặc tải ảnh trực tiếp từ máy tính.",
                    List.of()
                );
            }
            if (status < 200 || status >= 300) {
                log.warn("Wikimedia Commons search returned HTTP {}", status);
                return new SearchResult(
                    "ERROR",
                    "Dịch vụ Wikimedia Commons trả về lỗi HTTP " + status + ". Bạn vẫn có thể tải ảnh từ máy tính hoặc chọn từ thư viện.",
                    List.of()
                );
            }

            JsonNode pages = objectMapper.readTree(resp.body()).path("query").path("pages");
            if (!pages.isObject()) {
                return new SearchResult(
                    "NO_RESULTS",
                    "Không tìm thấy ảnh Wikimedia Commons có giấy phép mở phù hợp. Hãy thử từ khóa tiếng Anh ngắn gọn hơn.",
                    List.of()
                );
            }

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
                    title, previewUrl, originalUrl, sourceUrl, author, license,
                    licenseUrl.isBlank() ? "https://commons.wikimedia.org/wiki/Commons:Licensing" : licenseUrl,
                    attribution, width, height, sha1
                ));
            }

            results.sort(Comparator.comparingInt(CandidateImage::width).reversed());
            List<CandidateImage> limited = results.size() > maxItems ? results.subList(0, maxItems) : results;
            if (limited.isEmpty()) {
                return new SearchResult(
                    "NO_RESULTS",
                    "Không tìm thấy ảnh Wikimedia Commons có giấy phép mở phù hợp. Hãy thử từ khóa tiếng Anh ngắn gọn hơn.",
                    List.of()
                );
            }
            return new SearchResult("OK", "Tìm thấy " + limited.size() + " ảnh ứng viên hợp lệ từ Wikimedia Commons.", limited);
        } catch (HttpTimeoutException ex) {
            log.warn("Wikimedia Commons timeout: {}", ex.getMessage());
            return new SearchResult(
                "TIMEOUT",
                "Kết nối tới Wikimedia Commons quá thời gian chờ (timeout). Bạn vẫn có thể tải ảnh từ máy tính hoặc thử lại.",
                List.of()
            );
        } catch (Exception ex) {
            log.warn("Wikimedia Commons search error: {}", ex.getMessage());
            return new SearchResult(
                "ERROR",
                "Không thể kết nối tới dịch vụ Wikimedia Commons lúc này. Vui lòng thử lại hoặc tải ảnh trực tiếp từ máy tính.",
                List.of()
            );
        }
    }

    public static boolean isAllowedWikimediaUrl(String url) {
        if (url == null || url.isBlank()) return false;
        try {
            URI uri = URI.create(url.trim());
            if (!"https".equalsIgnoreCase(uri.getScheme())) return false;
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            return host.equals("upload.wikimedia.org") || host.equals("commons.wikimedia.org")
                || host.endsWith(".wikimedia.org");
        } catch (Exception ex) {
            return false;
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
