#!/usr/bin/env python3
"""Browser smoke test for the current solar-system UI."""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import time
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run smoke checks with Playwright.")
    parser.add_argument("--port", type=int, default=8020, help="Local HTTP port.")
    return parser.parse_args()


async def run_browser_checks(base_url: str) -> dict:
    logs: list[str] = []
    page_errors: list[str] = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1600, "height": 900})
        page.on("console", lambda msg: logs.append(f"{msg.type}: {msg.text}"))
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        response = await page.goto(f"{base_url}/index.html", wait_until="domcontentloaded")
        if not response or response.status != 200:
            raise RuntimeError(f"Page load failed, status={response.status if response else None}")

        await page.wait_for_timeout(1200)
        await page.wait_for_function("() => !!window.__solarDebug", timeout=20000)

        # Non-linear time-scale controls
        await page.evaluate(
            """
            () => {
              const slider = document.querySelector('#timeScale');
              const number = document.querySelector('#timeScaleNumber');
              if (!slider || !number) return;
              slider.value = '0';
              slider.dispatchEvent(new Event('input', { bubbles: true }));
            }
            """
        )
        await page.wait_for_timeout(80)
        time_at_min = float(await page.input_value("#timeScaleNumber"))

        await page.evaluate(
            """
            () => {
              const slider = document.querySelector('#timeScale');
              if (!slider) return;
              slider.value = '1000';
              slider.dispatchEvent(new Event('input', { bubbles: true }));
            }
            """
        )
        await page.wait_for_timeout(80)
        time_at_max = float(await page.input_value("#timeScaleNumber"))

        await page.evaluate(
            """
            () => {
              const slider = document.querySelector('#timeScale');
              if (!slider) return;
              slider.value = '500';
              slider.dispatchEvent(new Event('input', { bubbles: true }));
            }
            """
        )
        await page.wait_for_timeout(80)
        time_at_mid = float(await page.input_value("#timeScaleNumber"))

        # Focus-follow check
        await page.evaluate("window.__solarDebug.focusBody('earth')")
        max_target_error = 0.0
        follow_key_during_focus = None

        for _ in range(5):
            await page.wait_for_timeout(220)
            metric = await page.evaluate(
                """
                () => {
                  const earth = window.__solarDebug.getBodyWorldPosition('earth');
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
                follow_key_during_focus = metric["followTargetKey"]
                max_target_error = max(max_target_error, float(metric["targetError"]))

        # Overview should clear focus-follow target
        await page.evaluate("window.__solarDebug.fitOverview()")
        await page.wait_for_timeout(1200)
        state_after_overview = await page.evaluate("window.__solarDebug.getCameraState()")
        follow_key_after_overview = state_after_overview["followTargetKey"] if state_after_overview else None

        # Moon tidal lock should remain stable under high time rate
        await page.evaluate(
            """
            () => {
              const number = document.querySelector('#timeScaleNumber');
              if (!number) return;
              number.value = '30';
              number.dispatchEvent(new Event('input', { bubbles: true }));
            }
            """
        )
        max_moon_tidal_error_deg = 0.0
        for _ in range(3):
            await page.wait_for_timeout(180)
            sample = await page.evaluate("window.__solarDebug.getTidalLockError('moon')")
            if sample:
                max_moon_tidal_error_deg = max(max_moon_tidal_error_deg, float(sample["errorDeg"]))

        await browser.close()

    return {
        "logs": logs,
        "page_errors": page_errors,
        "time_at_min": time_at_min,
        "time_at_mid": time_at_mid,
        "time_at_max": time_at_max,
        "follow_key_during_focus": follow_key_during_focus,
        "max_target_error": max_target_error,
        "follow_key_after_overview": follow_key_after_overview,
        "max_moon_tidal_error_deg": max_moon_tidal_error_deg,
    }


def main() -> int:
    args = parse_args()
    port = args.port
    base_url = f"http://127.0.0.1:{port}"

    server = subprocess.Popen(
        ["python3", "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)

    try:
        result = asyncio.run(run_browser_checks(base_url))
    finally:
        server.terminate()
        try:
            server.wait(timeout=2)
        except subprocess.TimeoutExpired:
            server.kill()

    print(json.dumps(result, indent=2, ensure_ascii=False))

    if result["page_errors"]:
        print("[fail] page errors detected")
        return 1
    if abs(result["time_at_min"] - 0.1) > 0.01:
        print("[fail] time slider min mapping is incorrect")
        return 1
    if abs(result["time_at_max"] - 1000) > 1.0:
        print("[fail] time slider max mapping is incorrect")
        return 1
    if abs(result["time_at_mid"] - 10) > 0.5:
        print("[fail] time slider midpoint should map near 10 for log-scale control")
        return 1
    if result["follow_key_during_focus"] != "earth":
        print("[fail] focus-follow did not lock to earth")
        return 1
    if result["max_target_error"] > 1e-3:
        print("[fail] camera target drifted too far from focused body")
        return 1
    if result["follow_key_after_overview"] is not None:
        print("[fail] overview did not clear focus-follow target")
        return 1
    if result["max_moon_tidal_error_deg"] > 0.1:
        print("[fail] moon tidal lock error is too large")
        return 1

    print("[ok] smoke checks passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
