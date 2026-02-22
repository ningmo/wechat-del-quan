# Mac UI 自动化工具集

基于图像识别的 macOS UI 自动化工具，使用 `cliclick` 进行真实鼠标点击。

## 功能

- 🖱️  鼠标自动点击（基于图像识别）
- 🔄 支持循环执行（批量操作）
- 🔍 智能图像识别（OpenCV）
- ⚙️  可配置参数（等待时间、相似度阈值等）

## 依赖

- [cliclick](https://github.com/BlueM/cliclick) - macOS 鼠标点击工具
- Python 3 + OpenCV - 图像识别
- Node.js - 脚本运行环境

## 安装

### 1. 安装依赖

```bash
# 安装 cliclick
brew install cliclick

# 安装 OpenCV
pip3 install opencv-python
```

### 2. 配置权限

打开 **系统设置** → **隐私与安全性** → **辅助功能**

添加 **Terminal** 到允许列表。

## 使用方法

### 单次执行

```bash
node click-buttons-cliclick.js
```

### 循环执行

```bash
# 默认：10次，间隔0.5秒
node click-buttons-loop.js

# 自定义：50次，间隔0.5秒
node click-buttons-loop.js 50 0.5

# 自定义：100次，间隔0.3秒
node click-buttons-loop.js 100 0.3
```

## 配置图像

将目标按钮的截图保存到 `images/` 目录：

```
images/
├── step1.png  # 第一个按钮
├── step2.png  # 第二个按钮
└── step3.png  # 第三个按钮
```

## 工作流程

1. 查找 step1.png → 点击 → 等待 1 秒
2. 查找 step2.png → 点击 → 等待 2 秒
3. 查找 step3.png → 点击 → 等待 1 秒
4. 循环（如果是循环模式）

## 脚本说明

| 脚本 | 说明 |
|------|------|
| `click-buttons-cliclick.js` | 单次执行三步点击 |
| `click-buttons-loop.js` | 循环执行，支持自定义次数和间隔 |
| `find_image.py` | 图像识别工具（Python） |
| `diagnosis.py` | 诊断工具，测试所有图像识别 |

## 调试

### 运行诊断

```bash
python3 diagnosis.py
```

会输出每个图像的识别情况和当前屏幕截图路径。

### 查看日志

脚本会在控制台输出详细的执行日志，包括：
- 图像查找结果
- 点击坐标
- 等待时间
- 成功/失败状态

## 注意事项

- ⚠️  运行前确保目标应用在前台
- ⚠️  不要在运行期间移动鼠标或切换窗口
- ⚠️  图像识别依赖截图准确性，如有问题请重新截图
- ⚠️  可以随时按 `Ctrl+C` 停止执行

## License

MIT License

## 作者

Created with OpenClaw - AI-powered automation assistant.
