package vn.tripmate.media;

import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Public read endpoint for uploaded destination media files (/api/media/{storageKey}).
 * UUID-named immutable files are served with strict nosniff + long-lived cache headers.
 */
@RestController
@RequestMapping("/api/media")
public class MediaFileController {

    private final StorageService storageService;

    public MediaFileController(StorageService storageService) {
        this.storageService = storageService;
    }

    @GetMapping("/{storageKey}")
    public ResponseEntity<byte[]> getMedia(@PathVariable String storageKey) {
        byte[] data = storageService.read(storageKey)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp hình ảnh."));
        MediaType mediaType = MediaType.parseMediaType(storageService.resolveMimeType(storageKey));
        return ResponseEntity.ok()
            .contentType(mediaType)
            .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic().immutable())
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
            .header("X-Content-Type-Options", "nosniff")
            .body(data);
    }
}
