#!/usr/bin/env node

/**
 * UI 自动化脚本 - 点击三个按钮（三步流程）
 * 基于图像识别
 *
 * 流程：
 * 1. 点击 step1.png (用户/个人资料图标)
 * 2. 等待 1 秒
 * 3. 点击 step2.png (垃圾桶图标)
 * 4. 等待 1 秒
 * 5. 点击 step3.png (删除按钮)
 * 6. 等待 1 秒
 */

import { mouse, Button, straightTo } from '@nut-tree/nut-js';
import { screen } from '@nut-tree/nut-js';
import Jimp from 'jimp';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 图片路径
const step1Image = path.join(__dirname, 'images', 'step1.png');
const step2Image = path.join(__dirname, 'images', 'step2.png');
const step3Image = path.join(__dirname, 'images', 'step3.png');

// 配置
const config = {
  // 图像识别超时时间（毫秒）
  searchTimeout: 10000,
  // 点击后等待时间（毫秒）
  waitAfterClick: 1000,
  // 重复次数
  maxRetries: 3,
  // 重试间隔（毫秒）
  retryDelay: 1000,
  // 图像识别相似度阈值 (0-1)
  confidence: 0.8,
};

// 工具函数：延迟
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 工具函数：带重试的查找图像
async function findImageWithRetry(imagePath, retries = config.maxRetries) {
  console.log(`🔍 查找图像: ${imagePath}`);

  for (let i = 0; i < retries; i++) {
    try {
      // 使用 screen.find 查找图像
      const found = await screen.find(imagePath, config.confidence);

      if (found) {
        console.log(`✅ 找到图像！位置: x=${found.x}, y=${found.y}`);
        return found;
      }
    } catch (error) {
      console.log(`⚠️  第 ${i + 1} 次查找失败: ${error.message}`);
    }

    if (i < retries - 1) {
      console.log(`⏳ 等待 ${config.retryDelay / 1000} 秒后重试...`);
      await sleep(config.retryDelay);
    }
  }

  throw new Error(`❌ 无法找到图像: ${imagePath} (已重试 ${retries} 次)`);
}

// 工具函数：点击指定位置
async function clickAt(x, y, description) {
  console.log(`🖱️  ${description}: 点击 (${x}, ${y})`);

  try {
    await mouse.move(straightTo({ x, y }));
    await mouse.click(Button.LEFT);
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
    // === 第一步：点击 step1 图标按钮 ===
    console.log('📌 第一步: 点击用户/个人资料图标');
    console.log('-' .repeat(30));

    console.log('💡 请确保目标界面已打开并可见');
    await sleep(2000); // 给用户 2 秒准备时间

    const position1 = await findImageWithRetry(step1Image);
    await clickAt(position1.x, position1.y, '点击 step1 图标');

    console.log('');

    // === 等待页面打开 ===
    console.log('⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log('');

    // === 第二步：点击 step2 红色按钮（垃圾桶） ===
    console.log('📌 第二步: 点击垃圾桶图标（红色框）');
    console.log('-' .repeat(30));

    const position2 = await findImageWithRetry(step2Image);
    await clickAt(position2.x, position2.y, '点击 step2 按钮');

    // 等待页面打开
    console.log('⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log('');

    // === 第三步：点击 step3 红色按钮（删除） ===
    console.log('📌 第三步: 点击删除按钮（红色框）');
    console.log('-' .repeat(30));

    const position3 = await findImageWithRetry(step3Image);
    await clickAt(position3.x, position3.y, '点击 step3 按钮');

    // 等待操作完成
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
    console.log('3. 需要手动调整图像截取范围');
    console.log('4. 屏幕分辨率或缩放比例变化');
    console.log('');
    console.log('🔧 建议的解决方法:');
    console.log('1. 重新截取目标图像（确保包含更多上下文）');
    console.log('2. 检查权限: 系统设置 > 隐私与安全性 > 辅助功能');
    console.log('3. 调整 config.confidence 的值（默认 0.8）');

    process.exit(1);
  }
}

// 运行
main();
