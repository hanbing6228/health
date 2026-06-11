# 溯 SÙ · iOS 构建与发布

将个人健康叙事应用打包为可上架 App Store 的 iOS 应用（Capacitor）。

## 前置要求

- macOS + **Xcode 15+**
- **Apple Developer** 账号
- Node.js 20+

## 1. 安装依赖

```bash
cd health-ios
npm install
```

## 2. 部署 API（Vercel，叙事可选）

```bash
npm run deploy:api
```

在 Vercel 控制台设置 `ANTHROPIC_API_KEY` 后，日报叙事可走 `/api/health/narrative`。

验证：

```bash
curl https://YOUR_URL.vercel.app/api/health/health
```

## 3. 配置 API 地址（本地 / iOS 包）

```bash
cp config.example.js config.local.js
# 编辑：window.SU_HEALTH_API = 'https://YOUR_URL.vercel.app';
```

## 4. 生成 iOS 工程并打开 Xcode

```bash
npx cap add ios    # 仅首次
npm run ios
```

在 Xcode 中设置 **Team** 与 **Bundle Identifier**（默认 `com.su.health`），然后 Run / Archive。

## 5. 更新 Web 后

```bash
npm run cap:sync
```

## 架构

```
health-ios/web/     ← Web 源码（PWA + iOS 共用）
health-ios/www/     ← Capacitor 打包目录（自动生成）
health-ios/ios/     ← Xcode 工程
health-ios/api/     ← Vercel Serverless（健康检查 + Claude 叙事）
```

当前为演示数据；后续可接 Apple Health / Dexcom 本地统计管道。
