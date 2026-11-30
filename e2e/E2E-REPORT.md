# E2E Happy-Path Test Report

**Date:** 2026-11-30  
**App:** Team VETERAN · FPTU HCMC (`backend/` C# .NET 8 @ `http://127.0.0.1:5050` + `frontend/` React 19 @ `http://127.0.0.1:3000`)  
**Environment:** Local fullstack servers (`dotnet run` + `vite dev`)  
**Launch command:** `cd e2e && npx playwright test`  
**Tool:** Playwright `1.65.1` (chromium)  
**Run artifacts:** `e2e/screenshots/20261130/`  
**Scope:** Happy path only — Desktop (`1440×900`) & Mobile (`375×812`)

## Summary

| Flow | Result | Steps | Screenshots |
|------|--------|-------|-------------|
| Desktop 1440×900 (Hero + CTA + 4 Cards + Filter BE + Detail Modal + Esc) | ✅ PASS | 5 | 5 |
| Mobile 375×812 (Responsive 1-col + Filter PM + Detail Modal) | ✅ PASS | 2 | 2 |

## Flow 1: Desktop 1440×900 Happy Path

**Sample data:** `data/team-seed.json` served via C# ASP.NET Core 8 API (`/api/team`, `/api/members`, `/api/members/:id`)

| # | Step | Expected | Observed | Screenshot |
|---|---|---|---|---|
| 1 | Open `/` | Hero (`Team VETERAN`), `nvmtamm@gmail.com` link, CTA visible | Rendered cleanly, 0 console errors | ![](screenshots/20261130/desktop/01-hero-landing.png) |
| 2 | Click CTA `#team` | 4 member cards (`PM`, `BA`, `FE`, `BE`) rendered | All 4 cards displayed | ![](screenshots/20261130/desktop/02-team-grid.png) |
| 3 | Click Role Filter `BE` | Grid filters to 1 `BE` card (`Ngô Thị Kim Ngân`) | Exact 1 card shown | ![](screenshots/20261130/desktop/03-filter-be.png) |
| 4 | Click **Xem chi tiết** | Dialog opens, URL syncs `?member=ngo-thi-kim-ngan`, projects & `nvmtamm@gmail.com` visible | Dialog + `Aegis-IoT` + contact links visible | ![](screenshots/20261130/desktop/04-member-detail-modal.png) |
| 5 | Press `Escape` & click `All` | Modal closes and 4 cards restored | Dialog closed, 4 cards visible | ![](screenshots/20261130/desktop/05-modal-closed.png) |

## Flow 2: Mobile 375×812 Responsive Happy Path

| # | Step | Expected | Observed | Screenshot |
|---|---|---|---|---|
| 1 | Open `/` at `375×812` | 1-column layout, `scrollWidth <= innerWidth` | Zero horizontal overflow, 4 cards stacked | ![](screenshots/20261130/mobile/01-mobile-landing.png) |
| 2 | Filter `PM` & click **Xem chi tiết** | Modal opens cleanly on Mobile with `Nguyễn Văn Minh Tâm` | Dialog readable, 0 console errors | ![](screenshots/20261130/mobile/02-mobile-detail.png) |

## Test data cleanup
- Read-only MVP seed (`data/team-seed.json`): no entities created or mutated (`Residual test data: none`).
