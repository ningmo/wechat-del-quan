#!/usr/bin/env python3
"""
诊断脚本 - 测试所有图像的识别情况
"""

import cv2
import numpy as np
import sys
import os

def test_all_images():
    """测试所有图片的识别情况"""

    # 截屏
    screen_path = "/tmp/diagnosis_screen.png"
    os.system(f"/usr/sbin/screencapture -x {screen_path}")

    # 读取屏幕
    screen = cv2.imread(screen_path)
    if screen is None:
        print("❌ 无法读取屏幕截图")
        return

    print(f"📊 屏幕尺寸: {screen.shape[1]} x {screen.shape[0]}")
    print("")

    # 测试的图片列表
    test_images = [
        ("step1.png", "用户/个人资料图标"),
        ("step2.png", "垃圾桶图标"),
        ("step3.png", "删除按钮"),
    ]

    base_dir = "/Users/yangshaofeng/.openclaw/workspace/automation/mac-ui-automation/images"

    print("=" * 60)
    print("图像识别测试结果")
    print("=" * 60)
    print("")

    for filename, description in test_images:
        image_path = os.path.join(base_dir, filename)

        if not os.path.exists(image_path):
            print(f"❌ {filename} ({description})")
            print(f"   文件不存在")
            print("")
            continue

        template = cv2.imread(image_path)
        if template is None:
            print(f"❌ {filename} ({description})")
            print(f"   无法读取图片文件")
            print("")
            continue

        # 模板匹配
        result = cv2.matchTemplate(screen, template, cv2.TM_CCOEFF_NORMED)
        min_val, max_val, min_loc, max_loc = cv2.minMaxLoc(result)

        # 格式化相似度
        similarity = max_val * 100

        print(f"📌 {filename} ({description})")
        print(f"   图片尺寸: {template.shape[1]} x {template.shape[0]}")
        print(f"   最高相似度: {similarity:.2f}%")

        if max_val >= 0.6:
            x, y = max_loc
            h, w = template.shape[:2]
            center_x = x + w // 2
            center_y = y + h // 2
            print(f"   位置: ({center_x}, {center_y})")
            print(f"   状态: ✅ 找到")
        else:
            print(f"   状态: ❌ 未找到 (需要 >= 60% 相似度)")

        print("")

    print("=" * 60)
    print("💡 建议:")
    print("- 相似度低于 60% 的图像无法被识别")
    print("- 如果图像应该在屏幕上但未找到，可能需要:")
    print("  1. 重新截取（包含更多上下文）")
    print("  2. 等待界面加载完成")
    print("  3. 滚动到正确的位置")
    print("- 屏幕截图已保存到: /tmp/diagnosis_screen.png")
    print("=" * 60)

if __name__ == "__main__":
    test_all_images()
