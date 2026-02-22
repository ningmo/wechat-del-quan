#!/usr/bin/env node

/**
 * 键盘自动化测试
 * 使用 nut-js 库控制键盘
 */

import { keyboard, Key } from '@nut-tree/nut-js';

console.log('⌨️  键盘自动化测试');
console.log('5秒后开始...\n');

// 等待 5 秒，让你有时间打开文本编辑器
await new Promise(resolve => setTimeout(resolve, 5000));

// 1. 输入文本
const text = 'Hello from OpenClaw UI Automation!';
console.log(`📝 输入文本: "${text}"`);
await keyboard.type(text);

// 2. 按回车
console.log('⏎ 按回车');
await keyboard.pressKey(Key.Enter);
await keyboard.releaseKey(Key.Enter);

// 3. 使用组合键 (Cmd+A 全选)
console.log('⌘ 全选 (Cmd+A)');
await keyboard.pressKey(Key.LeftControl, Key.A);  // Cmd 在 nut-js 中映射为 LeftControl
await keyboard.releaseKey(Key.LeftControl, Key.A);

await new Promise(resolve => setTimeout(resolve, 500));

// 4. 删除
console.log('⌫ 删除');
await keyboard.pressKey(Key.Backspace);
await keyboard.releaseKey(Key.Backspace);

console.log('\n✅ 测试完成！');
