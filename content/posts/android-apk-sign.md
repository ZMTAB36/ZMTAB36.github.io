---
title: "安卓 APK 打包与签名：从 Debug 到可发布的 Release"
date: 2026-11-20T14:05:00+08:00
draft: false
tags: ["Android", "APK", "签名"]
categories: ["安卓开发"]
summary: "debug 包装到手机上能跑，不代表能发出去。签名、混淆、对齐这几步漏掉任何一个，安装或上架都会卡住。"
---

Android Studio 里点绿色三角形生成的 `app-debug.apk` 能装能用，但它带的是调试签名，不能上架、不能覆盖安装正式版，也不适合分发。从「能跑」到「能发」，中间隔着签名和对齐。

## 第一步：生成自己的 keystore

一个应用一辈子只应该有一个签名密钥，丢了就再也无法升级已发布的版本（只能换包名重发）。所以这一步只在第一次做，之后要备份到安全的地方。

```bash
keytool -genkeypair -v \
  -keystore my-release.keystore \
  -alias myapp \
  -keyalg RSA -keysize 2048 -validity 36500 \
  -storetype PKCS12
```

`-validity 36500` 是 100 年，Google Play 要求密钥有效期至少到 2033 年，直接给满最省事。

## 第二步：把签名配置写进构建脚本

不要把密码硬编码进 `build.gradle`——那是要进版本库的文件。放到 `keystore.properties` 并加进 `.gitignore`：

```properties
# keystore.properties（不提交）
storeFile=../my-release.keystore
storePassword=你的密码
keyAlias=myapp
keyPassword=你的密码
```

```groovy
// app/build.gradle
def keystorePropsFile = rootProject.file("keystore.properties")
def keystoreProps = new Properties()
if (keystorePropsFile.exists()) {
    keystoreProps.load(new FileInputStream(keystorePropsFile))
}

android {
    signingConfigs {
        release {
            storeFile file(keystoreProps['storeFile'])
            storePassword keystoreProps['storePassword']
            keyAlias keystoreProps['keyAlias']
            keyPassword keystoreProps['keyPassword']
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

注意 `minifyEnabled true` 开了混淆之后，反射用到的类、Gson 的实体、JS 桥接的接口都要在 `proguard-rules.pro` 里加 keep 规则，否则会出现「debug 正常、release 崩溃」。

## 第三步：构建并验证

```bash
./gradlew clean assembleRelease
```

产物在 `app/build/outputs/apk/release/app-release.apk`。装到真机之前先验证签名：

```bash
# 看签名信息，确认不是 debug 证书
apksigner verify --print-certs app-release.apk

# 检查是否已对齐（v2 签名要求 4 字节对齐）
zipalign -c -v 4 app-release.apk
```

如果签名验证报 `DOES NOT VERIFY`，通常是 `minifyEnabled` 之后又手动改过 APK，或者用了不同的 keystore——不要试图修，重新构建。

## 几个反复踩到的坑

**覆盖安装失败**：手机上装过 debug 版，再装 release 版会提示「应用未安装」，因为签名不同。先卸载旧的。

**targetSdk 升级后行为变化**：Android 13 开始通知需要运行时权限，Android 14 对前台服务和 `SCHEDULE_EXACT_ALARM` 有额外限制。升级 targetSdk 不是改个数字，要过一遍对应版本的行为变更清单。

**AAB 还是 APK**：Google Play 现在要求上传 `.aab`，由商店生成针对设备优化的 APK。国内应用市场大多仍收 APK。两边都要发的话，`bundleRelease` 和 `assembleRelease` 各跑一次即可。

**版本号忘了改**：`versionCode` 必须单调递增，重复会被商店直接拒绝。建议在 CI 里用 git 提交数自增，避免手改漏改。
