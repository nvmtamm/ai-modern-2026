# Team Introduction Website (PM, BA, FE, BE) — AI Thực Chiến 2026

Repository triển khai và quản lý vòng đời phần mềm cho **Website giới thiệu Team (4 vai trò: PM, BA, FE, BE)** theo quy trình [`open-sdlc-skills`](https://github.com/FootprintAI/open-sdlc-skills).

- **Team Profile Baseline:** **Team VETERAN · FPTU HCMC** ([`github.com/nvmtamm`](https://github.com/nvmtamm)) — Giải Ba SEAL Hackathon 2026, Backend-Focused Fullstack & Multi-Agent AI Systems.
- **Email liên hệ hiển thị (MVP):** [`nvmtamm@gmail.com`](mailto:nvmtamm@gmail.com)

## Trạng thái vòng đời hiện tại (SDLC Stage)

- **Stage hiện tại:** `1 Define` & `2 Design` (đã chốt nguồn profile, email `nvmtamm@gmail.com` và dữ liệu mẫu [`data/team-seed.json`](data/team-seed.json); còn 3 quyết định kỹ thuật `Q1`, `Q4`, `Q5` trên `#2` đang chờ xác nhận để chuyển PRD/Design sang `accepted`)
- **GitHub Project Board:** [Team Website MVP — AI Thực Chiến 2026 (Project #4)](https://github.com/users/nvmtamm/projects/4)
- **Sprint Umbrella:** [Issue #2 — Sprint 2026-W49: Team Introduction Website MVP](https://github.com/nvmtamm/ai-modern-2026/issues/2)
- **Release Verification Ticket:** [Issue #1 — Release verification: next release](https://github.com/nvmtamm/ai-modern-2026/issues/1)

## Tài liệu & Dữ liệu chuẩn hóa (Source of Truth)

| Tài liệu / Artifact | Vai trò | Trạng thái | Đường dẫn |
|---|---|---|---|
| User Story đầu vào | Yêu cầu gốc từ Stakeholder | Baseline | [`docs/product/user-story-team-website.md`](docs/product/user-story-team-website.md) |
| **PRD & SRS** | Phân tích sản phẩm, FR/NFR, AC, Traceability | `draft` (đã chốt Q1–Q3 từ user) | [`docs/product/team-website.md`](docs/product/team-website.md) |
| **Architecture Design** | Kiến trúc hệ thống, typed contracts, TDD/E2E plan | `proposed` (chờ chốt Q1, Q4, Q5) | [`docs/architecture/team-website.md`](docs/architecture/team-website.md) |
| **Team Seed Data** | Dữ liệu mẫu 4 thành viên (`PM`, `BA`, `FE`, `BE`) từ project thật trên `nvmtamm` | Ready for `#4` | [`data/team-seed.json`](data/team-seed.json) |

## Phạm vi MVP (Phase 1 — Iteration 1)

1. **Tổng quan Team (`AC1`):** Hero / About section (Team VETERAN, slogan `Build. Solve. Grow.`, mô tả định hướng, email `nvmtamm@gmail.com` và nút CTA).
2. **Danh sách 4 thành viên (`AC2`):** Hiển thị 4 thẻ theo 4 vai trò cố định (`PM`, `BA`, `FE`, `BE`) và hồ sơ chi tiết (kinh nghiệm, dự án tiêu biểu từ `iot-smart-home-ai-ops`, `EduSphereIELTS`, `computer-vision-yolo-detect`, `dotnet-backend-journey`, `portfolio`, liên hệ `nvmtamm@gmail.com` & GitHub).
3. **Lọc theo vai trò (`AC3`):** Bộ lọc `All`, `PM`, `BA`, `FE`, `BE`.
4. **Dữ liệu động qua Backend API (`AC4`):** Phục vụ từ `data/team-seed.json` qua Backend API; hiển thị loading/error states thân thiện.
5. **Responsive (`AC5`):** Lưới 2–4 cột trên Desktop và 1 cột trên Mobile (`375px`).

> **Lưu ý:** Repo hiện đang ở giai đoạn hoàn thiện đặc tả SRS/PRD, thiết kế kỹ thuật và dữ liệu mẫu; mã nguồn ứng dụng sẽ được triển khai theo lát cắt Contract-first (`#4` → `#5`, `#6`, `#8` → `#7`).
