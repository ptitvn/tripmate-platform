# TripMate AI — Database & Flyway Migration

Thư mục này lưu trữ các tài liệu và bản sao tham chiếu Database Schema của dự án **TripMate AI**.

- **Nguồn thực thi Flyway Migration chính thức của Spring Boot:**  
  `../backend/src/main/resources/db/migration/V1__init_week01_foundation_schema.sql`
- **Tài liệu thiết kế ERD tổng quan 15 tuần (13 nhóm nghiệp vụ):**  
  `../docs/DATABASE_ERD.md`
- **Khởi chạy PostgreSQL 17 Local bằng Docker Compose:**
  ```powershell
  cd ..
  docker compose up -d postgres
  ```
- **Chạy Backend với PostgreSQL:**
  ```powershell
  cd ../backend
  $env:SPRING_PROFILES_ACTIVE="postgres"
  $env:DB_URL="jdbc:postgresql://localhost:5432/tripmate"
  $env:DB_USERNAME="tripmate"
  $env:DB_PASSWORD="change-this-local-password"
  mvn spring-boot:run
  ```
