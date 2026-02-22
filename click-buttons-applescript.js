#!/usr/bin/env node

/**
 * UI 自动化脚本 - 点击三个按钮（三步流程）
 * 基于图像识别（使用 AppleScript + screencapture）
 *
 * 流程：
 * 1. 点击 step1.png (用户/个人资料图标)
 * 2. 等待 1 秒
 * 3. 点击 step2.png (垃圾桶图标)
 * 4. 等待 1 秒
 * 5. 点击 step3.png (删除按钮)
 * 6. 等待 1 秒
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 图片路径
const step1Image = path.join(__dirname, 'images', 'step1.png');
const step2Image = path.join(__dirname, 'images', 'step2.png');
const step3Image = path.join(__dirname, 'images', 'step3.png');

// 配置
const config = {
  // 点击后等待时间（毫秒）
  waitAfterClick: 1000,
  // 重复次数
  maxRetries: 3,
  // 重试间隔（毫秒）
  retryDelay: 1000,
  // 容错范围（像素）
  tolerance: 5,
};

// 工具函数：延迟
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 工具函数：执行 shell 命令
async function execCommand(cmd) {
  const { stdout, stderr } = await execAsync(cmd);
  if (stderr && !stderr.includes('screencapture')) {
    console.warn(`⚠️  命令警告: ${stderr}`);
  }
  return stdout.trim();
}

// 工具函数：使用 sips 获取图片位置（简化版，实际使用 OCR 或图像匹配库）
async function findImagePosition(imagePath) {
  console.log(`🔍 查找图像: ${imagePath}`);

  // 使用 ImageMagick 的 compare 或 python 的 OpenCV 会更准确
  // 这里提供一个简化的版本：使用 macOS 原生命令

  try {
    // 尝试使用 python + opencv 进行图像识别
    const pythonScript = `
import cv2
import numpy as np
import sys

template_path = "${imagePath.replace(/\\/g, '/')}"
screen_path = "/tmp/temp_screen.png"

# 截屏（使用绝对路径）
import os
os.system("/usr/sbin/screencapture -x " + screen_path)

# 读取图像
screen = cv2.imread(screen_path)
template = cv2.imread(template_path)

if screen is None or template is None:
    print("ERROR: Cannot read images")
    sys.exit(1)

# 模板匹配
result = cv2.matchTemplate(screen, template, cv2.TM_CCOEFF_NORMED)
min_val, max_val, min_loc, max_loc = cv2.minMaxLoc(result)

# 阈值
threshold = 0.8
if max_val >= threshold:
    x, y = max_loc
    h, w = template.shape[:2]
    # 返回中心点
    center_x = x + w // 2
    center_y = y + h // 2
    print(f"{center_x},{center_y}")
else:
    print(f"NOT_FOUND:{max_val}")
    sys.exit(1)
`;

    const { stdout } = await execAsync(`python3 -c "${pythonScript.replace(/"/g, '\\"')}"`);

    if (stdout.startsWith('NOT_FOUND')) {
      const similarity = stdout.split(':')[1];
      throw new Error(`图像识别失败，相似度: ${similarity}`);
    }

    const [x, y] = stdout.split(',').map(Number);
    console.log(`✅ 找到图像！位置: x=${x}, y=${y}`);
    return { x, y };

  } catch (error) {
    throw new Error(`图像识别失败: ${error.message}`);
  }
}

// 工具函数：带重试的查找图像
async function findImageWithRetry(imagePath, retries = config.maxRetries) {
  for (let i = 0; i < retries; i++) {
    try {
      const position = await findImagePosition(imagePath);
      return position;
    } catch (error) {
      console.log(`⚠️  第 ${i + 1} 次查找失败: ${error.message}`);

      if (i < retries - 1) {
        console.log(`⏳ 等待 ${config.retryDelay / 1000} 秒后重试...`);
        await sleep(config.retryDelay);
      }
    }
  }

  throw new Error(`❌ 无法找到图像: ${imagePath} (已重试 ${retries} 次)`);
}

// 工具函数：使用 AppleScript 点击指定位置
async function clickAt(x, y, description) {
  console.log(`🖱️  ${description}: 点击 (${x}, ${y})`);

  const applescript = `
tell application "System Events"
    click at {${x}, ${y}}
end tell
`;

  try {
    await execCommand(`osascript -e '${applescript}'`);
    console.log('✅ 点击成功');
  } catch (error) {
    console.error(`❌ 点击失败: ${error.message}`);
    throw error;
  }
}

// 主函数
async function main() {
  console.log('🚀 开始 UI 自动化');
  console.log('=' .repeat(50));
  console.log(`⏰ 开始时间: ${new Date().toLocaleString('zh-CN')}`);
  console.log('');

  try {
    // 检查 Python 和 OpenCV
    try {
      await execCommand('python3 -c "import cv2"');
    } catch {
      throw new Error('需要安装 OpenCV: pip3 install opencv-python');
    }

    // === 第一步：点击 step1 图标按钮 ===
    console.log('📌 第一步: 点击用户/个人资料图标');
    console.log('-' .repeat(30));

    console.log('💡 请确保目标界面已打开并可见');
    await sleep(2000); // 给用户 2 秒准备时间

    const position1 = await findImageWithRetry(step1Image);
    await clickAt(position1.x, position1.y, '点击 step1 图标');

    console.log('');
    console.log('⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log('');

    // === 第二步：点击 step2 红色按钮（垃圾桶） ===
    console.log('📌 第二步: 点击垃圾桶图标（红色框）');
    console.log('-' .repeat(30));

    const position2 = await findImageWithRetry(step2Image);
    await clickAt(position2.x, position2.y, '点击 step2 按钮');

    console.log('');
    console.log('⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log('');

    // === 第三步：点击 step3 红色按钮（删除） ===
    console.log('📌 第三步: 点击删除按钮（红色框）');
    console.log('-' .repeat(30));

    const position3 = await findImageWithRetry(step3Image);
    await clickAt(position3.x, position3.y, '点击 step3 按钮');

    console.log('');
    console.log('⏳ 等待操作完成...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log('');

    // === 完成 ===
    console.log('=' .repeat(50));
    console.log('✅ 自动化任务完成！');
    console.log(`⏰ 结束时间: ${new Date().toLocaleString('zh-CN')}`);
    console.log('');
    console.log('💡 提示: 脚本已正常退出');

  } catch (error) {
    console.log('');
    console.log('=' .repeat(50));
    console.error('❌ 自动化任务失败！');
    console.error(`错误: ${error.message}`);
    console.log('');
    console.log('💡 可能的原因:');
    console.log('1. 图像不在屏幕上可见区域');
    console.log('2. 界面状态与截图时不一致');
    console.log('3. 需要安装 OpenCV: pip3 install opencv-python');
    console.log('4. 屏幕分辨率或缩放比例变化');
    console.log('');
    console.log('🔧 建议的解决方法:');
    console.log('1. 安装依赖: pip3 install opencv-python');
    console.log('2. 重新截取目标图像（确保包含更多上下文）');
    console.log('3. 检查权限: 系统设置 > 隐私与安全性 > 辅助功能');
    console.log('4. 调整 config.tolerance 的值');

    process.exit(1);
  }
}

// 运行
main();
