import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const RUN_DIR = path.resolve(import.meta.dirname, "screenshots/20261130");
const DESKTOP_DIR = path.join(RUN_DIR, "desktop");
const MOBILE_DIR = path.join(RUN_DIR, "mobile");

test.beforeAll(() => {
  fs.mkdirSync(DESKTOP_DIR, { recursive: true });
  fs.mkdirSync(MOBILE_DIR, { recursive: true });
});

test.describe("Team Website MVP Happy Path (#7)", () => {
  test("Desktop 1440x900: Hero + CTA, 4 Role Cards, Filter BE, Member Detail Modal & Esc", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Step 1: Hero & CTA & Contact Gmail
    await expect(page.getByRole("heading", { name: /Team VETERAN/i })).toBeVisible();
    await expect(page.locator('a[href="mailto:nvmtamm@gmail.com"]').first()).toBeVisible();
    await page.screenshot({ path: path.join(DESKTOP_DIR, "01-hero-landing.png") });

    // Step 2: 4 Member Cards
    await page.getByRole("link", { name: /Khám phá đội ngũ/i }).click();
    const grid = page.getByTestId("team-grid");
    await expect(grid).toBeVisible();
    await expect(grid.locator("article")).toHaveCount(4);
    await expect(grid).toContainText("Nguyễn Văn Minh Tâm");
    await expect(grid).toContainText("Nguyễn Lê Kỳ Thư");
    await expect(grid).toContainText("Nguyễn Ngọc Anh");
    await expect(grid).toContainText("Ngô Thị Kim Ngân");
    await page.screenshot({ path: path.join(DESKTOP_DIR, "02-team-grid.png") });

    // Step 3: Filter BE
    await page.getByRole("button", { name: "BE", exact: true }).click();
    await expect(grid.locator("article")).toHaveCount(1);
    await expect(grid).toContainText("Ngô Thị Kim Ngân");
    await page.screenshot({ path: path.join(DESKTOP_DIR, "03-filter-be.png") });

    // Step 4: Open Member Detail Modal
    await page.getByRole("button", { name: /Xem chi tiết/i }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Aegis-IoT");
    await expect(dialog.locator('a[href="mailto:nvmtamm@gmail.com"]')).toBeVisible();
    expect(page.url()).toContain("?member=ngo-thi-kim-ngan");
    await page.screenshot({ path: path.join(DESKTOP_DIR, "04-member-detail-modal.png") });

    // Step 5: Close with Escape & reset filter to All
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(grid.locator("article")).toHaveCount(4);
    await page.screenshot({ path: path.join(DESKTOP_DIR, "05-modal-closed.png") });

    expect(consoleErrors).toEqual([]);
  });

  test("Mobile 375x812: Responsive 1-col layout with zero horizontal overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "networkidle" });

    const grid = page.getByTestId("team-grid");
    await expect(grid.locator("article")).toHaveCount(4);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
    await page.screenshot({ path: path.join(MOBILE_DIR, "01-mobile-landing.png") });

    await page.getByRole("button", { name: "PM", exact: true }).click();
    await expect(grid.locator("article")).toHaveCount(1);
    await page.getByRole("button", { name: /Xem chi tiết/i }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Nguyễn Văn Minh Tâm");
    await page.screenshot({ path: path.join(MOBILE_DIR, "02-mobile-detail.png") });

    expect(consoleErrors).toEqual([]);
  });
});
