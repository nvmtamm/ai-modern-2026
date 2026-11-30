# Team Introduction Website (PM, BA, FE, BE) — AI Thực Chiến 2026

Repository triển khai và quản lý vòng đời phần mềm cho **Website giới thiệu Team (4 vai trò: PM, BA, FE, BE)** theo quy trình [`open-sdlc-skills`](https://github.com/FootprintAI/open-sdlc-skills), tách biệt rõ 2 service trong 2 thư mục **`backend/` (C# ASP.NET Core 8)** và **`frontend/` (React JS + TypeScript + Vite + Tailwind CSS)**.

- **Team Profile Baseline:** **Team VETERAN · FPTU HCMC** ([`github.com/nvmtamm`](https://github.com/nvmtamm)) — Giải Ba SEAL Hackathon 2026, Backend-Focused Fullstack & Multi-Agent AI Systems.
- **Email liên hệ hiển thị (MVP):** [`nvmtamm@gmail.com`](mailto:nvmtamm@gmail.com)

## Cấu trúc thư mục

- [`backend/`](backend/) — **C# / .NET 8 ASP.NET Core Web API** (`GET /api/team`, `GET /api/members`, `GET /api/members/:id`, `GET /health`) + xUnit integration tests + `backend/Dockerfile`.
- [`frontend/`](frontend/) — **React 19 + TypeScript + Vite + Tailwind CSS v4** SPA (`/` Hero, 4 Team Cards, Role Filter, Loading/Error states, `?member=` Detail Modal + `/members/:id` route) + Vitest/RTL tests + `frontend/Dockerfile`.
- [`contracts/`](contracts/) — Hợp đồng OpenAPI 3.0.3 (`openapi.json`) dùng chung giữa C# Backend và React Frontend.
- [`data/team-seed.json`](data/team-seed.json) — Dữ liệu mẫu 4 thành viên (`PM`, `BA`, `FE`, `BE`) từ các project công khai của `nvmtamm`.
- [`e2e/`](e2e/) — Bộ kiểm thử Playwright E2E happy-path & ảnh chụp minh chứng (`e2e/E2E-REPORT.md`).
- [`docs/`](docs/) — PRD/SRS ([`docs/product/team-website.md`](docs/product/team-website.md)) và Architecture Design ([`docs/architecture/team-website.md`](docs/architecture/team-website.md)).

## Quản lý dự án & SDLC

- **GitHub Project Board:** [Team Website MVP — AI Thực Chiến 2026 (Project #4)](https://github.com/users/nvmtamm/projects/4)
- **Sprint Umbrella:** [Issue #2 — Sprint 2026-W49: Team Introduction Website MVP](https://github.com/nvmtamm/ai-modern-2026/issues/2)
- **Release Verification Ticket:** [Issue #1 — Release verification: next release](https://github.com/nvmtamm/ai-modern-2026/issues/1)

## Chạy nhanh tại local

### 1. Chạy bằng Docker Compose
```bash
docker compose up --build
# Frontend: http://localhost:3000 | Backend API: http://localhost:5000/health
```

### 2. Chạy tách 2 service không cần Docker
```bash
# Terminal 1 — Backend C# (.NET 8)
cd backend
dotnet run --project src/TeamApi/TeamApi.csproj --urls http://localhost:5000

# Terminal 2 — Frontend React (Vite)
cd frontend
npm install
npm run dev -- --port 3000
```
