package vn.tripmate.media;

import java.io.InputStream;
import java.util.Optional;

/**
 * Abstraction layer for storing and serving uploaded media files.
 * Default implementation uses local disk / Docker persistent volume (LocalDiskStorageService).
 * Can be swapped for S3/R2/GCS ObjectStorageService later without changing controllers.
 */
public interface StorageService {

    record StoredImage(
        String storageKey,
        String thumbnailKey,
        String publicUrl,
        String thumbnailUrl,
        String mimeType,
        long sizeBytes,
        int width,
        int height,
        String sha256
    ) {}

    StoredImage storeDestinationImage(byte[] rawBytes, String originalFilename, String declaredContentType);

    Optional<byte[]> read(String storageKey);

    String resolveMimeType(String storageKey);

    void deleteQuietly(String storageKey);

    long totalStoredBytes();

    String providerName();
}
