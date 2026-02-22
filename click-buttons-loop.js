#!/usr/bin/env node

/**
 * UI 自动化脚本 - 循环版本
 * 使用 cliclick 进行真实鼠标点击
 *
 * 流程（循环执行）：
 * 1. 点击 step1.png (用户/个人资料图标)
 * 2. 等待 1 秒
 * 3. 点击 step2.png (垃圾桶图标)
 * 4. 等待 2 秒（等待删除按钮出现）
 * 5. 点击 step3.png (删除按钮)
 * 6. 等待 1 秒
 * 7. 循环间隔时间（默认 0.5 秒）
 *
 * 用法：
 * node click-buttons-loop.js [循环次数] [循环间隔(秒)]
 * 示例：
 * node click-buttons-loop.js 10 0.5    # 执行10次，间隔0.5秒
 * node click-buttons-loop.js 100 0.5   # 执行100次，间隔0.5秒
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

// 配置
const config = {
  // 点击后等待时间（毫秒）
  waitAfterClick: 1000,
  // 删除按钮等待时间（毫秒）
  waitForDeleteButton: 2000,
  // 重复次数
  maxRetries: 3,
  // 重试间隔（毫秒）
  retryDelay: 1000,
  // 图像识别相似度阈值
  confidence: 0.6,
  // 默认循环次数
  defaultLoopCount: 10,
  // 默认循环间隔（秒）
  defaultLoopInterval: 0.5,
};

// 工具函数：延迟
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 工具函数：执行 shell 命令
async function execCommand(cmd) {
  const { stdout, stderr } = await execAsync(cmd);
  if (stderr) {
    console.warn(`⚠️  命令输出: ${stderr}`);
  }
  return stdout.trim();
}

// 工具函数：使用 Python 查找图像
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

// 工具函数：使用 cliclick 进行真实鼠标点击
async function clickAt(x, y, description) {
  console.log(`🖱️  ${description}: 点击 (${x}, ${y})`);

  try {
    // cliclick 的 c: 指令用于点击指定坐标
    const clickCmd = `cliclick c:${x},${y}`;
    await execCommand(clickCmd);
    console.log('✅ 点击成功');
  } catch (error) {
    console.error(`❌ 点击失败: ${error.message}`);
    throw error;
  }
}

// 执行一次完整的流程
async function runOnce(currentLoop, totalLoops) {
  console.log('');
  console.log(`🔄 循环 ${currentLoop}/${totalLoops}`);
  console.log('-' .repeat(40));

  try {
    // === 第一步：点击 step1 图标按钮 ===
    const position1 = await findImageWithRetry(step1Image);
    await clickAt(position1.x, position1.y, '点击 step1 图标');

    console.log('⏳ 等待页面打开...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    // === 第二步：点击 step2 红色按钮（垃圾桶） ===
    const position2 = await findImageWithRetry(step2Image);
    await clickAt(position2.x, position2.y, '点击 step2 按钮');

    console.log(`⏳ 等待删除按钮出现 (${config.waitForDeleteButton / 1000}秒)...`);
    await sleep(config.waitForDeleteButton);
    console.log('✅ 等待完成');

    // === 第三步：点击 step3 红色按钮（删除） ===
    const position3 = await findImageWithRetry(step3Image);
    await clickAt(position3.x, position3.y, '点击 step3 按钮');

    console.log('⏳ 等待操作完成...');
    await sleep(config.waitAfterClick);
    console.log('✅ 等待完成');

    console.log(`🎯 循环 ${currentLoop}/${totalLoops} 完成`);
    return true;

  } catch (error) {
    console.error(`❌ 循环 ${currentLoop} 失败: ${error.message}`);
    return false;
  }
}

// 主函数
async function main() {
  // 解析命令行参数
  const args = process.argv.slice(2);
  const loopCount = args[0] ? parseInt(args[0]) : config.defaultLoopCount;
  const loopIntervalSeconds = args[1] ? parseFloat(args[1]) : config.defaultLoopInterval;
  const loopIntervalMs = loopIntervalSeconds * 1000;

  console.log('🚀 开始 UI 自动化（循环模式）');
  console.log('=' .repeat(50));
  console.log(`⏰ 开始时间: ${new Date().toLocaleString('zh-CN')}`);
  console.log('');
  console.log(`📋 配置信息:`);
  console.log(`   循环次数: ${loopCount}`);
  console.log(`   循环间隔: ${loopIntervalSeconds} 秒`);
  console.log('');

  try {
    // === 准备阶段 ===
    console.log('📌 准备阶段');
    console.log('-' .repeat(30));
    console.log('💡 请确保目标界面已打开并可见');
    console.log('💡 脚本开始后将等待 3 秒，给你准备时间');
    await sleep(3000); // 给用户 3 秒准备时间
    console.log('');

    // === 循环执行 ===
    let successCount = 0;
    let failCount = 0;

    for (let i = 1; i <= loopCount; i++) {
      const success = await runOnce(i, loopCount);

      if (success) {
        successCount++;
      } else {
        failCount++;
        console.log(`⚠️  循环 ${i} 失败，继续下一个...`);
      }

      // 如果不是最后一次循环，等待间隔时间
      if (i < loopCount) {
        if (loopIntervalMs > 0) {
          console.log(`⏳ 等待 ${loopIntervalSeconds} 秒后继续...`);
          await sleep(loopIntervalMs);
          console.log('✅ 继续下一个循环');
        }
      }
    }

    // === 完成 ===
    console.log('');
    console.log('=' .repeat(50));
    console.log('✅ 自动化任务完成！');
    console.log(`⏰ 结束时间: ${new Date().toLocaleString('zh-CN')}`);
    console.log('');
    console.log(`📊 执行统计:`);
    console.log(`   总循环: ${loopCount}`);
    console.log(`   成功: ${successCount}`);
    console.log(`   失败: ${failCount}`);
    console.log(`   成功率: ${((successCount / loopCount) * 100).toFixed(1)}%`);
    console.log('');

  } catch (error) {
    console.log('');
    console.log('=' .repeat(50));
    console.error('❌ 自动化任务失败！');
    console.error(`错误: ${error.message}`);
    console.log('');
    console.log('💡 可能的原因:');
    console.log('1. 目标应用不在最前面');
    console.log('2. 图像不在屏幕上可见区域');
    console.log('3. 界面状态与截图时不一致');
    console.log('4. 需要滚动才能看到目标元素');
    console.log('');
    console.log('🔧 建议的解决方法:');
    console.log('1. 确保目标应用在最前面（点击一下窗口）');
    console.log('2. 重新截取目标图像（包含更多上下文）');
    console.log('3. 运行诊断脚本: python3 diagnosis.py');

    process.exit(1);
  }
}

// 运行
main();
