#!/usr/bin/env node

/**
 * UI 自动化脚本 - 调试版本
 * 在每个步骤后截屏，方便分析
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

// Python 脚本路径
const findImageScript = path.join(__dirname, 'find_image.py');

// 截图保存目录
const screenshotDir = path.join(__dirname, 'debug-screenshots');

const config = {
  waitAfterClick: 1000,
  waitForDeleteButton: 2000,
  maxRetries: 3,
  retryDelay: 1000,
  confidence: 0.6,
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function execCommand(cmd) {
  const { stdout, stderr } = await execAsync(cmd);
  if (stderr) console.warn(`⚠️  ${stderr}`);
  return stdout.trim();
}

// 保存截图
async function saveScreenshot(label) {
  const timestamp = Date.now();
  const filename = `${timestamp}-${label}.png`;
  const filepath = path.join(screenshotDir, filename);

  await execCommand(`/usr/sbin/screencapture -x ${filepath}`);
  console.log(`📸 截图已保存: ${filename}`);
  return filepath;
}

async function activateFrontmostWindow() {
  console.log('🎯 激活最前面的应用窗口');

  const applescript = `
tell application "System Events"
    set frontApp to name of first application process whose frontmost is true
    tell application frontApp to activate
end tell
`;

  try {
    await execCommand(`osascript -e '${applescript}'`);
    console.log('✅ 窗口已激活');
  } catch (error) {
    console.warn('⚠️  激活窗口失败');
  }
}

async function pressEnter() {
  console.log('⌨️  按下 Enter 键');

  const applescript = `tell application "System Events" to key code 36`;

  try {
    await execCommand(`osascript -e '${applescript}'`);
    console.log('✅ Enter 已按下');
  } catch (error) {
    console.warn('⚠️  按键失败');
  }
}

async function findImagePosition(imagePath, threshold = config.confidence) {
  console.log(`🔍 查找图像: ${path.basename(imagePath)}`);

  try {
    const cmd = `python3 "${findImageScript}" "${imagePath}" ${threshold}`;
    const { stdout, stderr } = await execAsync(cmd);

    if (stderr && stderr.includes('NOT_FOUND')) {
      const similarity = stderr.split(':')[1] || '0';
      throw new Error(`图像识别失败，相似度: ${similarity}`);
    }

    const [x, y] = stdout.split(',').map(Number);
    console.log(`✅ 找到图像！位置: x=${x}, y=${y}`);
    return { x, y };

  } catch (error) {
    throw new Error(`图像识别失败: ${error.message}`);
  }
}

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

async function main() {
  console.log('🚀 开始 UI 自动化（调试模式）');
  console.log('=' .repeat(50));
  console.log(`⏰ 开始时间: ${new Date().toLocaleString('zh-CN')}`);
  console.log('');

  try {
    // 创建截图目录
    await execCommand(`mkdir -p "${screenshotDir}"`);
    console.log(`📁 截图将保存到: ${screenshotDir}`);

    // === 初始状态 ===
    console.log('\n📸 初始截图');
    await saveScreenshot('00-initial');

    // === 激活窗口 ===
    console.log('\n📌 准备阶段');
    console.log('-' .repeat(30));
    await activateFrontmostWindow();
    await saveScreenshot('01-after-activate');

    console.log('\n💡 请确保目标界面已打开并可见');
    console.log('💡 脚本开始后将等待 3 秒，给你准备时间');
    await sleep(3000);
    await saveScreenshot('02-before-step1');

    // === 第一步 ===
    console.log('\n📌 第一步: 点击用户/个人资料图标');
    console.log('-' .repeat(30));

    await pressEnter();
    await sleep(500);
    await saveScreenshot('03-after-enter');

    const position1 = await findImageWithRetry(step1Image);
    await clickAt(position1.x, position1.y, '点击 step1 图标');

    console.log('\n⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');
    await saveScreenshot('04-after-step1');

    // === 第二步 ===
    console.log('\n📌 第二步: 点击垃圾桶图标（红色框）');
    console.log('-' .repeat(30));

    const position2 = await findImageWithRetry(step2Image);
    await clickAt(position2.x, position2.y, '点击 step2 按钮');

    console.log(`\n⏳ 等待删除按钮出现 (${config.waitForDeleteButton / 1000}秒)...`);
    await sleep(config.waitForDeleteButton);
    console.log('✅ 等待完成');
    await saveScreenshot('05-after-step2');

    // === 第三步 ===
    console.log('\n📌 第三步: 点击删除按钮（红色框）');
    console.log('-' .repeat(30));

    const position3 = await findImageWithRetry(step3Image);
    await clickAt(position3.x, position3.y, '点击 step3 按钮');

    console.log('\n⏳ 等待操作完成...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');
    await saveScreenshot('06-after-step3');

    console.log('');

    // === 完成 ===
    console.log('=' .repeat(50));
    console.log('✅ 自动化任务完成！');
    console.log(`⏰ 结束时间: ${new Date().toLocaleString('zh-CN')}`);
    console.log(`\n📁 所有截图保存在: ${screenshotDir}`);
    console.log('\n💡 你可以查看截图来分析每一步的状态变化');

  } catch (error) {
    console.log('');
    console.log('=' .repeat(50));
    console.error('❌ 自动化任务失败！');
    console.error(`错误: ${error.message}`);
    console.log(`\n📁 已保存的截图在: ${screenshotDir}`);
  }
}

main();
