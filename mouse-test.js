#!/usr/bin/env node

/**
 * 鼠标自动化测试
 * 使用 nut-js 库控制鼠标
 */

import { mouse, Button, straightTo } from '@nut-tree/nut-js';

console.log('🖱️  鼠标自动化测试');
console.log('5秒后开始...\n');

// 等待 5 秒，让你有时间准备好
await new Promise(resolve => setTimeout(resolve, 5000));

// 1. 获取当前鼠标位置
const currentPos = await mouse.getPosition();
console.log(`✅ 当前鼠标位置: x=${currentPos.x}, y=${currentPos.y}`);

// 2. 移动鼠标到屏幕中心
const centerX = Math.floor(await mouse.config.mouseScreenWidth() / 2);
const centerY = Math.floor(await mouse.config.mouseScreenHeight() / 2);

console.log(`🎯 移动到屏幕中心: x=${centerX}, y=${centerY}`);
await mouse.move(straightTo({ x: centerX, y: centerY }));

// 3. 点击
console.log('⚡ 左键点击');
await mouse.click(Button.LEFT);

await new Promise(resolve => setTimeout(resolve, 500));

// 4. 移动到右上角
console.log(`🔄 移动到右上角: x=${await mouse.config.mouseScreenWidth()}, y=0`);
await mouse.move(straightTo({ x: await mouse.config.mouseScreenWidth(), y: 0 }));

// 5. 右键点击
console.log('⚡ 右键点击');
await mouse.click(Button.RIGHT);

console.log('\n✅ 测试完成！');
