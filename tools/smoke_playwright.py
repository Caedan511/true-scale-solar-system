#!/usr/bin/env python3
"""Small browser smoke test for the solar-system page."""

from __future__ import annotations

import argparse
import asyncio
import subprocess
import time
from pathlib import Path

from playwright.async_api import async_playwright


ROOT = Path(__file__).resolve().parents[1]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run smoke checks with Playwright.")
    parser.add_argument("--port", type=int, default=8020, help="Local HTTP port.")
    parser.add_argument(
        "--out",
        type=Path,
        default=ROOT / "artifacts" / "smoke",
        help="Directory to store screenshots.",
    )
    return parser.parse_args()


async def run_browser_checks(
    base_url: str, out_dir: Path
) -> tuple[list[str], list[str], float, str | None, float, float]:
    out_dir.mkdir(parents=True, exist_ok=True)
    logs: list[str] = []
    page_errors: list[str] = []
    max_target_error = 0.0
    follow_key = None
    final_camera_distance = 0.0
    expected_focus_distance = 0.0

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1600, "height": 900})
        page.on("console", lambda msg: logs.append(f"{msg.type}: {msg.text}"))
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        response = await page.goto(f"{base_url}/index.html", wait_until="domcontentloaded")
        if not response or response.status != 200:
            raise RuntimeError(f"Page load failed, status={response.status if response else None}")

        await page.wait_for_timeout(1800)
        await page.wait_for_function(
            "document.querySelectorAll('#planetSelect option').length >= 10",
            timeout=20000,
        )
        await page.screenshot(path=str(out_dir / "overview.png"), full_page=True)

        await page.select_option("#planetSelect", "earth")
        await page.click("#focusBtn")

        for _ in range(6):
            await page.wait_for_timeout(500)
            metric = await page.evaluate(
                """
                () => {
                  if (!window.__solarDebug) return null;
                  const earth = window.__solarDebug.getBodyWorldPosition("earth");
                  const state = window.__solarDebug.getCameraState();
                  if (!earth || !state) return null;
                  const dx = earth.x - state.target.x;
                  const dy = earth.y - state.target.y;
                  const dz = earth.z - state.target.z;
                  return {
                    followTargetKey: state.followTargetKey,
                    targetError: Math.sqrt(dx * dx + dy * dy + dz * dz)
                  };
                }
                """
            )
            if metric:
                follow_key = metric["followTargetKey"]
                max_target_error = max(max_target_error, float(metric["targetError"]))

        final_state = await page.evaluate("window.__solarDebug.getCameraState()")
        debug_earth = await page.evaluate("window.__solarDebug.getBodyDebug('earth')")
        if final_state:
            dx = float(final_state["camera"]["x"]) - float(final_state["target"]["x"])
            dy = float(final_state["camera"]["y"]) - float(final_state["target"]["y"])
            dz = float(final_state["camera"]["z"]) - float(final_state["target"]["z"])
            final_camera_distance = (dx * dx + dy * dy + dz * dz) ** 0.5
        if debug_earth:
            expected_focus_distance = float(debug_earth["focusDistance"])

        await page.screenshot(path=str(out_dir / "focus-earth.png"), full_page=True)
        await browser.close()

    return logs, page_errors, max_target_error, follow_key, final_camera_distance, expected_focus_distance


def main() -> int:
    args = parse_args()
    port = args.port
    out_dir = args.out
    base_url = f"http://127.0.0.1:{port}"

    server = subprocess.Popen(
        ["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)

    try:
        logs, page_errors, max_target_error, follow_key, final_camera_distance, expected_focus_distance = asyncio.run(
            run_browser_checks(base_url, out_dir)
        )
    finally:
        server.terminate()
        try:
            server.wait(timeout=2)
        except subprocess.TimeoutExpired:
            server.kill()

    print(f"[smoke] screenshots: {out_dir}")
    print(f"[smoke] page errors: {len(page_errors)}")
    for err in page_errors:
        print(f"[pageerror] {err}")

    print(f"[smoke] console lines: {len(logs)}")
    for line in logs:
        print(f"[console] {line}")

    print(f"[smoke] follow target key: {follow_key}")
    print(f"[smoke] max target error: {max_target_error:.8f}")
    print(f"[smoke] final camera distance: {final_camera_distance:.8f}")
    print(f"[smoke] expected focus distance: {expected_focus_distance:.8f}")

    if page_errors:
        return 1
    if follow_key != "earth":
        print("[fail] follow target did not lock to earth")
        return 1
    if max_target_error > 1e-3:
        print("[fail] follow target drifted too far from selected body")
        return 1
    if final_camera_distance > max(0.002, expected_focus_distance * 6):
        print("[fail] camera stayed too far from focused body")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
