# Team Introduction Website (PM, BA, FE, BE) — AI Thực Chiến 2026

Repository triển khai và quản lý vòng đời phần mềm cho **Website giới thiệu Team (4 vai trò: PM, BA, FE, BE)** theo quy trình [`open-sdlc-skills`](https://github.com/FootprintAI/open-sdlc-skills).

## Trạng thái vòng đời hiện tại (SDLC Stage)

- **Stage hiện tại:** `1 Define` & `2 Design` (đang chờ Stakeholder/Team xác nhận câu hỏi mở `Q1–Q5` để chuyển từ `draft`/`proposed` sang `accepted`)
- **GitHub Project Board:** [Team Website MVP — AI Thực Chiến 2026 (Project #4)](https://github.com/users/nvmtamm/projects/4)
- **Sprint Umbrella:** [Issue #2 — Sprint 2026-W49: Team Introduction Website MVP](https://github.com/nvmtamm/ai-modern-2026/issues/2)
- **Release Verification Ticket:** [Issue #1 — Release verification: next release](https://github.com/nvmtamm/ai-modern-2026/issues/1)

## Tài liệu chuẩn hóa (Source of Truth)

| Tài liệu | Vai trò | Trạng thái | Đường dẫn |
|---|---|---|---|
| User Story đầu vào | Yêu cầu gốc từ Stakeholder | Baseline | [`docs/product/user-story-team-website.md`](docs/product/user-story-team-website.md) |
| **PRD & SRS** | Phân tích sản phẩm, FR/NFR, AC, Traceability | `draft` (chờ chốt Q2–Q4) | [`docs/product/team-website.md`](docs/product/team-website.md) |
| **Architecture Design** | Kiến trúc hệ thống, typed contracts, TDD/E2E plan | `proposed` (chờ chốt Q1, Q4, Q5) | [`docs/architecture/team-website.md`](docs/architecture/team-website.md) |

## Phạm vi MVP (Phase 1 — Iteration 1)

1. **Tổng quan Team (`AC1`):** Hero / About section với tên team, slogan, mô tả ngắn và nút CTA.
2. **Danh sách 4 thành viên (`AC2`):** Hiển thị 4 thẻ theo 4 vai trò cố định (`PM`, `BA`, `FE`, `BE`) và hồ sơ chi tiết (kinh nghiệm, dự án tiêu biểu, LinkedIn/GitHub/Email).
3. **Lọc theo vai trò (`AC3`):** Bộ lọc `All`, `PM`, `BA`, `FE`, `BE`.
4. **Dữ liệu động qua Backend API (`AC4`):** Không hardcode dữ liệu trên Frontend; hiển thị trạng thái loading/error thân thiện.
5. **Responsive (`AC5`):** Lưới 2–4 cột trên Desktop và 1 cột trên Mobile (`375px`).

> **Lưu ý:** Repo hiện đang ở giai đoạn đặc tả SRS/PRD và thiết kế kỹ thuật; mã nguồn ứng dụng sẽ được triển khai theo lát cắt Contract-first (`#4` → `#5`, `#6`, `#8` → `#7`).
