package vn.tripmate.media;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Iterator;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LocalDiskStorageService implements StorageService {

    private static final Logger log = LoggerFactory.getLogger(LocalDiskStorageService.class);
    private static final long MAX_PIXELS = 40_000_000L; // 40 MP safety limit (prevents image bombs)
    private static final int MAX_DIMENSION = 2400;
    private static final int THUMB_WIDTH = 480;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> ALLOWED_MIMES = Set.of("image/jpeg", "image/jpg", "image/png", "image/webp");

    private final Path rootDir;
    private final long maxFileBytes;

    public LocalDiskStorageService(
        @Value("${tripmate.storage.upload-dir:./uploads}") String uploadDir,
        @Value("${tripmate.storage.max-file-bytes:10485760}") long maxFileBytes
    ) {
        this.rootDir = Path.of(uploadDir).toAbsolutePath().normalize();
        this.maxFileBytes = Math.max(1024 * 100L, maxFileBytes);
        try {
            Files.createDirectories(this.rootDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Cannot initialize upload storage directory: " + this.rootDir, ex);
        }
    }

    @Override
    public StoredImage storeDestinationImage(byte[] rawBytes, String originalFilename, String declaredContentType) {
        if (rawBytes == null || rawBytes.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tệp hình ảnh trống.");
        }
        if (rawBytes.length > maxFileBytes) {
            throw new ResponseStatusException(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "Dung lượng ảnh vượt quá giới hạn cho phép (" + (maxFileBytes / (1024 * 1024)) + " MB)."
            );
        }

        // 1. Validate extension (defense in depth — magic bytes check below is authoritative)
        String ext = extractExtension(originalFilename);
        if (!ext.isEmpty() && !ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Chỉ chấp nhận định dạng ảnh JPG, JPEG, PNG hoặc WebP."
            );
        }
        if (declaredContentType != null && !declaredContentType.isBlank()) {
            String mimeLower = declaredContentType.toLowerCase(Locale.ROOT).split(";")[0].trim();
            if (!ALLOWED_MIMES.contains(mimeLower)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Kiểu tệp (MIME) không hợp lệ. Chỉ chấp nhận JPG, JPEG, PNG hoặc WebP."
                );
            }
        }

        // 2. Detect actual format from magic bytes (never trust client MIME or extension)
        String detectedFormat = detectMagicFormat(rawBytes);
        if (detectedFormat == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Nội dung tệp không phải hình ảnh JPG, PNG hoặc WebP hợp lệ."
            );
        }

        String sha256 = sha256Hex(rawBytes);
        String baseName = UUID.randomUUID().toString();

        // 3. For WebP: ImageIO in standard JDK doesn't ship a WebP encoder/decoder; store safely after magic check
        if ("webp".equals(detectedFormat)) {
            BufferedImage maybeDecoded = tryReadImage(rawBytes);
            int w = maybeDecoded != null ? maybeDecoded.getWidth() : 0;
            int h = maybeDecoded != null ? maybeDecoded.getHeight() : 0;
            if (w > 0 && h > 0 && (long) w * h > MAX_PIXELS) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kích thước pixel ảnh vượt quá giới hạn an toàn (40 MP).");
            }
            String storageKey = baseName + ".webp";
            writeFile(storageKey, rawBytes);
            return new StoredImage(
                storageKey,
                storageKey,
                "/api/media/" + storageKey,
                "/api/media/" + storageKey,
                "image/webp",
                rawBytes.length,
                w,
                h,
                sha256
            );
        }

        // 4. For JPEG / PNG: decode, verify pixel bounds, re-encode to strip EXIF/private metadata & optimize size
        BufferedImage decoded = tryReadImage(rawBytes);
        if (decoded == null || decoded.getWidth() <= 0 || decoded.getHeight() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Không thể giải mã hình ảnh. Tệp có thể bị hỏng hoặc sai định dạng."
            );
        }
        long pixels = (long) decoded.getWidth() * decoded.getHeight();
        if (pixels > MAX_PIXELS) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Kích thước ảnh quá lớn (vượt giới hạn 40 megapixel)."
            );
        }

        boolean preserveAlpha = "png".equals(detectedFormat) && decoded.getColorModel().hasAlpha();
        BufferedImage resized = resizeIfNeeded(decoded, MAX_DIMENSION, preserveAlpha);
        BufferedImage thumb = resizeIfNeeded(resized, THUMB_WIDTH, preserveAlpha);

        String outExt = preserveAlpha ? "png" : "jpg";
        String outMime = preserveAlpha ? "image/png" : "image/jpeg";
        byte[] mainBytes = encodeImage(resized, outExt, 0.86f);
        byte[] thumbBytes = encodeImage(thumb, outExt, 0.78f);

        String storageKey = baseName + "." + outExt;
        String thumbKey = baseName + "-thumb." + outExt;

        writeFile(storageKey, mainBytes);
        writeFile(thumbKey, thumbBytes);

        return new StoredImage(
            storageKey,
            thumbKey,
            "/api/media/" + storageKey,
            "/api/media/" + thumbKey,
            outMime,
            mainBytes.length,
            resized.getWidth(),
            resized.getHeight(),
            sha256
        );
    }

    @Override
    public Optional<byte[]> read(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) return Optional.empty();
        // Strictly reject path traversal attempts
        if (storageKey.contains("..") || storageKey.contains("/") || storageKey.contains("\\")) {
            return Optional.empty();
        }
        Path target = rootDir.resolve(storageKey).normalize();
        if (!target.startsWith(rootDir) || !Files.isRegularFile(target)) {
            return Optional.empty();
        }
        try {
            return Optional.of(Files.readAllBytes(target));
        } catch (IOException ex) {
            log.warn("Failed reading media file {}: {}", storageKey, ex.getMessage());
            return Optional.empty();
        }
    }

    @Override
    public String resolveMimeType(String storageKey) {
        String lower = storageKey == null ? "" : storageKey.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".webp")) return "image/webp";
        return "image/jpeg";
    }

    @Override
    public void deleteQuietly(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) return;
        if (storageKey.contains("..") || storageKey.contains("/") || storageKey.contains("\\")) return;
        try {
            Path target = rootDir.resolve(storageKey).normalize();
            if (target.startsWith(rootDir)) Files.deleteIfExists(target);
        } catch (IOException ex) {
            log.warn("Failed deleting media file {}: {}", storageKey, ex.getMessage());
        }
    }

    @Override
    public long totalStoredBytes() {
        try (Stream<Path> s = Files.list(rootDir)) {
            return s.filter(Files::isRegularFile)
                .mapToLong(p -> {
                    try {
                        return Files.size(p);
                    } catch (IOException e) {
                        return 0L;
                    }
                })
                .sum();
        } catch (IOException e) {
            return 0L;
        }
    }

    @Override
    public String providerName() {
        return "LOCAL_UPLOAD";
    }

    private void writeFile(String storageKey, byte[] data) {
        try {
            Path target = rootDir.resolve(storageKey).normalize();
            if (!target.startsWith(rootDir)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đường dẫn lưu trữ không hợp lệ.");
            }
            Files.write(target, data);
        } catch (IOException ex) {
            log.error("Failed writing uploaded image {}: {}", storageKey, ex.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu tệp hình ảnh trên máy chủ.");
        }
    }

    private static BufferedImage tryReadImage(byte[] bytes) {
        try {
            return ImageIO.read(new ByteArrayInputStream(bytes));
        } catch (Exception ex) {
            return null;
        }
    }

    private static BufferedImage resizeIfNeeded(BufferedImage src, int maxEdge, boolean preserveAlpha) {
        int w = src.getWidth();
        int h = src.getHeight();
        double scale = Math.min(1.0, (double) maxEdge / Math.max(w, h));
        int targetW = Math.max(1, (int) Math.round(w * scale));
        int targetH = Math.max(1, (int) Math.round(h * scale));
        int imgType = preserveAlpha ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;
        BufferedImage out = new BufferedImage(targetW, targetH, imgType);
        Graphics2D g = out.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        if (!preserveAlpha) {
            g.setColor(java.awt.Color.WHITE);
            g.fillRect(0, 0, targetW, targetH);
        }
        g.drawImage(src, 0, 0, targetW, targetH, null);
        g.dispose();
        return out;
    }

    private static byte[] encodeImage(BufferedImage img, String format, float quality) {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try {
            if ("jpg".equals(format)) {
                Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpeg");
                if (writers.hasNext()) {
                    ImageWriter writer = writers.next();
                    try (ImageOutputStream ios = ImageIO.createImageOutputStream(bos)) {
                        writer.setOutput(ios);
                        ImageWriteParam param = writer.getDefaultWriteParam();
                        if (param.canWriteCompressed()) {
                            param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                            param.setCompressionQuality(quality);
                        }
                        writer.write(null, new IIOImage(img, null, null), param);
                    } finally {
                        writer.dispose();
                    }
                    return bos.toByteArray();
                }
            }
            ImageIO.write(img, format, bos);
            return bos.toByteArray();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi tối ưu hóa ảnh trên máy chủ.");
        }
    }

    public static String detectMagicFormat(byte[] bytes) {
        if (bytes.length < 12) return null;
        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "jpeg";
        }
        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G'
            && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "png";
        }
        // WebP: RIFF ???? WEBP
        if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
            && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "webp";
        }
        return null;
    }

    private static String extractExtension(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) return "";
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT).trim();
    }

    public static String sha256Hex(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
