#!/usr/bin/env python3
"""
真实的鼠标点击模拟
使用 pyobjc 调用 macOS 原生 API
"""

import sys
import time
from Quartz.CoreGraphics import (
    CGEventCreateMouseEvent,
    CGEventPost,
    kCGEventMouseMoved,
    kCGEventLeftMouseDown,
    kCGEventLeftMouseUp,
    kCGHIDEventTap,
)

def mouse_move(x, y):
    """移动鼠标到指定位置"""
    event = CGEventCreateMouseEvent(None, kCGEventMouseMoved, (x, y), 0)
    CGEventPost(kCGHIDEventTap, event)

def mouse_click(x, y, duration=0.1):
    """完整的鼠标点击（移动 + 按下 + 释放）"""
    # 移动鼠标
    mouse_move(x, y)
    time.sleep(0.05)  # 短暂延迟

    # 按下
    down_event = CGEventCreateMouseEvent(None, kCGEventLeftMouseDown, (x, y), 0)
    CGEventPost(kCGHIDEventTap, down_event)
    time.sleep(duration)  # 模拟按住时间

    # 释放
    up_event = CGEventCreateMouseEvent(None, kCGEventLeftMouseUp, (x, y), 0)
    CGEventPost(kCGHIDEventTap, up_event)

def main():
    if len(sys.argv) < 3:
        print("用法: python3 real_mouse_click.py <x> <y> [按住时间(秒)]")
        print("示例: python3 real_mouse_click.py 1000 500 0.1")
        sys.exit(1)

    x = int(sys.argv[1])
    y = int(sys.argv[2])
    duration = float(sys.argv[3]) if len(sys.argv) > 3 else 0.1

    print(f"🖱️  点击 ({x}, {y}), 按住 {duration} 秒")
    mouse_click(x, y, duration)
    print("✅ 点击完成")

if __name__ == "__main__":
    main()
