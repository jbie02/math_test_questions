import asyncio
from playwright.async_api import async_playwright
import os

async def main():
    # Use a fresh context to get seed data
    user_data = os.path.join(os.getcwd(), "test_verify_data")
    async with async_playwright() as p:
        browser = await p.chromium.launch_persistent_context(
            user_data,
            executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            headless=True,
            viewport={"width": 1400, "height": 900},
        )
        page = await browser.new_page()
        await page.goto("http://localhost:5180")
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(2)

        # 1. Check the four type buttons in editor
        print("=== 1. 题型按钮检查 ===")
        await page.click("text=添加题目")
        await asyncio.sleep(1)

        type_buttons = page.locator("button:has-text('单选题'), button:has-text('多选题'), button:has-text('填空题'), button:has-text('解答题')")
        count = await type_buttons.count()
        print(f"题型按钮数量: {count}")
        for i in range(count):
            print(f"  按钮{i+1}: {await type_buttons.nth(i).inner_text()}")

        # Check no 'choice' or '选择题' button
        old_btn = page.locator("button:has-text('选择题')")
        print(f"旧'选择题'按钮存在: {await old_btn.count() > 0}")

        # 2. Check choice options appear for single_choice
        print("\n=== 2. 单选题选项区 ===")
        single_btn = page.locator("button:has-text('单选题')")
        await single_btn.click()
        await asyncio.sleep(0.5)
        opt_input = page.locator("input[placeholder*='选项']")
        print(f"选项输入框数量: {await opt_input.count()}")

        # 3. Click multiple_choice and verify multi-select
        print("\n=== 3. 多选题切换 ===")
        multi_btn = page.locator("button:has-text('多选题')")
        await multi_btn.click()
        await asyncio.sleep(0.5)
        # Answer label should say "多选"
        ans_label = page.locator("text=多选")
        print(f"多选提示存在: {await ans_label.count() > 0}")

        # 4. Go back to browser and check knowledge tree
        print("\n=== 4. 知识点树 - 竞赛知识点 ===")
        await page.click("text=题库浏览")
        await asyncio.sleep(1)
        await page.click("text=筛选")
        await asyncio.sleep(0.5)

        # Look for 竞赛知识点 in the tree
        contest = page.locator("text=竞赛知识点")
        print(f"'竞赛知识点'存在: {await contest.count() > 0}")

        # Expand it
        if await contest.count() > 0:
            await contest.first.click()
            await asyncio.sleep(0.5)
            for name in ['平面几何', '数论', '组合', '图论']:
                node = page.locator(f"text={name}")
                print(f"  '{name}'存在: {await node.count() > 0}")

        await browser.close()
        # Cleanup
        import shutil
        shutil.rmtree(user_data, ignore_errors=True)
        print("\n✅ 全部检查完成")

asyncio.run(main())
