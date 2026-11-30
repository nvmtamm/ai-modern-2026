# Design: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30  
**Status:** accepted (đã cập nhật theo quyết định tách `backend/` C# ASP.NET Core 8 & `frontend/` React JS của `nvmtamm`)  
**Stack:** C# / .NET 8 (ASP.NET Core Web API) tại `backend/` + React 19 / TypeScript / Vite / Tailwind CSS v4 tại `frontend/` + Shared OpenAPI 3.0 & Zod Contracts tại `contracts/` + Docker Compose  
**PRD / SRS:** [`docs/product/team-website.md`](../product/team-website.md) · **Seed Baseline:** [`data/team-seed.json`](../../data/team-seed.json)

---

## Problem

Xây dựng website giới thiệu thông tin tổng quan của **Team VETERAN · FPTU HCMC** (kèm email liên hệ `nvmtamm@gmail.com`) và hồ sơ chi tiết của 4 thành viên (`PM`, `BA`, `FE`, `BE`) dựa trên các dự án thực tế tại `github.com/nvmtamm`, phục vụ động qua Backend API, hỗ trợ lọc theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`), xử lý đầy đủ trạng thái loading/error/404 và hiển thị chuẩn trên Desktop (2–4 cột) lẫn Mobile (`375px`, 1 cột). Theo yêu cầu kiến trúc tách biệt rõ ràng, hệ thống được phân tách thành 2 thư mục độc lập **`backend/`** (C# ASP.NET Core 8) và **`frontend/`** (React JS + TypeScript + Tailwind CSS), gắn kết qua một hợp đồng API chuẩn hóa để BE và FE phát triển song song và kiểm chứng tự động qua CI gate + Playwright E2E + Docker Compose.

---

## Design

Hệ thống áp dụng kiến trúc **Two-Service Client-Server** tách rời rõ ràng 2 thư mục `backend/` và `frontend/`, giao tiếp qua **RESTful JSON API** được chuẩn hóa tại [`contracts/openapi.json`](../../contracts/openapi.json). Backend C# ASP.NET Core 8 nạp và xác thực [`data/team-seed.json`](../../data/team-seed.json) qua `TeamRepository` (sẵn sàng chuyển sang PostgreSQL/SQL Server ở Phase 2 khi bật Admin CRUD `#11` mà không đổi API contract). Frontend React SPA chạy trên Vite (dev proxy `/api` & `/health` sang port `5000`, hoặc Nginx reverse proxy trong Docker, đồng thời hỗ trợ CORS trực tiếp qua `VITE_API_BASE_URL`) và parse mọi payload tại biên bằng `zod`.

```mermaid
flowchart LR
  Visitor["Visitor (Desktop 1440px / Mobile 375px)"] --> ReactUI["frontend/ (React 19 + TypeScript + Vite + Tailwind)"]
  ReactUI -->|"Typed API Client (zod parse)"| ApiTeam["GET /api/team"]
  ReactUI -->|"Typed API Client (zod parse)"| ApiMembers["GET /api/members?role=..."]
  ReactUI -->|"Typed API Client (zod parse)"| ApiDetail["GET /api/members/:id"]
  subgraph Backend ["backend/ (C# / ASP.NET Core 8)"]
    ApiTeam --> Repo["ITeamRepository / TeamRepository"]
    ApiMembers --> Repo
    ApiDetail --> Repo
    Repo --> SeedStore["data/team-seed.json (MVP) / DB (Phase 2)"]
    Health["GET /health"] --> Status["Service Health JSON"]
  end
```

### Components
1. **Shared API Contract (`contracts/openapi.json`)** — Đặc tả OpenAPI 3.0.3 là nguồn sự thật dùng chung giữa `backend/` (C#) và `frontend/` (TypeScript + `zod`).
2. **Backend Service (`backend/`, C# / .NET 8)** — ASP.NET Core 8 Web API (`TeamApi.sln`):
   - `Contracts/TeamContracts.cs`: Immutable `record` DTOs, `Role` enum (`PM`, `BA`, `FE`, `BE`), `ApiErrorPayload`.
   - `Services/TeamRepository.cs`: Nạp và validate `data/team-seed.json` lúc khởi động.
   - `Program.cs`: Minimal API endpoints (`GET /api/team`, `GET /api/members`, `GET /api/members/{id}`, `GET /health`), CORS cho `localhost:3000`/`5173`, trả mã lỗi chuẩn `400 INVALID_ROLE` và `404 MEMBER_NOT_FOUND`.
3. **Frontend Application (`frontend/`, React JS + TypeScript + Vite + Tailwind)** —
   - `src/contracts/team.ts` & `src/lib/teamClient.ts`: Schema `zod` và typed HTTP client parse mọi dữ liệu trả về từ API C#.
   - `src/components/`: `HeroSection` (kèm email `mailto:nvmtamm@gmail.com` + CTA `#team`), `RoleFilterBar` (`All`, `PM`, `BA`, `FE`, `BE`), `TeamGrid`, `MemberCard` (fallback SVG/initials khi ảnh lỗi), `StateViews` (skeleton loading, empty, error + Retry), `MemberDetailModal` (đồng bộ URL `?member=<id>`, hỗ trợ phím `Esc`).
   - `src/pages/MemberDetailPage.tsx`: Route trực tiếp `/members/:id` ngoài Modal/Drawer.
4. **Containers & CI (`backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`)** — Đóng gói multi-stage cho từng service và cổng CI cho cả .NET 8, React/TypeScript và Playwright E2E.

### Data Flow & Failure Paths
- **Landing & Team List (`/`):** React app gọi song song `GET /api/team` và `GET /api/members`. Nếu thành công → parse bằng `zod` và render Hero + `nvmtamm@gmail.com` + 4 thẻ thành viên. Khi đang tải → hiển thị skeleton 4 thẻ giữ khung ổn định; nếu API lỗi hoặc timeout → hiển thị cảnh báo thân thiện kèm nút **Thử lại** (`Retry`).
- **Role Filter:** Người dùng bấm `All` / `PM` / `BA` / `FE` / `BE` → gọi `GET /api/members?role=<ROLE>` (hoặc `GET /api/members` cho `All`). Nếu client truyền query `role` ngoài enum hợp lệ, backend C# trả `400 Bad Request` (`INVALID_ROLE`).
- **Member Detail (`Xem chi tiết`):** Người dùng bấm thẻ hoặc nút **Xem chi tiết** → cập nhật `?member=<id>`, mở Modal/Drawer và gọi `GET /api/members/:id`. Nếu `200 OK` → render `experience[]`, `featuredProjects[]`, `links` (`mailto:nvmtamm@gmail.com`, `GitHub`). Nếu `404` → hiển thị trạng thái không tìm thấy thành viên và nút quay về danh sách.

---

## Language choices

| Component | Language | Why this one | Type gate in CI |
|---|---|---|---|
| Shared Contracts (`contracts/`) | OpenAPI 3.0.3 + Zod (TS) + Records (C#) | Khóa hợp đồng giữa 2 runtime C# và TypeScript để tránh lệch kiểu | Contract tests trên cả xUnit & Vitest |
| Backend REST API (`backend/`) | **C# (.NET 8 / ASP.NET Core)** | Lựa chọn tường minh của Stakeholder (`nvmtamm` ASP.NET Core stack), typed DTO records, hiệu năng cao, sẵn sàng mở rộng Clean Architecture | `dotnet build --configuration Release -p:TreatWarningsAsErrors=true` + `dotnet test` |
| Frontend UI (`frontend/`) | **React 19 + TypeScript + Vite + Tailwind** | Tách biệt thư mục `frontend/` theo chuẩn SPA React JS hiện đại, kiểm tra kiểu tĩnh ở compile-time và parse JSON qua `zod` ở runtime | `tsc --noEmit` (`strict`, `noUncheckedIndexedAccess`) + Vitest + Playwright E2E |

---

## Contracts

Toàn bộ ranh giới dữ liệu được định nghĩa tại [`contracts/openapi.json`](../../contracts/openapi.json), phản chiếu 1-1 bởi `backend/src/TeamApi/Contracts/TeamContracts.cs` và `frontend/src/contracts/team.ts` (`zod`):

- `RoleEnum`: `"PM" | "BA" | "FE" | "BE"`
- `GET /api/team` → `200 OK`: `{ "team": TeamOverview }`
- `GET /api/members?role={PM|BA|FE|BE}` → `200 OK`: `{ "members": MemberSummary[], "total": number }` | `400 Bad Request`: `{ "error": { "code": "INVALID_ROLE", "message": string } }`
- `GET /api/members/:id` → `200 OK`: `{ "member": MemberDetail }` | `404 Not Found`: `{ "error": { "code": "MEMBER_NOT_FOUND", "message": string } }`
- `GET /health` → `200 OK`: `{ "status": "ok", "timestamp": string }`

---

## Deployment shape

- **`backend/Dockerfile`:** Multi-stage build (`mcr.microsoft.com/dotnet/sdk:8.0` → `mcr.microsoft.com/dotnet/aspnet:8.0` non-root), publish Release binary và copy `data/team-seed.json`, expose port `5000`.
- **`frontend/Dockerfile`:** Multi-stage build (`node:22-alpine` build `dist/` bằng Vite → `nginx:1.27-alpine` phục vụ SPA và proxy `/api/` + `/health` sang `backend:5000`), expose port `3000`.
- **`docker-compose.yml`:** Điều phối 2 service `backend` (`5000:5000`) và `frontend` (`3000:80` hoặc `3000:3000`) qua `.env` (mẫu tại `.env.example`, không bake secret).

---

## Test strategy

| Component | Loại test | Các ca kiểm thử bắt buộc (Test-first) | Mocking policy |
|---|---|---|---|
| **Contracts (`#4`)** | Unit tests (xUnit & Vitest) | Validate [`data/team-seed.json`](../../data/team-seed.json) đủ 4 vai trò (`PM`, `BA`, `FE`, `BE`) và `contactEmail: nvmtamm@gmail.com`; từ chối role lạ, email sai định dạng, thiếu trường bắt buộc | Không mock (`System.Text.Json` + `zod` + `team-seed.json` thật) |
| **Backend C# API (`#5`)** | Integration API tests (`WebApplicationFactory` + xUnit) | `GET /api/team` (`200`); `GET /api/members` đủ 4 vai trò (`200`); `?role=FE` chỉ trả `FE` (`200`); `?role=INVALID` trả `400 INVALID_ROLE`; `GET /api/members/:id` trả chi tiết (`200`) và ID lạ trả `404 MEMBER_NOT_FOUND`; `GET /health` (`200`) | Real ASP.NET Core test server + real `TeamRepository` đọc `data/team-seed.json` |
| **Frontend React UI (`#6`, `#7`)** | Component tests (Vitest + React Testing Library) | Render Hero + CTA + `nvmtamm@gmail.com`; render 4 thẻ `PM/BA/FE/BE`; click filter `PM`/`All`; trạng thái `loading`, `empty`, `error` + Retry; fallback avatar khi ảnh lỗi; mở Modal chi tiết + bấm `Esc` đóng + xử lý `404` | Fake/stub tại interface `TeamApiClient` |
| **End-to-End (`#7`)** | Browser E2E (Playwright) | Chạy thật cả `backend` (.NET 8) và `frontend` (React) trên Desktop (`1440×900`) & Mobile (`375×812`, `scrollWidth <= innerWidth`): mở `/` → kiểm tra Hero/CTA + `mailto:nvmtamm@gmail.com` → xác nhận 4 thẻ → lọc theo vai trò → mở chi tiết thành viên → kiểm tra link liên hệ & dự án → xuất `e2e/E2E-REPORT.md` kèm screenshots | Không mock — chạy fullstack thật C# + React |
| **CI Gate (`#8`)** | GitHub Actions (`ci.yml`) | `dotnet build -p:TreatWarningsAsErrors=true`, `dotnet test`, `npm run typecheck`, `npm test`, `npm run build`, Playwright E2E | Chạy sạch trên mỗi PR/push |

---

## Delivery slices

Cắt lát cắt **Contract-first (`A0`)** để BE C# và FE React triển khai song song:

1. **Slice 1 — [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4) (`Contract-first`, `S`):** Định nghĩa `contracts/openapi.json`, C# DTOs & `TeamRepository` trong `backend/`, `zod` schemas & `TeamApiClient` trong `frontend/`, và unit/contract tests cho cả 2 phía.
2. **Slice 2C — [`#8`](https://github.com/nvmtamm/ai-modern-2026/issues/8) (`CI/Docker`, `S`, blocked by `#4`):** Thiết lập `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.env.example`, và `.github/workflows/ci.yml` (chạy sớm để bảo vệ các PR `#5`, `#6`, `#7`).
3. **Slice 2A — [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5) (`BE`, `M`, blocked by `#4`):** Hoàn thiện C# ASP.NET Core 8 REST API (`/api/team`, `/api/members`, `/api/members/:id`, `/health`) + xUnit `WebApplicationFactory` integration tests.
4. **Slice 2B — [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6) (`FE`, `M`, blocked by `#4`):** Dựng React JS UI (Hero/About + CTA + `nvmtamm@gmail.com`, Team Grid 4 vai trò, Role Filter `All/PM/BA/FE/BE`, Loading/Error/Empty states, Responsive Desktop & Mobile) + RTL component tests.
5. **Slice 3 — [`#7`](https://github.com/nvmtamm/ai-modern-2026/issues/7) (`FE/E2E`, `S`, blocked by `#5`, `#6`):** Hoàn thiện Modal/Drawer đồng bộ URL (`?member=<id>`, phím `Esc`) + route `/members/:id` kết nối Backend C# thật và Playwright E2E happy path + `e2e/E2E-REPORT.md`.

**Critical path:** `#3` → `#4` → `#6` → `#7` → deploy → batched verification (`#1`).

---

## Deviations from the default stack

- **C# / ASP.NET Core 8 (`backend/`) + React 19 / Vite / TypeScript (`frontend/`) thay cho Go + protobuf/grpc-gateway (hoặc Next.js monolith):** Theo `/architect-design`, Go + protobuf là mặc định của mẫu skill; tuy nhiên Stakeholder (`nvmtamm`) yêu cầu tường minh **tách 2 thư mục `backend/` dùng C# và `frontend/` dùng React JS** (khớp với nền tảng ASP.NET Core & React trong các dự án của `nvmtamm` như `EduSphereIELTS`, `dotnet-backend-journey`). Sự lệch chuẩn này được kiểm soát chặt tại biên bằng:
  1. Hợp đồng chuẩn [`contracts/openapi.json`](../../contracts/openapi.json) làm single source of truth;
  2. Cổng kiểm tra kiểu nghiêm ngặt ở cả 2 phía trong CI (`dotnet build -p:TreatWarningsAsErrors=true` + `dotnet test` cho C#, `tsc --noEmit` strict + `zod` runtime parsing + Vitest cho React/TS);
  3. Cô lập triển khai bằng 2 `Dockerfile` độc lập trong `docker-compose.yml`.

---

## Rejected alternatives

1. **Next.js Modular Monolith gộp chung `src/`:** Bị thay thế theo yêu cầu tường minh của Stakeholder muốn tách rõ 2 thư mục `backend/` (C#) và `frontend/` (React JS) để dễ phân vai BE/FE độc lập.
2. **React JS không kiểm tra kiểu (plain `.jsx` không `tsc` / không `zod`):** Bị từ chối vì vi phạm nguyên tắc *typed and type-checked at every boundary* của `/architect-design`; sử dụng React + TypeScript strict + `zod` vẫn giữ trọn mô hình React SPA nhẹ với Vite nhưng chặn được lỗi lệch schema giữa C# API và UI ngay từ CI.
