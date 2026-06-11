# 溯 SÙ · 个人健康叙事

血糖故事、模式发现、n-of-1 实验、四大系统体检 — Web PWA + Capacitor iOS。

## 快速开始

```bash
npm install
npm run sync          # 同步 web → www/public
npm run ios           # 打开 Xcode（需先 npx cap add ios）
```

## Vercel 部署（独立项目）

```bash
npm run deploy:api
```

或连接 Vercel 后 push 即自动构建 `public/` 静态站 + `/api/health/*`。

## 宝盒集成

在 [PersonalWeb](https://github.com/hanbing6228/DS_Profolio) 中通过 `/health/` 访问，与健身、轻推任务等同域部署。
