# RESUME INSTRUCTIONS — TRIPMATE AI

- **Trạng thái hiện tại:** **HOÀN TẤT TOÀN BỘ (Phase 17.1B -> Phase 20)**
- **Nhánh Git:** `hardening/production-readiness` (Flyway `v22`)
- **Hạng mục đã hoàn thành:** Toàn bộ các Phase `17.1B`, `17.1C`, `17.1D`, `17.1E`, `17.2`, `17.3`, `17.4`, `17.5`, `17.6`, `17.7`, `17.8`, `17.9`, `18`, `19`, `20`.
- **Kết quả kiểm chứng mới nhất (sau lần chỉnh sửa code cuối cùng):**
  - Backend: `mvn -B clean test` -> **123/123 PASS** (`0` fail, `0` error, `0` skip)
  - Frontend: `npm test` -> **24/24 PASS**; `npm run check:routes` -> `0` lỗi; `npm run lint` -> `0` errors; `npm run build` -> `51/51` pages PASS; `npm audit --audit-level=high` -> `0` vulnerabilities
  - Playwright E2E responsive (`360`..`1920px`): **35/35 PASS**
  - PG17 Backup/Restore Rehearsal: **PASS** trên DB tạm `tripmate_backup_rehearsal`
- **Báo cáo tổng kết:** `docs/reports/TRIPMATE-MASTER-FINAL-REPORT.md`
- **Lưu ý:** Không còn Phase nào dang dở; các thay đổi đang ở working tree cục bộ trên nhánh `hardening/production-readiness` (chưa push GitHub / chưa deploy production theo đúng quy định).
