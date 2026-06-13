from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    
    # Capture console messages
    console_messages = []
    page.on("console", lambda msg: console_messages.append(f"[{msg.type}] {msg.text}"))
    page.on("pageerror", lambda err: console_messages.append(f"[PAGE_ERROR] {err}"))
    
    page.goto('http://localhost:3000/questions')
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(2000)
    
    # Screenshot initial state
    page.screenshot(path='d:/项目/ai-interview-coach （AI 求职陪练官）/test/screenshot_initial.png', full_page=True)
    
    # Try clicking "自适应练习" button
    print("=== Clicking '自适应练习' button ===")
    btn_adaptive = page.locator('button:has-text("自适应练习")')
    print(f"Found {btn_adaptive.count()} buttons matching '自适应练习'")
    if btn_adaptive.count() > 0:
        btn_adaptive.first.click()
        page.wait_for_timeout(5000)
        page.screenshot(path='d:/项目/ai-interview-coach （AI 求职陪练官）/test/screenshot_after_adaptive.png', full_page=True)
    
    # Go back to questions list
    back_btn = page.locator('button:has-text("返回题库")')
    if back_btn.count() > 0:
        back_btn.first.click()
        page.wait_for_timeout(2000)
    
    # Try clicking "AI 出题" button
    print("=== Clicking 'AI 出题' button ===")
    btn_generator = page.locator('button:has-text("AI 出题")')
    print(f"Found {btn_generator.count()} buttons matching 'AI 出题'")
    if btn_generator.count() > 0:
        btn_generator.first.click()
        page.wait_for_timeout(2000)
        page.screenshot(path='d:/项目/ai-interview-coach （AI 求职陪练官）/test/screenshot_after_generator.png', full_page=True)
    
    # Print console messages
    print("\n=== Console Messages ===")
    for msg in console_messages:
        print(msg)
    
    browser.close()
