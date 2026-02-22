#!/usr/bin/env node

/**
 * 屏幕识别测试
 * 使用 Jimp 识别屏幕上的图像
 */

import Jimp from 'jimp';

console.log('🔍 屏幕识别测试');
console.log('5秒后开始...\n');

// 等待 5 秒
await new Promise(resolve => setTimeout(resolve, 5000));

// 1. 截屏 (使用 macOS 原生命令)
const screenshotPath = '/tmp/screen-capture.png';

try {
  const { spawn } = await import('child_process');
  await new Promise((resolve, reject) => {
    const proc = spawn('screencapture', ['-x', screenshotPath]);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`screencapture exited with code ${code}`));
    });
  });

  console.log(`✅ 截图已保存: ${screenshotPath}`);

  // 2. 读取并分析截图
  const image = await Jimp.read(screenshotPath);
  console.log(`📐 图片尺寸: ${image.bitmap.width} x ${image.bitmap.height}`);

  // 3. 检测屏幕颜色分布（示例）
  const pixelCount = image.bitmap.width * image.bitmap.height;
  const data = image.bitmap.data;

  let brightPixels = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const brightness = (r + g + b) / 3;
    if (brightness > 128) brightPixels++;
  }

  const brightnessRatio = (brightPixels / pixelCount * 100).toFixed(2);
  console.log(`💡 屏幕亮度占比: ${brightnessRatio}%`);

} catch (error) {
  console.error('❌ 错误:', error.message);
}

console.log('\n✅ 测试完成！');
console.log('💡 提示: 截图已保存到 /tmp/screen-capture.png');
