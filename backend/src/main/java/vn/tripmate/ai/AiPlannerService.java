package vn.tripmate.ai;

import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripService;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;

@Service
public class AiPlannerService {
    private static final int MAX_AI_CALLS = 10;
    private static final Pattern TIME_PATTERN = Pattern.compile("^([01]\\d|2[0-3]):[0-5]\\d$");
    private static final String DISCLAIMER = "Bản nháp gợi ý – hãy kiểm tra địa điểm, giờ mở cửa và chi phí thực tế trước chuyến đi.";

    private final AtomicInteger aiCalls = new AtomicInteger();
    private final TripService trips;
    private final MemberRepository members;

    public AiPlannerService(TripService trips, MemberRepository members) {
        this.trips = trips;
        this.members = members;
    }

    @Transactional(readOnly = true)
    public AiSuggestResponse suggest(Long ownerId, AiSuggestRequest req) {
        Trip trip = trips.findOwnedTrip(ownerId, req.tripId());
        String pref = req.preferences() == null ? "" : req.preferences().strip();
        if (req.offlineTemplate()) {
            return new AiSuggestResponse("template", DISCLAIMER, buildOfflineTemplate(trip, pref));
        }
        int memberCount = Math.max(1, (int) members.countByTripId(trip.getId()));
        return new AiSuggestResponse("ai", DISCLAIMER, callProvider(trip, memberCount, pref));
    }

    private List<AiDraftActivityDto> buildOfflineTemplate(Trip trip, String pref) {
        List<AiDraftActivityDto> out = new ArrayList<>();
        String focus = pref.isEmpty() ? "Khám phá địa phương" : pref;
        LocalDate d = trip.getStartDate();
        int dayIdx = 0;
        while (!d.isAfter(trip.getEndDate()) && dayIdx < 4) {
            if (dayIdx == 0) {
                out.add(new AiDraftActivityDto(d, "09:00", "Đến nơi, nhận phòng / gửi hành lý", trip.getDestination(), "Kiểm tra giờ nhận phòng và phương tiện di chuyển."));
                out.add(new AiDraftActivityDto(d, "15:30", "Dạo quanh trung tâm & trải nghiệm: " + slice(focus, 70), trip.getDestination(), "Lịch mẫu không cần AI – chọn điểm dừng cụ thể theo nhóm."));
            } else if (d.equals(trip.getEndDate())) {
                out.add(new AiDraftActivityDto(d, "08:30", "Thưởng thức bữa sáng địa phương & mua quà", trip.getDestination(), "Kiểm tra thời gian trả phòng và ra bến xe/sân bay."));
            } else {
                out.add(new AiDraftActivityDto(d, "08:30", "Tham quan điểm nổi bật ngày " + (dayIdx + 1), trip.getDestination(), "Ưu tiên: " + slice(focus, 100)));
                out.add(new AiDraftActivityDto(d, "14:30", "Hoạt động trải nghiệm buổi chiều", trip.getDestination(), "Kiểm tra thời tiết và giá vé trước khi đi."));
            }
            out.add(new AiDraftActivityDto(d, "18:30", "Ăn tối nhóm & tổng kết chi phí trong ngày", trip.getDestination(), "Tự chọn quán phù hợp ngân sách."));
            d = d.plusDays(1);
            dayIdx++;
        }
        return out;
    }

    private static Map<String, String> loadDotEnv() {
        Map<String, String> out = new HashMap<>();
        for (Path candidate : List.of(Path.of(".env"), Path.of("..", ".env"), Path.of("TripMate", ".env"))) {
            if (Files.isRegularFile(candidate)) {
                try {
                    for (String raw : Files.readAllLines(candidate, StandardCharsets.UTF_8)) {
                        String line = raw.strip();
                        if (line.isEmpty() || line.startsWith("#")) continue;
                        int eq = line.indexOf('=');
                        if (eq <= 0) continue;
                        String k = line.substring(0, eq).strip();
                        String v = line.substring(eq + 1).strip();
                        if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("'") && v.endsWith("'"))) {
                            v = v.substring(1, v.length() - 1).strip();
                        }
                        if (!v.isEmpty()) out.putIfAbsent(k, v);
                    }
                } catch (Exception ignored) {
                }
            }
        }
        return out;
    }

    private static String resolveConfig(String name, Map<String, String> dotEnv) {
        String env = System.getenv(name);
        if (env != null && !env.isBlank()) return env.strip();
        return dotEnv.get(name);
    }

    private List<AiDraftActivityDto> callProvider(Trip trip, int memberCount, String pref) {
        Map<String, String> dotEnv = loadDotEnv();
        String key = resolveConfig("TRIPMATE_AI_KEY", dotEnv);
        String model = resolveConfig("TRIPMATE_AI_MODEL", dotEnv);
        String url = resolveConfig("TRIPMATE_AI_URL", dotEnv);
        if (key == null || key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Chưa điền TRIPMATE_AI_KEY trong file TripMate/.env (hoặc biến môi trường). Hãy dán key vào .env hoặc dùng nút Tạo mẫu không cần AI.");
        }
        if (model == null || model.isBlank()) model = "gemini-2.5-flash";

        boolean nativeGemini = key.startsWith("AQ.")
            || (url != null && (url.contains("aiplatform.googleapis.com") || url.contains(":generateContent")));
        if (nativeGemini && (url == null || url.isBlank() || url.contains("/openai/chat/completions"))) {
            url = "https://aiplatform.googleapis.com/v1/publishers/google/models/" + model + ":generateContent";
        } else if (url == null || url.isBlank()) {
            url = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
        }

        if (aiCalls.incrementAndGet() > MAX_AI_CALLS) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Đã hết 10 lượt AI của phiên chạy local.");
        }

        URI endpoint;
        try {
            endpoint = URI.create(url.strip());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "TRIPMATE_AI_URL không hợp lệ.");
        }
        if (!"https".equalsIgnoreCase(endpoint.getScheme())) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "AI endpoint phải dùng HTTPS.");
        }

        String prompt = "Bạn là trợ lý lập kế hoạch du lịch. Chỉ trả về JSON object dạng "
            + "{\"activities\":[{\"date\":\"YYYY-MM-DD\",\"time\":\"HH:mm\",\"title\":\"...\",\"place\":\"...\",\"note\":\"...\"}]}. "
            + "Tối đa 12 hoạt động, ngày trong " + trip.getStartDate() + " đến " + trip.getEndDate() + ". "
            + "Điểm đến: " + trip.getDestination() + ". Ngân sách tổng: " + trip.getBudgetVnd() + " VND, " + memberCount + " người. "
            + "Sở thích: " + pref + ". Không bịa giờ mở cửa, giá hoặc xác nhận đặt chỗ; nhắc kiểm tra thực tế.";

        String payload;
        HttpRequest.Builder reqBuilder = HttpRequest.newBuilder(endpoint)
            .timeout(Duration.ofSeconds(50))
            .header("Content-Type", "application/json");

        if (nativeGemini) {
            reqBuilder.header("x-goog-api-key", key);
            payload = "{\"contents\":[{\"role\":\"user\",\"parts\":[{\"text\":" + quote(prompt) + "}]}],"
                + "\"generationConfig\":{\"responseMimeType\":\"application/json\",\"maxOutputTokens\":2500}}";
        } else {
            reqBuilder.header("Authorization", "Bearer " + key);
            payload = "{\"model\":" + quote(model)
                + ",\"messages\":[{\"role\":\"system\",\"content\":\"Return only a JSON object. Provide draft travel ideas, not verified booking or current prices.\"},"
                + "{\"role\":\"user\",\"content\":" + quote(prompt) + "}],\"max_tokens\":2500}";
        }

        try {
            HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
            HttpResponse<String> res = client.send(reqBuilder.POST(HttpRequest.BodyPublishers.ofString(payload)).build(), HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                String providerDetail = extractProviderError(res.body());
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Nhà cung cấp AI trả lỗi HTTP " + res.statusCode()
                        + (providerDetail.isEmpty() ? ". Kiểm tra model, key và bật API trên Google Cloud." : ": " + providerDetail));
            }
            if (res.body().length() > 200_000) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Phản hồi AI quá dài.");
            }
            return parseAiActivities(res.body(), trip, nativeGemini);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Yêu cầu AI bị gián đoạn.");
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không kết nối hoặc đọc được phản hồi từ nhà cung cấp AI.");
        }
    }

    private static String extractProviderError(String body) {
        if (body == null || body.isBlank()) return "";
        try {
            Map<String, Object> map = JsonParserFactory.getJsonParser().parseMap(body.strip());
            if (map.get("error") instanceof Map<?, ?> err && err.get("message") instanceof String msg) {
                return slice(msg.strip(), 260);
            }
        } catch (Exception ignored) {
        }
        return "";
    }

    private List<AiDraftActivityDto> parseAiActivities(String rawBody, Trip trip, boolean nativeGemini) {
        JsonParser parser = JsonParserFactory.getJsonParser();
        Map<String, Object> outer = parser.parseMap(rawBody);
        String content = null;

        if (nativeGemini) {
            if (outer.get("candidates") instanceof List<?> cands && !cands.isEmpty()
                && cands.get(0) instanceof Map<?, ?> firstCand
                && firstCand.get("content") instanceof Map<?, ?> contentMap
                && contentMap.get("parts") instanceof List<?> parts && !parts.isEmpty()
                && parts.get(0) instanceof Map<?, ?> firstPart
                && firstPart.get("text") instanceof String text) {
                content = text;
            }
        } else {
            if (outer.get("choices") instanceof List<?> choices && !choices.isEmpty()
                && choices.get(0) instanceof Map<?, ?> first
                && first.get("message") instanceof Map<?, ?> msg
                && msg.get("content") instanceof String text) {
                content = text;
            }
        }

        if (content == null || content.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Phản hồi AI không có nội dung hợp lệ.");
        }

        String cleaned = content.strip().replaceFirst("(?i)^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
        Map<String, Object> inner = parser.parseMap(cleaned);
        Object listObj = inner.get("activities");
        if (!(listObj instanceof List<?> rawList)) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI không trả về danh sách activities.");
        }

        List<AiDraftActivityDto> valid = new ArrayList<>();
        for (Object item : rawList) {
            if (valid.size() >= 12) break;
            if (!(item instanceof Map<?, ?> m)) continue;
            try {
                LocalDate date = LocalDate.parse(String.valueOf(m.get("date")));
                String time = String.valueOf(m.get("time")).strip();
                String title = m.get("title") == null ? "" : String.valueOf(m.get("title")).strip();
                String place = m.get("place") == null ? "" : slice(String.valueOf(m.get("place")).strip(), 150);
                String note = m.get("note") == null ? "" : slice(String.valueOf(m.get("note")).strip(), 500);
                if (!date.isBefore(trip.getStartDate()) && !date.isAfter(trip.getEndDate())
                    && TIME_PATTERN.matcher(time).matches()
                    && !title.isEmpty() && title.length() <= 120) {
                    valid.add(new AiDraftActivityDto(date, time, title, place, note));
                }
            } catch (Exception ignored) {
            }
        }
        if (valid.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI không trả về hoạt động hợp lệ trong khoảng ngày chuyến đi.");
        }
        return valid;
    }

    private static String slice(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max);
    }

    private static String quote(String str) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : str.toCharArray()) {
            switch (c) {
                case '"' -> b.append("\\\"");
                case '\\' -> b.append("\\\\");
                case '\n' -> b.append("\\n");
                case '\r' -> b.append("\\r");
                case '\t' -> b.append("\\t");
                default -> { if (c < 32) b.append(String.format("\\u%04x", (int) c)); else b.append(c); }
            }
        }
        return b.append('"').toString();
    }
}
