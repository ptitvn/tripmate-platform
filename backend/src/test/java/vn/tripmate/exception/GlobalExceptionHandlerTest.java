package vn.tripmate.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.common.ApiResponse;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void formatsResourceNotFoundIntoStandardErrorEnvelope() {
        ResponseEntity<ApiResponse<Void>> res = handler.handleBusiness(
            new ResourceNotFoundException("Không tìm thấy chuyến đi.")
        );

        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        assertNotNull(res.getBody());
        assertFalse(res.getBody().success());
        assertEquals("RESOURCE_NOT_FOUND", res.getBody().code());
        assertEquals("Không tìm thấy chuyến đi.", res.getBody().message());
    }

    @Test
    void formatsResponseStatusExceptionWithoutLeakingInternals() {
        ResponseEntity<ApiResponse<Void>> res = handler.handleResponseStatus(
            new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày trả phòng không hợp lệ.")
        );

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertNotNull(res.getBody());
        assertFalse(res.getBody().success());
        assertEquals("HTTP_400", res.getBody().code());
        assertEquals("Ngày trả phòng không hợp lệ.", res.getBody().message());
    }
}
