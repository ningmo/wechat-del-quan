#!/usr/bin/env node

/**
 * 测试脚本：点击前两步后，等待2秒，然后诊断
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const step1Image = path.join(__dirname, 'images', 'step1.png');
const step2Image = path.join(__dirname, 'images', 'step2.png');
const findImageScript = path.join(__dirname, 'find_image.py');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function execCommand(cmd) {
  const { stdout, stderr } = await execAsync(cmd);
  if (stderr) console.warn(`⚠️  ${stderr}`);
  return stdout.trim();
}

async function findImagePosition(imagePath, threshold = 0.6) {
  const cmd = `python3 "${findImageScript}" "${imagePath}" ${threshold}`;
  const { stdout, stderr } = await execAsync(cmd);

  if (stderr && stderr.includes('NOT_FOUND')) {
    const similarity = stderr.split(':')[1] || '0';
    throw new Error(`相似度: ${similarity}`);
  }

  const [x, y] = stdout.split(',').map(Number);
  return { x, y };
}

async function clickAt(x, y) {
  const applescript = `tell application "System Events" to click at {${x}, ${y}}`;
  await execCommand(`osascript -e '${applescript}'`);
}

async function main() {
  console.log('🧪 测试：点击前两步 → 等待2秒 → 诊断');
  console.log('=' .repeat(50));

  try {
    // 第一步
    console.log('\n📌 第一步: 点击用户图标');
    const pos1 = await findImagePosition(step1Image);
    await clickAt(pos1.x, pos1.y);
    console.log(`✅ 点击成功: (${pos1.x}, ${pos1.y})`);

    await sleep(1000);

    // 第二步
    console.log('\n📌 第二步: 点击垃圾桶');
    const pos2 = await findImagePosition(step2Image);
    await clickAt(pos2.x, pos2.y);
    console.log(`✅ 点击成功: (${pos2.x}, ${pos2.y})`);

    console.log('\n⏳ 等待2秒...');
    await sleep(2000);
    console.log('✅ 等待完成');

    // 诊断
    console.log('\n📊 运行诊断...');
    await execCommand('python3 /Users/yangshaofeng/.openclaw/workspace/automation/mac-ui-automation/diagnosis.py');

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
  }
}

main();
