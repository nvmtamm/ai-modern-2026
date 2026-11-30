# PRD & SRS: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30  
**Status:** draft (chờ Stakeholder xác nhận bộ câu hỏi mở `Q1–Q5` trên [Issue #2](https://github.com/nvmtamm/ai-modern-2026/issues/2) và phê duyệt PRD/SRS)  
**Owner:** Stakeholder / BA / PM (`nvmtamm`)  
**Source Input:** [`docs/product/user-story-team-website.md`](user-story-team-website.md)  
**GitHub Project:** [Project #4 — Team Website MVP — AI Thực Chiến 2026](https://github.com/users/nvmtamm/projects/4)  
**Tracking Issues:** Umbrella [`#2`](https://github.com/nvmtamm/ai-modern-2026/issues/2) · Product/Arch [`#3`](https://github.com/nvmtamm/ai-modern-2026/issues/3) · Release Verification [`#1`](https://github.com/nvmtamm/ai-modern-2026/issues/1)

---

## 1. Problem

Đối tác, khách hàng tiềm năng và nhà tuyển dụng hiện chưa có một trang web tập trung để nhanh chóng nắm được định hướng làm việc của team cũng như năng lực cụ thể của từng vai trò cốt lõi (`PM`, `BA`, `FE`, `BE`) và liên hệ hợp tác ngay khi cần. Nếu gửi CV/hồ sơ rời rạc hoặc hardcode thông tin trên giao diện tĩnh, thông tin khó đồng bộ, thiếu tính chuyên nghiệp trên thiết bị di động và tốn công chỉnh sửa mã nguồn mỗi lần cập nhật hồ sơ thành viên.

- **Bằng chứng & Giả định hiện tại:** Tài liệu đầu vào (`user-story-team-website.md`) nêu trực tiếp nhu cầu từ góc nhìn Stakeholder nhưng chưa có số liệu đo lường lưu lượng truy cập hay tỷ lệ chuyển đổi hiện hành. Toàn bộ baseline dưới đây được ghi nhận là **giả định cần đo lường sau khi phát hành MVP** (không bịa đặt số liệu).

---

## 2. Target users

| Nhóm người dùng | Vai trò | Công việc cần hoàn thành (Job-to-be-Done) |
|---|---|---|
| **Visitor (Chính)** | Đối tác, khách hàng tiềm năng, nhà tuyển dụng | Xem tổng quan team, duyệt nhanh 4 vai trò (`PM`, `BA`, `FE`, `BE`), lọc theo vai trò quan tâm, đọc chi tiết kinh nghiệm/dự án tiêu biểu và mở kênh liên hệ hợp tác (`Email`/`LinkedIn`/`GitHub`) trên cả Desktop và Mobile. |
| **Team Maintainer (Phụ)** | Thành viên team / Quản trị kỹ thuật | Cập nhật thông tin hồ sơ thành viên qua dữ liệu Backend API (`seed`/DB) mà không phải sửa code giao diện Frontend. |

---

## 3. Success metrics

| Metric | Baseline | Target (MVP Release v0.1.0) | Cách đo kiểm |
|---|---|---|---|
| **Core Journey Completion Rate** (khách vào trang → xem ≥1 hồ sơ chi tiết hoặc bấm link liên hệ) | `unknown — instrument first` | Đạt 100% luồng E2E happy path pass trên Playwright (`#7`) | Playwright E2E report (`e2e/E2E-REPORT.md`) + event tracking đơn giản ở pha sau |
| **Mobile & Desktop Responsiveness / Usability** | `unknown — greenfield` | 0 lỗi tràn ngang (`scrollWidth <= innerWidth`) ở `375px` & `1440px`; tải danh sách API < `500ms` local/dev | Automated viewport test (`#6`, `#7`) + `/qa-sprint-verify` (`#1`) |
| **API-Driven Data Coverage** | `0%` (chưa có hệ thống) | `100%` dữ liệu team và 4 thành viên (`PM`, `BA`, `FE`, `BE`) phục vụ động qua Backend API, `0` dữ liệu hồ sơ hardcode trong UI | API contract tests (`#5`) + Code review (`#4`, `#6`) |

---

## 4. MVP scope — the core journey

### Core User Journey (Happy Path cho `/qa-e2e-test`)
1. Khách truy cập mở trang chủ `/` trên Desktop (`1440×900`) hoặc Mobile (`375×812`).
2. Xem phần Hero/About (tên team, slogan, mô tả định hướng) và nhấn nút **CTA** để cuộn xuống danh sách thành viên (`#team`).
3. Hệ thống tải động danh sách từ Backend API và hiển thị đủ **4 thẻ thành viên** tương ứng 4 vai trò `PM`, `BA`, `FE`, `BE`.
4. Khách lọc thử theo vai trò (`PM`, `BA`, `FE`, `BE`, `All`) — danh sách cập nhật khớp với vai trò được chọn.
5. Khách nhấn vào một thẻ thành viên (hoặc nút **Xem chi tiết**) → xem hồ sơ đầy đủ (kinh nghiệm, dự án tiêu biểu) và có thể bấm các link liên hệ (`LinkedIn`, `GitHub`, `Email`).

### User Stories (Prioritized)

#### `US-01`: Xem tổng quan Team & điều hướng CTA (`AC1`)
**Story:** As a visitor (partner/recruiter/client), I want to see the team overview (name, slogan, mission) and a clear CTA button on the landing section so that I immediately understand the team's positioning and jump to the members or contact area.  
**Acceptance criteria:**
- [ ] Hero/About section hiển thị đầy đủ Tên team, Slogan và mô tả ngắn gọn định hướng làm việc lấy từ API (`GET /api/team`) hoặc config đồng bộ từ backend.
- [ ] Có nút CTA hoạt động rõ ràng, đưa người dùng xuống khu vực danh sách thành viên (`#team`) hoặc thông tin liên hệ.  
**Priority:** P0 (MVP) · **Linked Issues:** [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4), [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5), [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6)

#### `US-02`: Xem danh sách 4 thành viên & Lọc theo vai trò (`AC2`, `AC3`)
**Story:** As a visitor, I want to view all 4 core team members (`PM`, `BA`, `FE`, `BE`) and filter them by role (`All`, `PM`, `BA`, `FE`, `BE`) so that I can quickly assess the team composition and focus on specific roles.  
**Acceptance criteria:**
- [ ] Hiển thị đủ 4 thẻ thành viên tương ứng 4 vai trò `PM`, `BA`, `FE`, `BE`.
- [ ] Mỗi thẻ hiển thị tối thiểu: ảnh đại diện (có fallback nếu lỗi ảnh), họ tên, vai trò (`Role`), giới thiệu ngắn (`Bio`) và danh sách kỹ năng nổi bật (`Tags`).
- [ ] Thanh lọc cho phép chọn `All`, `PM`, `BA`, `FE`, `BE`; khi chọn một vai trò chỉ hiển thị các thành viên có vai trò tương ứng và đồng bộ trạng thái active trên bộ lọc.
- [ ] Hiển thị empty-state rõ ràng nếu tập kết quả trả về rỗng.  
**Priority:** P0 (MVP) · **Linked Issues:** [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4), [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5), [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6)

#### `US-03`: Xem hồ sơ chi tiết thành viên & Kênh liên hệ (`AC2`, `AC4`)
**Story:** As a visitor, I want to click a team member card or "Xem chi tiết" button to inspect their experience, featured projects, and contact links so that I can evaluate their capabilities and reach out for collaboration.  
**Acceptance criteria:**
- [ ] Nhấn vào thẻ thành viên hoặc nút **Xem chi tiết** gọi `GET /api/members/:id` (hoặc hiển thị dữ liệu chi tiết đã xác thực theo schema) để mở hồ sơ chi tiết.
- [ ] Hồ sơ chi tiết hiển thị đầy đủ: thông tin cơ bản, kinh nghiệm làm việc (`experience[]`), danh sách dự án tiêu biểu (`featuredProjects[]`), và các liên kết liên hệ hợp lệ (`LinkedIn`, `GitHub`, `Email mailto:`).
- [ ] Hỗ trợ đóng/quay lại mượt mà (bao gồm phím `Esc` nếu dùng Modal/Drawer hoặc điều hướng Back nếu dùng route riêng) và xử lý trạng thái loading / `404` / lỗi API thân thiện.  
**Priority:** P0 (MVP) · **Linked Issues:** [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5), [`#7`](https://github.com/nvmtamm/ai-modern-2026/issues/7)

#### `US-04`: Dữ liệu động từ Backend API, trạng thái Loading/Error & Responsive (`AC4`, `AC5`)
**Story:** As a visitor on either desktop or mobile, I want the website to fetch live member data cleanly with clear loading/error feedback and responsive grid layout so that the site remains readable and usable under any network or screen condition.  
**Acceptance criteria:**
- [ ] Dữ liệu team và thành viên lấy động từ Backend REST API (`GET /api/team`, `GET /api/members`, `GET /api/members/:id`), không hardcode dữ liệu thành viên trong component UI.
- [ ] Trong lúc chờ API phản hồi hiển thị skeleton/loading indicator; khi API lỗi (`5xx`/mất kết nối) hiển thị thông báo lỗi thân thiện kèm nút **Thử lại** mà không vỡ layout.
- [ ] Giao diện hiển thị dạng lưới 2 hoặc 4 cột trên Desktop (`>= 1024px`) và 1 cột trên Mobile (`375px`), không bị tràn ngang (`scrollWidth <= innerWidth`), điều hướng được bằng bàn phím.  
**Priority:** P0 (MVP) · **Linked Issues:** [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4), [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5), [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6), [`#8`](https://github.com/nvmtamm/ai-modern-2026/issues/8)

#### `US-05` (Deferred Phase 2 — `P1`/`P2`): Mở rộng tương tác & vận hành
- **P1 (`#9`):** Form gửi tin nhắn liên hệ trực tiếp trên web (`POST /api/contact`).
- **P1 (`#10`):** Mục **Dự án tiêu biểu của Team** ở cấp độ nhóm.
- **P2 (`#11`):** Trang quản trị (Admin CRUD thành viên) có xác thực.

---

## 5. Software Requirements Specification (SRS)

### 5.1 Functional Requirements (Yêu cầu chức năng)

| SRS ID | Tên yêu cầu | Mô tả đặc tả hành vi | Nguồn AC / US | Linked Issue(s) |
|---|---|---|---|---|
| **FR-01** | Hiển thị Hero / About tổng quan Team | Trang chủ `/` hiển thị tên team, slogan, mô tả định hướng và nút CTA cuộn/điều hướng xuống `#team` (hoặc khu vực liên hệ). Dữ liệu lấy từ `GET /api/team`. | `AC1` / `US-01` | `#4`, `#5`, `#6` |
| **FR-02** | Hiển thị lưới 4 thẻ thành viên | Khu vực `#team` render đủ 4 thành viên (`PM`, `BA`, `FE`, `BE`). Mỗi thẻ chứa tối thiểu: `avatarUrl` (có ảnh dự phòng khi tải lỗi), `name`, `role`, `shortBio`, `skills[]` (tags), nút **Xem chi tiết**. | `AC2` / `US-02` | `#4`, `#5`, `#6` |
| **FR-03** | Lọc danh sách theo vai trò | Bộ lọc cung cấp đúng 5 lựa chọn: `All`, `PM`, `BA`, `FE`, `BE`. Chọn `All` hiển thị cả 4 thành viên; chọn vai trò cụ thể gọi hoặc lọc theo enum `PM\|BA\|FE\|BE` (API `GET /api/members?role=...`). Trả `400 Bad Request` nếu query `role` không hợp lệ ở API. | `AC3` / `US-02` | `#5`, `#6` |
| **FR-04** | Xem hồ sơ chi tiết & kênh liên hệ | Khi người dùng nhấn vào thẻ hoặc **Xem chi tiết**, gọi `GET /api/members/:id` để hiển thị đầy đủ: `experience[]` (chức danh, tổ chức, thời gian, mô tả), `featuredProjects[]` (tên, mô tả, công nghệ, link), và `links` (`linkedin`, `github`, `email` dạng `mailto:`). Trả `404 Not Found` nếu `id` không tồn tại. | `AC2`, `AC4` / `US-03` | `#4`, `#5`, `#7` |
| **FR-05** | Quản lý & phục vụ dữ liệu qua Backend API | Backend cung cấp REST API chuẩn JSON có schema parse/validate tại biên (`zod`): `GET /api/team`, `GET /api/members` (hỗ trợ `?role=`), `GET /api/members/:id`, `GET /health`. Dữ liệu MVP dùng seed data chuẩn hóa cho 4 vai trò, tách biệt khỏi mã nguồn UI. | `AC4` / `US-04` | `#4`, `#5` |
| **FR-06** | Trạng thái Loading, Empty & Error Recovery | FE xử lý tường minh 3 trạng thái phi-thành-công: `loading` (skeleton/spinner giữ khung ổn định), `empty` (thông báo không có thành viên khớp bộ lọc), `error` (thông báo dễ hiểu cho khách + nút Retry, không crash hay vỡ layout). | `AC4` / `US-04` | `#6`, `#7` |
| **FR-07** | *(Phase 2 — P1)* Form liên hệ trực tiếp | Cho phép gửi tin nhắn (họ tên, email, nội dung) qua `POST /api/contact`, validate schema, chống spam/rate-limit cơ bản. *(Mở rộng từ Câu hỏi mở #1 — chờ chốt Q2)*. | `Section 5 #1` / `US-05` | `#9` |
| **FR-08** | *(Phase 2 — P1/P2)* Team Portfolio & Admin CRUD | Hiển thị danh sách dự án chung của team (`#10`, P1) và trang quản trị có xác thực để thêm/sửa/xóa thành viên (`#11`, P2). *(Mở rộng từ Câu hỏi mở #2, #3 — chờ chốt Q3)*. | `Section 5 #2, #3` / `US-05` | `#10`, `#11` |

### 5.2 Non-Functional Requirements (Yêu cầu phi chức năng)

| NFR ID | Hạng mục | Chỉ tiêu kiểm chứng được | Linked Issue(s) |
|---|---|---|---|
| **NFR-01** | **Responsive & Layout Integrity** | Desktop (`≥ 1024px`, chuẩn kiểm thử `1440×900`): lưới 2 hoặc 4 cột cân đối. Mobile (`375×812`): 1 cột dọc, vùng chạm nút lọc và nút xem chi tiết đủ lớn (`≥ 40px`), `document.documentElement.scrollWidth <= window.innerWidth`. | `#6`, `#7` |
| **NFR-02** | **Performance & Assets** | Tải trang nhanh trên desktop và mobile; dùng Next.js SSR/optimized rendering; ảnh đại diện có fallback SVG/initials cục bộ để không vỡ UI nếu external URL lỗi. API `/health` và `/api/members` phản hồi dưới `200ms` ở môi trường dev local. | `#5`, `#6`, `#8` |
| **NFR-03** | **Type Safety & Input Validation** | TypeScript `strict: true` + `noUncheckedIndexedAccess: true`; cổng `tsc --noEmit` chạy trong CI; mọi dữ liệu vào/ra API được parse bằng `zod` (cấm ép kiểu `as` thiếu kiểm tra). | `#4`, `#5`, `#8` |
| **NFR-04** | **Accessibility (a11y)** | Hỗ trợ điều hướng bàn phím (`Tab` qua filter & cards, `Enter`/`Space` mở chi tiết, `Esc` đóng modal nếu dùng modal), thuộc tính semantic ARIA (`role`, `aria-pressed`, `alt` ảnh đại diện). | `#6`, `#7` |
| **NFR-05** | **Security & Public Repo Hygiene** | Repo `nvmtamm/ai-modern-2026` là **public**: dữ liệu seed MVP sử dụng thông tin nhân vật tổng hợp/mẫu an toàn (synthetic), tuyệt đối không commit secret/token/PII thật; cấu hình qua biến môi trường (`.env.example`). | `#4`, `#8` |
| **NFR-06** | **Containerization & Testability** | Đóng gói multi-stage `Dockerfile` + `docker-compose.yml`, CI tự động chạy typecheck, unit/contract tests, component tests, production build và Playwright E2E happy path (`e2e/E2E-REPORT.md`). | `#7`, `#8` |

### 5.3 Logical Data Dictionary (Thực thể dữ liệu lõi)

- **`RoleEnum`**: `'PM' | 'BA' | 'FE' | 'BE'` (bắt buộc đúng 1 trong 4 giá trị trên mỗi thành viên).
- **`TeamOverview`**:
  - `name` (`string`, required): Tên team.
  - `slogan` (`string`, required): Khẩu hiệu ngắn.
  - `description` (`string`, required): Mô tả định hướng làm việc.
  - `ctaLabel` (`string`, required), `ctaHref` (`string`, required, mặc định `#team`).
- **`MemberSummary`**:
  - `id` (`string`, slug/uuid, unique, required)
  - `name` (`string`, required)
  - `role` (`RoleEnum`, required)
  - `title` (`string`, required — ví dụ: `Product / Project Manager`)
  - `avatarUrl` (`string`, URL/path hợp lệ, required)
  - `shortBio` (`string`, required)
  - `skills` (`string[]`, tối thiểu 1 kỹ năng, required)
- **`MemberDetail`** (kế thừa `MemberSummary` + mở rộng cho màn hình chi tiết):
  - `experience` (`Array<{ company: string; position: string; period: string; summary: string }>`, required)
  - `featuredProjects` (`Array<{ name: string; role: string; description: string; techStack: string[]; url?: string }>`, required)
  - `links` (`{ linkedin?: string; github?: string; email: string }`, tối thiểu có `email` hợp lệ và ít nhất 1 link mạng xã hội/portfolio)

### 5.4 SRS Traceability Matrix (Đồng bộ với GitHub Project #4 & Issues `#1–#11`)

| Issue | Tiêu đề rút gọn | SRS Coverage | Priority | Phase / Iteration | Role | Size / Est | Verification |
|---|---|---|---|---|---|---|---|
| [`#1`](https://github.com/nvmtamm/ai-modern-2026/issues/1) | Release verification: next release | Gate 8 (`#6`, `#7`) | `P0` | `Iteration` (MVP) | `PM` | — | Ticket theo dõi |
| [`#2`](https://github.com/nvmtamm/ai-modern-2026/issues/2) | Sprint 2026-W49 Umbrella | Toàn bộ MVP (`FR-01..06`, `NFR-01..06`) | `P0` | `Iteration` (MVP) | `PM` | `L` | Tổng hợp Q1–Q5 |
| [`#3`](https://github.com/nvmtamm/ai-modern-2026/issues/3) | Chốt PRD & Design Doc | PRD/SRS + Design (`Q1–Q5`) | `P0` | `Phase 1` · `Iteration` | `BA` | `S` (2h) | Review tài liệu |
| [`#4`](https://github.com/nvmtamm/ai-modern-2026/issues/4) | Contract-first Schema & Seed | `FR-05`, `NFR-03`, `NFR-05`, Data Dict | `P0` | `Phase 1` · `Iteration` | `BE` | `S` (2h) | CI (`tsc`, unit) |
| [`#5`](https://github.com/nvmtamm/ai-modern-2026/issues/5) | BE REST API & Tests | `FR-01..FR-05`, `NFR-02`, `NFR-03` | `P0` | `Phase 1` · `Iteration` | `BE` | `M` (4h) | CI (unit+contract) |
| [`#6`](https://github.com/nvmtamm/ai-modern-2026/issues/6) | FE Hero, Grid, Filter, Responsive | `FR-01..03`, `FR-06`, `NFR-01..02`, `NFR-04` | `P0` | `Phase 1` · `Iteration` | `FE` | `M` (4h) | `needs-verification` (row on `#1`) |
| [`#7`](https://github.com/nvmtamm/ai-modern-2026/issues/7) | FE Detail Modal/Route & Playwright E2E | `FR-04`, `FR-06`, `NFR-01`, `NFR-04`, `NFR-06` | `P0` | `Phase 1` · `Iteration` | `FE` | `S` (3h) | `needs-verification` (row on `#1`) |
| [`#8`](https://github.com/nvmtamm/ai-modern-2026/issues/8) | Dockerfile, docker-compose & CI Gate | `NFR-03`, `NFR-05`, `NFR-06` | `P0` | `Phase 1` · `Iteration` | `BE` | `S` (2h) | CI gate |
| [`#9`](https://github.com/nvmtamm/ai-modern-2026/issues/9) | Form liên hệ trực tiếp | `FR-07` (`US-05`) | `P1` | `Phase 2` · `Iteration 2` | `BE` | `M` (4h) | `needs-verification` |
| [`#10`](https://github.com/nvmtamm/ai-modern-2026/issues/10) | Mục Dự án tiêu biểu của Team | `FR-08` (`US-05`) | `P1` | `Phase 2` · `Iteration 2` | `FE` | `M` (4h) | `needs-verification` |
| [`#11`](https://github.com/nvmtamm/ai-modern-2026/issues/11) | Trang quản trị Admin CRUD | `FR-08` (`US-05`) | `P2` | `Phase 2` · `Iteration 2` | `BE` | `L` (8h) | `needs-verification` |

---

## 6. Later phases (`P1` / `P2`)

- **`#9` (`P1`) Form gửi tin nhắn liên hệ trực tiếp trên web:** Chuyển sang Iteration 2 để MVP giữ luồng liên hệ gọn nhẹ qua `mailto:` / LinkedIn / GitHub trước, tránh rủi ro spam và cần cấu hình SMTP/storage ngay ngày đầu.
- **`#10` (`P1`) Mục Dự án tiêu biểu của Team:** Bổ sung showcase ở cấp độ nhóm sau khi hồ sơ 4 cá nhân (kèm dự án cá nhân của từng người) đã hoạt động ổn định.
- **`#11` (`P2`) Trang quản trị (Admin CRUD thành viên):** Trì hoãn sang Phase 2 vì MVP chỉ có 4 thành viên cố định; quản lý qua API seed/JSON là đủ cho Sprint 1 và tránh phải thiết kế Auth/RBAC sớm.

---

## 7. Out of scope

- **Đăng ký/đăng nhập cho khách truy cập (Visitor Auth / SSO):** Khách xem công khai không cần tài khoản; thêm đăng nhập sẽ cản trở tỷ lệ tiếp cận.
- **CMS đa người dùng / đa tenant / phân quyền phức tạp:** Đội ngũ giai đoạn đầu cố định 4 thành viên (`PM`, `BA`, `FE`, `BE`).
- **Chat trực tuyến thời gian thực / đặt lịch họp tích hợp:** Ngoài mục tiêu giới thiệu nhanh và dẫn kênh liên hệ chuẩn.
- **Thay đổi số lượng vai trò cố định ngoài 4 vai trò MVP:** Giai đoạn MVP khóa 4 thẻ (`PM`, `BA`, `FE`, `BE`) đúng yêu cầu nghiệp vụ; mở rộng số thành viên lớn hơn sẽ xem xét sau MVP.

---

## 8. Decided

_Chưa có mục nào được xác nhận chính thức (`❓ open`). Theo nguyên tắc của `/product-define` và `/pm-sprint-delivery`, agent không tự coi giá trị mặc định đề xuất là quyết định của Stakeholder khi chưa có xác nhận tường minh._

---

## 9. Open questions & assumptions

### 9.1 Câu hỏi mở đang chờ quyết định (đồng bộ với Umbrella `#2`)

| ID | Liên quan | Câu hỏi cần chốt | Default đề xuất (chưa tự áp dụng) | Người quyết định | Trạng thái |
|---|---|---|---|---|---|
| **Q1** | `#3`, Arch | Dùng fullstack TypeScript (`Next.js + React + Tailwind + REST API zod` trong Docker) hay tách Go + protobuf/grpc-gateway? | Fullstack TypeScript trong Docker (`tsc --noEmit` strict + `zod`) | Architect / Team | ❓ open |
| **Q2** | `#9`, User Story §5.1 | MVP chỉ dùng link trực tiếp (`mailto:`, LinkedIn, GitHub) hay làm form gửi tin nhắn? | Link trực tiếp ở MVP; form liên hệ ở Phase 2 (`#9`) | Product / Stakeholder | ❓ open |
| **Q3** | `#11`, User Story §5.3 | MVP dùng seed data / JSON qua Backend API hay cần trang Admin CRUD? | Seed data qua Backend API ở MVP; Admin CRUD ở Phase 2 (`#11`) | Product / Stakeholder | ❓ open |
| **Q4** | `#7`, AC2 | Nhấn **Xem chi tiết** mở Modal/Drawer (đồng bộ URL, hỗ trợ `Esc`) hay chuyển trang `/members/[id]`? | Modal/Drawer đồng bộ URL (hỗ trợ `Esc`) hoặc route `/members/[id]` | Product / FE | ❓ open |
| **Q5** | `#8`, `#1` | Môi trường deploy để chạy `/qa-sprint-verify` & `/qa-e2e-test`? | `Docker Compose` local / staging container | DevOps / Team | ❓ open |

> Lưu ý: Câu hỏi mở #2 trong `user-story-team-website.md` (*Có cần thêm mục Dự án tiêu biểu của Team ở phiên bản tiếp theo không?*) đã được tách sẵn thành đề xuất Phase 2 [`#10`](https://github.com/nvmtamm/ai-modern-2026/issues/10) (`P1`) để không làm phình phạm vi MVP.

### 9.2 Giả định (Assumptions to validate)
1. **Giả định hồ sơ synthetic cho môi trường phát triển:** Vì repository là public, seed data ban đầu sẽ dùng thông tin mẫu tổng hợp cho 4 vai trò (`PM`, `BA`, `FE`, `BE`) cho đến khi Stakeholder cung cấp hồ sơ chính thức.
2. **Giả định ngôn ngữ hiển thị:** Giao diện người dùng sử dụng tiếng Việt nhất quán với bộ tiêu chí chấp nhận (`Xem chi tiết`, vai trò `PM/BA/FE/BE`, bộ lọc `All/PM/BA/FE/BE`).
3. **Giả định lưu trữ MVP:** Dữ liệu thành viên được phục vụ từ Backend API đọc file JSON/seed chuẩn hóa theo schema (thay thế bằng DB ở Phase 2 khi bật Admin CRUD `#11`) để giữ API contract không đổi với Frontend.
