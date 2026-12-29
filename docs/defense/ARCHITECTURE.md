# Kiến trúc Hệ thống TripMate AI

```mermaid
flowchart LR
    User["Người dùng (Web / Mobile)"] --> Nginx["Nginx Reverse Proxy (TLS, Security Headers, Rate/Body Limit)"]
    Nginx --> Next["Next.js 16 App Router (React JSX, Tailwind CSS)"]
    Next -->|"/api/* Rewrite Proxy + CSRF"| Security["Spring Security Filter Chain (RateLimit, Session, OAuth2, CSRF)"]
    Security --> Controllers["Modular Monolith Controllers"]
    Controllers --> Account["Account & Auth Module"]
    Controllers --> Trip["Trip & Collaboration Module"]
    Controllers --> AI["AI Planner & Assistant Module (PromptBuilder, AiActionService)"]
    Controllers --> Finance["Finance & Zero-Sum Settlement"]
    Controllers --> Admin["Admin Governance & Moderation"]
    Controllers --> Media["Media Storage (/api/media, Magic Bytes Guard)"]
    Account & Trip & AI & Finance & Admin --> PG[("PostgreSQL 17 + Flyway v22")]
    AI -->|"gemini-3.5-flash-lite + Cost Guard"| Gemini["Google Gemini API"]
    Account -->|"OAuth2"| Google["Google Identity"]
```

## Điểm nhấn kỹ thuật
- **Frontend:** Next.js 16 (App Router, React JSX thuần, `0` TypeScript), Tailwind CSS, `@vercel/analytics` + GA4 (chỉ kích hoạt khi có consent).
- **Backend:** Java 21, Spring Boot 4 (Modular Monolith), Spring Security, Flyway migrations (`V1`–`V22`).
- **Database:** PostgreSQL 17 với khóa bi quan (`PESSIMISTIC_WRITE`) cho AI Credit Ledger và ràng buộc toàn vẹn chia tiền nhóm.
