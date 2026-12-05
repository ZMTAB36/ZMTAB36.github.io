---
layout: post
title: "ESP32 固件编译与烧录说明"
date: 2026-12-06 04:52:11 +0800
tags: [esp32-s3]
---
 本文根据本机实际文件、脚本和配置整理，记录 ESP32-S3 语音 UI 固件的编译环境、工程位置、固件文件以及下载到开发板的方法。

## 1. 编译环境

### 1.1 硬件目标

本次固件对应的硬件为：

| 项目 | 配置 |
|---|---|
| 主控芯片 | ESP32-S3 N16R8 |
| 屏幕 | ILI9341V 240×320 SPI 屏 |
| 触摸 | FT6236 |
| 音频 | ES8311 / I2S |
| RGB 灯 | GPIO42 WS2812 |
| SD 卡 | SDMMC 4 线 SD 卡 |

### 1.2 使用的编译体系

本机使用乐鑫官方 **ESP-IDF** 编译固件，不是 Arduino、PlatformIO 或 Mongoose OS。

| 项目 | 本机实际位置 / 版本 |
|---|---|
| ESP-IDF 根目录 | `C:\toolchain\esp-idf` |
| ESP-IDF 版本 | `v5.3.2` |
| `idf.py` | `C:\toolchain\esp-idf\tools\idf.py` |
| Python 虚拟环境 | `C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env` |
| Python 版本 | Python 3.12.0 |
| 烧录工具 | esptool.py v4.14.0 |
| Python 解释器 | `C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe` |

源码工程为标准 ESP-IDF 结构，通常包含：

```text
CMakeLists.txt
main/CMakeLists.txt
sdkconfig
sdkconfig.defaults
partitions/
```

编译流程概览：

1. 设置 `IDF_PATH=C:\toolchain\esp-idf`；
2. 加载 ESP-IDF 环境；
3. 调用 `idf.py set-target esp32s3`；
4. 调用 `idf.py build`；
5. 生成 `bootloader.bin`、`partition-table.bin` 和应用 `.bin`；
6. 合并生成 `factory.bin`，或按分区地址分段烧录。

旁边的小智 ESP32 参考工程也使用 ESP-IDF，其顶层 `CMakeLists.txt` 包含：

```cmake
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(xiaozhi)
```

这说明编译体系是 ESP-IDF + CMake/Ninja。

---

## 2. 文件和项目位置

### 2.1 已编译好的固件目录

```text
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware
```

目录内容如下：

| 文件 | 大小 | 作用 |
|---|---:|---|
| `bootloader.bin` | 21,504 字节 | ESP32-S3 一级引导程序 |
| `partition-table.bin` | 3,072 字节 | 分区表 |
| `ESP32VoiceUI-app.bin` | 2,976,672 字节 | 应用程序分段固件 |
| `ESP32VoiceUI-factory.bin` | 3,042,208 字节 | 合并后的出厂固件，推荐直接烧录 |
| `flash-factory.bat` | 320 字节 | 一键烧录 factory 固件 |
| `erase-flash.bat` | 232 字节 | 清空整片 Flash |
| `README.txt` | 4,139 字节 | 本次固件说明和烧录备注 |

### 2.2 README 记录的源码工程路径

固件说明文件中记录的源码路径为：

```text
C:\Users\Administrator\Doubao\chats\2026-12-05\new-chat-4\ESP32VoiceUI
```

当前该目录仍存在，但本机检查时只看到：

```text
ESP32VoiceUI\components\lvgl
```

也就是说，当前目录中未看到完整的 `main/`、`CMakeLists.txt`、`sdkconfig` 等源码文件。现有内容更像依赖组件残留；完整源码可能在之前的会话目录、构建临时目录，或已被清理。

### 2.3 桌面上的小智 ESP32 参考工程

```text
C:\Users\Administrator\Desktop\xiaozhi-esp32-main_2.1.0
```

这是一个完整的小智 AI ESP32 开源工程目录，包含：

```text
CMakeLists.txt
README.md
README_zh.md
sdkconfig
sdkconfig.defaults
main/
partitions/
docs/
scripts/
```

它不是当前 `ESP32VoiceUI-firmware` 的最终源码目录，但属于同一类 ESP-IDF 参考工程。

### 2.4 参考工程编译配置

从 `xiaozhi-esp32-main_2.1.0\sdkconfig` 查到：

```text
CONFIG_IDF_TARGET="esp32s3"
CONFIG_ESPTOOLPY_FLASHMODE="dio"
CONFIG_ESPTOOLPY_FLASHFREQ="80m"
CONFIG_ESPTOOLPY_FLASHSIZE="16MB"
CONFIG_PARTITION_TABLE_CUSTOM=y
CONFIG_PARTITION_TABLE_CUSTOM_FILENAME="partitions/v2/16m.csv"
CONFIG_PARTITION_TABLE_OFFSET=0x8000
```

对应配置为：

| 配置项 | 值 |
|---|---|
| 目标芯片 | ESP32-S3 |
| Flash 大小 | 16MB |
| Flash 模式 | DIO |
| Flash 频率 | 80MHz |
| 分区表 | 自定义 `partitions/v2/16m.csv` |
| LVGL 版本 | 9.3.0 |

---

## 3. 固件下载到 ESP32 的方法

## 方法一：双击 BAT 一键烧录，推荐

### 步骤 1：连接硬件

用 USB 数据线把 ESP32-S3 开发板接到电脑。

> 注意：必须是支持数据传输的 USB 线，不能是只供电的充电线。

### 步骤 2：确认串口号

当前脚本默认使用：

```text
COM10
```

打开设备管理器，查看“端口（COM 和 LPT）”。如果 ESP32 显示的不是 COM10，需要修改：

```text
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware\flash-factory.bat
```

把：

```bat
set PORT=COM10
```

改成实际端口，例如：

```bat
set PORT=COM3
```

### 步骤 3：烧录 factory 固件

双击：

```text
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware\flash-factory.bat
```

脚本实际执行的是：

```bat
C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe ^
  -m esptool ^
  --chip esp32s3 ^
  -p COM10 ^
  -b 115200 ^
  --before default_reset ^
  --after hard_reset ^
  write_flash 0x0 ESP32VoiceUI-factory.bin
```

参数说明：

| 参数 | 说明 |
|---|---|
| `--chip esp32s3` | 指定芯片型号为 ESP32-S3 |
| `-p COM10` | 使用 COM10 串口 |
| `-b 115200` | 烧录波特率 115200，较稳定 |
| `--before default_reset` | 烧录前按默认方式复位进入下载模式 |
| `--after hard_reset` | 烧录完成后硬复位重启 |
| `write_flash 0x0` | 从 Flash 偏移地址 `0x0` 开始写入 |
| `ESP32VoiceUI-factory.bin` | 已合并 bootloader、分区表、应用的完整固件 |

### 步骤 4：等待完成

看到类似下面的结果通常表示烧录成功：

```text
Hard resetting via RTS pin...
```

烧录完成后，开发板会自动重启并运行新固件。

---

## 方法二：命令行手动烧录

打开 PowerShell 或 CMD，进入固件目录：

```powershell
cd C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware
```

执行：

```powershell
C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe `
  -m esptool `
  --chip esp32s3 `
  -p COM10 `
  -b 115200 `
  --before default_reset `
  --after hard_reset `
  write_flash 0x0 ESP32VoiceUI-factory.bin
```

如果端口不是 COM10，把 `COM10` 改成实际端口。

---

## 方法三：分段烧录 bootloader、分区表和应用

一般不需要这样做，因为已经提供了合并后的 `ESP32VoiceUI-factory.bin`。

如果要分段烧录，常见地址如下：

| 文件 | 常见烧录地址 |
|---|---:|
| `bootloader.bin` | `0x0` |
| `partition-table.bin` | `0x8000` |
| `ESP32VoiceUI-app.bin` | `0x10000` |

命令形式大致为：

```powershell
C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe `
  -m esptool `
  --chip esp32s3 `
  -p COM10 `
  -b 115200 `
  write_flash `
  0x0 bootloader.bin `
  0x8000 partition-table.bin `
  0x10000 ESP32VoiceUI-app.bin
```

> 注意：分段地址应以 ESP-IDF 构建输出的 `flash_args` 或 `flash_project_args` 为准。当前固件目录没有提供该文件，因此建议优先烧录 `factory.bin`。

---

## 4. 清空旧 Flash / NVS 配置

如果之前烧过其他固件，或者旧 WiFi、服务器地址、热点密码、闹钟配置异常，可以先整片擦除。

双击：

```text
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware\erase-flash.bat
```

它实际执行：

```bat
C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe ^
  -m esptool ^
  --chip esp32s3 ^
  -p COM10 ^
  erase_flash
```

擦除会清除：

- 旧 WiFi 配置；
- 旧热点密码；
- 旧服务器地址；
- NVS 中保存的闹钟配置；
- RGB 状态；
- 其他用户配置。

擦除完成后，再双击 `flash-factory.bat` 烧录新固件。

---

## 5. 烧录后的配置入口

根据 `README.txt`：

1. 手机 WiFi 连接 ESP32 热点：

```text
热点名：Llama-ESP32-XXXX
默认密码：llama1234
```

2. 如果没有自动弹出配置页，浏览器手动打开：

```text
http://192.168.4.1
```

3. 配置页可以设置：

- 家庭 WiFi；
- 手机模型服务地址；
- 服务端口；
- VAD 尾部静音时长；
- 音量；
- 是否自动连续对话；
- RGB 灯光；
- 闹钟时间和铃声；
- 修改 ESP32 热点密码。

后端 API 协议记录为：

```text
POST /chat
```

请求接收：

- 16kHz；
- 16bit；
- 单声道 PCM 或 WAV。

返回 JSON：

```json
{
  "asr": "识别文本",
  "reply": "回复文本",
  "audio_base64": "音频 Base64",
  "cost_ms": 123
}
```

---

## 6. 常见问题和处理

### 6.1 找不到 COM 口

检查：

- USB 数据线是否支持数据传输；
- ESP32-S3 是否供电；
- CH343、CP2102、CH340 等串口驱动是否安装；
- 换一个 USB 口或转接线试试。

### 6.2 串口被占用

关闭以下可能占用串口的程序：

- 串口调试助手；
- Arduino IDE 串口监视器；
- VSCode 串口工具；
- 其他正在连接 COM 口的程序。

然后重新运行烧录脚本。

### 6.3 烧录失败或芯片复位异常

可以尝试：

1. 降低波特率，例如把 `-b 115200` 改成 `-b 9600`；
2. 按住开发板 BOOT 键；
3. 点 RST / EN 复位一下；
4. 保持 BOOT 按住，再开始烧录；
5. 看到开始写入后松开 BOOT。

### 6.4 固件运行异常

先执行 `erase-flash.bat` 清掉旧 NVS，再重新烧录 `factory.bin`。

---

## 7. 关键路径汇总

```text
固件输出目录：
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware

ESP-IDF：
C:\toolchain\esp-idf

ESP-IDF 版本：
v5.3.2

Python 环境：
C:\toolchain\esp-tools\python_env\idf5.3_py3.12_env\Scripts\python.exe

esptool：
v4.14.0

README 记录的源码路径：
C:\Users\Administrator\Doubao\chats\2026-12-05\new-chat-4\ESP32VoiceUI

桌面上的小智参考工程：
C:\Users\Administrator\Desktop\xiaozhi-esp32-main_2.1.0

一键烧录脚本：
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware\flash-factory.bat

擦除 Flash 脚本：
C:\Users\Administrator\Desktop\ESP32VoiceUI-firmware\erase-flash.bat
```

## 8. 结论

这套固件是用本机 `C:\toolchain\esp-idf` 的 **ESP-IDF v5.3.2** 编译的，目标芯片是 **ESP32-S3**。成品固件在桌面 `ESP32VoiceUI-firmware` 目录；下载到板子最稳妥的方式是先确认 COM 口，然后运行 `flash-factory.bat`，从 `0x0` 烧录 `ESP32VoiceUI-factory.bin`。
