#!/usr/bin/env python3
"""
图像识别脚本 - 在屏幕上查找目标图像的位置
使用 OpenCV 进行模板匹配
"""

import cv2
import numpy as np
import sys
import os

def find_on_screen(template_path, threshold=0.8):
    """在屏幕截图中查找模板图像"""

    # 截屏
    screen_path = "/tmp/temp_screen.png"
    os.system(f"/usr/sbin/screencapture -x {screen_path}")

    # 读取图像
    screen = cv2.imread(screen_path)
    template = cv2.imread(template_path)

    if screen is None:
        print(f"ERROR: Cannot read screen image from {screen_path}")
        sys.exit(1)

    if template is None:
        print(f"ERROR: Cannot read template image from {template_path}")
        sys.exit(1)

    # 模板匹配
    result = cv2.matchTemplate(screen, template, cv2.TM_CCOEFF_NORMED)
    min_val, max_val, min_loc, max_loc = cv2.minMaxLoc(result)

    # 检查相似度
    if max_val >= threshold:
        x, y = max_loc
        h, w = template.shape[:2]
        # 返回中心点
        center_x = x + w // 2
        center_y = y + h // 2
        print(f"{center_x},{center_y}")
    else:
        print(f"NOT_FOUND:{max_val:.4f}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 find_image.py <template_path> [threshold]")
        sys.exit(1)

    template_path = sys.argv[1]
    threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8

    find_on_screen(template_path, threshold)
