"""Exercise the generated prototype over HTTP or on the live Pages site."""

import argparse

from playwright.sync_api import expect, sync_playwright


def verify(url: str, channel: str | None) -> None:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=channel)
        page = browser.new_page(
            viewport={"width": 1440, "height": 900},
            reduced_motion="reduce",
            service_workers="block",
        )
        errors = []
        unexpected = []

        def allow_page_only(route):
            if route.request.url == url and route.request.method == "GET" and route.request.is_navigation_request():
                route.continue_()
                return
            unexpected.append(f"{route.request.method} {route.request.url}")
            route.abort()

        page.route("**/*", allow_page_only)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)

        response = page.goto(url)
        assert response is not None and response.status == 200 and response.url == url, (
            f"Expected HTTP 200 at {url}, got {response.status if response else 'no response'}"
        )
        expect(page).to_have_title("DSH Workbench · Scope Atlas 4.5.6 · Quiet Aggregation")
        expect(page.locator(".foot").get_by_text("模拟数据 · 非真实交付状态", exact=True)).to_be_visible()
        print(f"PASS HTTP 200 and synthetic data label (Chromium {browser.version})")

        timeline = page.locator("#scroll")
        expect(timeline).to_be_visible()
        day_before = page.evaluate("day")
        box = timeline.bounding_box()
        assert box is not None
        page.mouse.move(box["x"] + box["width"] * 0.65, box["y"] + 35)
        page.mouse.wheel(0, -125)
        page.wait_for_function("(scale) => day > scale", arg=day_before)
        print("PASS timeline wheel zoom")

        page.locator('.row[data-row="050"] .req-title').click()
        inspector = page.locator("#inspector")
        expect(inspector).to_have_attribute("aria-hidden", "false")
        expect(inspector.locator("#identity")).to_contain_text("权限服务分批生产发布")
        expect(inspector.locator("#detail .event").filter(has_text="首批部署成功")).to_be_visible()
        page.get_by_role("button", name="关闭详情").click()
        expect(inspector).to_have_attribute("aria-hidden", "true")
        print("PASS requirement details and historical event")

        page.locator('button.scope-entry[data-enter="050/release"]').click()
        expect(page.locator("html")).to_have_attribute("data-scope", "inner")
        expect(page.locator("#crumb")).to_contain_text("权限服务分批生产发布 / 上线")
        page.get_by_role("button", name="返回上一层").click()
        expect(page.locator("html")).to_have_attribute("data-scope", "root")
        print("PASS enter a requirement stage and return")

        theme = page.locator("#theme")
        for value in ("dark", "light"):
            theme.click()
            expect(page.locator("html")).to_have_attribute("data-theme", value)
        print("PASS switch dark and light themes")

        feed = page.locator("#change-feed")
        dialog = page.get_by_role("dialog", name="需求变化")
        feed.click()
        expect(dialog.get_by_text("上线日期调整", exact=True).first).to_be_visible()
        dialog.get_by_role("button", name="关闭动态").click()
        expect(dialog).to_be_hidden()
        unread = page.locator("#change-count")
        previous = int(unread.inner_text())

        page.get_by_role("button", name="演练部署").click()
        expect(page.locator(".awareness-toast")).to_be_visible(timeout=10_000)
        expect(unread).to_have_text(str(previous + 3))
        feed.click()
        failure = dialog.get_by_role("button", name="公共服务 · 测试部署失败", exact=False)
        expect(failure).to_be_visible()
        failure.click()
        expect(dialog).to_be_hidden()
        expect(unread).to_have_text(str(previous + 2))
        print("PASS change feed, simulated deployment alert and read state")

        assert not unexpected, f"Unexpected browser requests: {unexpected}"
        assert not errors, f"Browser errors: {errors}"
        print("PASS no JavaScript errors or additional HTTP requests")
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Absolute URL of the demo, ending in /")
    parser.add_argument("--channel", help="Installed browser channel, for example chrome")
    args = parser.parse_args()
    verify(args.url, args.channel)
