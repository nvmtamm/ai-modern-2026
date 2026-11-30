# Design: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30  
**Status:** proposed (chờ xác nhận 3 câu hỏi kỹ thuật `Q1`, `Q4`, `Q5` trên [Issue #2](https://github.com/nvmtamm/ai-modern-2026/issues/2))  
**Stack:** TypeScript 5.x (Node 22 LTS, Next.js App Router + React + Tailwind CSS + `zod`) + Docker / Docker Compose  
**PRD / SRS:** [`docs/product/team-website.md`](../product/team-website.md) · **Seed Baseline:** [`data/team-seed.json`](../../data/team-seed.json)

---

## Problem

Xây dựng website giới thiệu thông tin tổng quan của **Team VETERAN · FPTU HCMC** (kèm email liên hệ `nvmtamm@gmail.com`) và hồ sơ chi tiết của 4 thành viên (`PM`, `BA`, `FE`, `BE`) dựa trên các dự án thực tế tại `github.com/nvmtamm`, phục vụ động qua Backend API, hỗ trợ lọc theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`), xử lý đầy đủ trạng thái loading/error/404 và hiển thị chuẩn trên Desktop (2–4 cột) lẫn Mobile (`375px`, 1 cột). Thiết kế phải tách contract rõ ràng để BE và FE làm việc song song trong Sprint 1 và kiểm chứng được bằng CI gate (`tsc --noEmit`, unit/contract tests, Playwright E2E) cùng Docker Compose.

---

## Design

Hệ thống được thiết kế theo mô hình **Modular Monolith Fullstack TypeScript** với một tầng **Shared Typed Contracts (`zod`)** làm nguồn sự thật duy nhất giữa Backend API routes và Frontend UI. Dữ liệu team và 4 thành viên được Backend nạp từ [`data/team-seed.json`](../../data/team-seed.json) và validate qua `zod` ở lớp repository (sẵn sàng chuyển sang PostgreSQL/SQLite ở Phase 2 khi bật Admin CRUD `#11` mà không đổi API contract).

```mermaid
flowchart LR
  Visitor["Visitor (Desktop 1440px / Mobile 375px)"] --> NextUI["Next.js App + React + Tailwind UI"]
  NextUI -->|"Typed API Client (zod parse)"| ApiTeam["GET /api/team"]
  NextUI -->|"Typed API Client (zod parse)"| ApiMembers["GET /api/members?role=..."]
  NextUI -->|"Typed API Client (zod parse)"| ApiDetail["GET /api/members/:id"]
  ApiTeam --> Repo["Team Repository + Schema Validator"]
  ApiMembers --> Repo
  ApiDetail --> Repo
  Repo --> SeedStore["data/team-seed.json (MVP) / DB Adapter (Phase 2)"]
  Health["GET /health"] --> Status["Service Health JSON"]
```

### Components
1. **Shared Contracts (`src/contracts/`)** — Định nghĩa `RoleSchema`, `TeamOverviewSchema`, `MemberSummarySchema`, `MemberDetailSchema`, `ApiErrorSchema` bằng `zod` và suy xuất kiểu TypeScript tĩnh (`z.infer`).
2. **Backend API & Repository (`src/server/` + `src/app/api/`)** — Nạp [`data/team-seed.json`](../../data/team-seed.json), cung cấp các endpoint RESTful (`GET /api/team`, `GET /api/members`, `GET /api/members/:id`, `GET /health`), validate query params và response payload tại biên bằng `zod`, trả chuẩn `400` / `404` / `500`.
3. **Frontend Web UI (`src/app/` + `src/components/`)** — Trang `/` gồm Hero/About + CTA (`#team`) + liên hệ `mailto:nvmtamm@gmail.com`, thanh lọc vai trò (`All`, `PM`, `BA`, `FE`, `BE`), lưới thẻ 4 thành viên, trạng thái Loading skeleton / Empty / Error + Retry, và Modal/Drawer (hoặc route `/members/[id]`) hiển thị chi tiết kinh nghiệm, dự án tiêu biểu và liên kết liên hệ (`nvmtamm@gmail.com`, `GitHub`).
4. **Container & CI (`Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`)** — Đóng gói multi-stage container chạy production build, healthcheck qua `/health`, và cổng kiểm tra tự động trên PR/push.

### Data Flow & Failure Paths
- **Landing & Team List (`/`):** Next.js render shell trang, gọi `GET /api/team` và `GET /api/members`. Nếu thành công → parse payload qua `zod` và render Hero + liên hệ `nvmtamm@gmail.com` + 4 thẻ thành viên. Nếu đang tải → hiển thị skeleton giữ chiều cao ổn định; nếu API lỗi hoặc payload sai schema → hiển thị banner lỗi thân thiện kèm nút **Thử lại** (`Retry`).
- **Role Filter:** Người dùng bấm chọn `PM` / `BA` / `FE` / `BE` / `All` → cập nhật trạng thái filter → gọi `GET /api/members?role=<ROLE>` (hoặc `GET /api/members` với `All`). Nếu query ngoài enum `PM|BA|FE|BE`, API trả `400 Bad Request` kèm `ApiErrorSchema`.
- **Member Detail (`Xem chi tiết`):** Người dùng bấm thẻ hoặc nút **Xem chi tiết** → gọi `GET /api/members/:id`. Nếu `200 OK` → render đầy đủ `experience[]`, `featuredProjects[]`, `links` (có `mailto:nvmtamm@gmail.com` và GitHub repo link). Nếu `404` → hiển thị thông báo không tìm thấy thành viên và nút quay về danh sách.

---

## Language choices

| Component | Language | Why this one | Type gate in CI |
|---|---|---|---|
| Shared Contracts (`src/contracts/`) | TypeScript 5 (`zod`) | Chia sẻ trực tiếp schema runtime + static types giữa API và Browser không cần sinh mã đa ngôn ngữ | `tsc --noEmit` (`strict`, `noUncheckedIndexedAccess`) |
| Backend REST API (`src/app/api/`, `src/server/`) | TypeScript (Node 22 LTS, ESM) | Backend là I/O-bound REST API nhẹ phục vụ chung một app Next.js, dùng chung `zod` schema | `tsc --noEmit` + Vitest contract tests |
| Frontend UI (`src/app/`, `src/components/`) | TypeScript + React + Next.js + Tailwind | Sanctioned browser stack theo chuẩn `/architect-design`, SSR + responsive utility CSS | `tsc --noEmit` + RTL + Playwright E2E |

---

## Contracts

Toàn bộ ranh giới dữ liệu dùng chung từ `src/contracts/team.ts` (`zod` schema là single source of truth; cấm viết tay `as SomeType` trên dữ liệu mạng):

- `RoleEnum`: `z.enum(['PM', 'BA', 'FE', 'BE'])`
- `TeamOverviewSchema`: `{ name, slogan, description, ctaLabel, ctaHref, contactEmail (email), githubUrl?, highlights? }`
- `GET /api/team` → `200 OK`: `{ team: TeamOverview }`
- `GET /api/members?role={PM|BA|FE|BE}` → `200 OK`: `{ members: MemberSummary[], total: number }` | `400 Bad Request`: `{ error: { code: 'INVALID_ROLE', message: string } }`
- `GET /api/members/:id` → `200 OK`: `{ member: MemberDetail }` | `404 Not Found`: `{ error: { code: 'MEMBER_NOT_FOUND', message: string } }`
- `GET /health` → `200 OK`: `{ status: 'ok', timestamp: string }`

---

## Deployment shape

- **`Dockerfile`:** Multi-stage build (`deps` → `builder` → `runner` non-root user trên Node 22 Alpine), copy standalone output + `data/team-seed.json`, expose port `3000`.
- **`docker-compose.yml`:** Dịch vụ `web` (Next.js fullstack app) đọc cấu hình từ `.env` (mẫu tại `.env.example`, không bake secret vào image), healthcheck gọi `http://127.0.0.1:3000/health`.
- Mở rộng sang Phase 2 (`#9`, `#11`): thêm biến `DATABASE_URL` / dịch vụ Postgres trong `docker-compose.yml` phía sau lớp `TeamRepository` interface mà không đổi contract phía Frontend.

---

## Test strategy

| Component | Loại test | Các ca kiểm thử bắt buộc (Test-first) | Mocking policy |
|---|---|---|---|
| **Contracts (`#4`)** | Unit tests (Vitest) | Validate [`data/team-seed.json`](../../data/team-seed.json) đủ 4 vai trò (`PM`, `BA`, `FE`, `BE`) và `contactEmail: nvmtamm@gmail.com`; từ chối role lạ, email sai định dạng, thiếu trường bắt buộc | Không mock (`zod` + `team-seed.json` thật) |
| **Backend API (`#5`)** | Unit + API Contract tests (Vitest) | `GET /api/team` (`200`); `GET /api/members` trả đủ 4 vai trò (`200`); `?role=FE` chỉ trả `FE` (`200`); `?role=INVALID` trả `400`; `GET /api/members/:id` trả chi tiết (`200`) và ID không tồn tại trả `404`; `GET /health` (`200`) | Dùng real repository đọc `data/team-seed.json` |
| **Frontend UI (`#6`)** | Component tests (Vitest + Testing Library) | Render Hero + CTA + `nvmtamm@gmail.com`; render 4 thẻ `PM/BA/FE/BE`; click filter `PM`/`All`; trạng thái `loading`, `empty`, `error` + Retry; fallback avatar khi ảnh lỗi | Mock ở ranh giới API client interface (`fetch` seam) |
| **End-to-End (`#7`)** | Browser E2E (Playwright) | Desktop (`1440×900`) & Mobile (`375×812`, `scrollWidth <= innerWidth`): mở `/` → kiểm tra Hero/CTA + `mailto:nvmtamm@gmail.com` → xác nhận 4 thẻ → lọc theo vai trò → mở chi tiết thành viên → kiểm tra link liên hệ & dự án → xuất `e2e/E2E-REPORT.md` kèm ảnh từng bước | Không mock — chạy app thật + Backend API thật |
| **CI Gate (`#8`)** | GitHub Actions (`ci.yml`) | `npm run typecheck` (`tsc --noEmit`), `npm test`, `npm run build`, Playwright E2E smoke test | Chạy sạch trên mỗi PR/push |

---

## Delivery slices

Cắt lát cắt **Contract-first (`A0`)** để BE, FE và CI/Docker triển khai song song trên các nhánh độc lập:

1. **Slice 1 — [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4) (`Contract-first`, `S`):** Khởi tạo project TypeScript strict, định nghĩa `zod` contracts (`TeamOverview`, `MemberSummary`, `MemberDetail`, `RoleEnum`), gắn [`data/team-seed.json`](../../data/team-seed.json) và API client/stub typed.
2. **Slice 2A — [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5) (`BE`, `M`, blocked by `#4`):** Cài đặt REST API endpoints (`/api/team`, `/api/members`, `/api/members/:id`, `/health`) + unit/contract tests.
3. **Slice 2B — [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6) (`FE`, `M`, blocked by `#4`):** Dựng Hero/About + CTA + `nvmtamm@gmail.com`, Team Grid 4 vai trò, Role Filter (`All/PM/BA/FE/BE`), Loading/Error/Empty states, Responsive Desktop & Mobile + component tests.
4. **Slice 2C — [`#8`](https://github.com/nvmtamm/ai-modern-2026/issues/8) (`CI/Docker`, `S`, blocked by `#4`):** Thiết lập `Dockerfile`, `docker-compose.yml`, `.env.example`, và `.github/workflows/ci.yml`.
5. **Slice 3 — [`#7`](https://github.com/nvmtamm/ai-modern-2026/issues/7) (`FE/E2E`, `S`, blocked by `#5`, `#6`):** Hoàn thiện chi tiết hồ sơ thành viên (Modal/Drawer hoặc `/members/[id]`) kết nối API thật và bộ Playwright E2E happy path + `e2e/E2E-REPORT.md`.

**Critical path:** `#3` → `#4` → `#6` → `#7` → deploy → batched verification (`#1`). Mọi nhánh song song (`#5`, `#8`) nhập lại trước `#7`.

---

## Deviations from the default stack

- **Fullstack TypeScript + REST JSON (`zod`) thay vì tách Go + `protobuf/grpc-gateway`:** Theo `/architect-design`, Go + protobuf là mặc định cho các service đa ngôn ngữ hoặc chịu tải cao dài hạn. Với website giới thiệu team 4 thành viên (`I/O-bound` đọc dữ liệu từ `data/team-seed.json`, đội ngũ MVP gồm 1 FE + 1 BE), chọn **1 ngôn ngữ TypeScript** cho cả Next.js UI và Next.js Route Handlers giúp giảm 1 build/lockfile lane (không phải duy trì 2 runtime Go + Node), chia sẻ trực tiếp `zod` schema thay thế hợp đồng biên và vẫn giữ cổng kiểm tra kiểu nghiêm ngặt (`tsc --noEmit` + runtime `zod.parse`). Nếu hệ thống mở rộng lên backend độc lập đa consumer ở 10x scale, ranh giới `src/contracts/` và `TeamRepository` cho phép tách riêng service Go + protobuf/grpc-gateway mà không sửa UI components.

---

## Rejected alternatives

1. **Tách Go backend (`protobuf` + `grpc-gateway`) + Next.js frontend ngay từ MVP:** Bị từ chối ở giai đoạn MVP vì tăng chi phí thiết lập toolchain sinh mã proto, 2 Dockerfile/CI lane cho một API chỉ có 3 endpoint GET dữ liệu nhỏ trong Sprint 1 tuần.
2. **Next.js tĩnh hardcode mảng 4 thành viên ngay trong component React:** Bị từ chối vì vi phạm trực tiếp yêu cầu nghiệp vụ `AC4` (dữ liệu phải lấy động từ Backend API, có trạng thái loading/error, tách khỏi UI sang `data/team-seed.json` để dễ cập nhật và mở rộng sang DB/Admin ở Phase 2).
