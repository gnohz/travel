# 西班牙 2027

塞维利亚、马德里、巴塞罗那三城指南。独立的 Vite / React / TypeScript 应用，输出到 `/travel/spain-2027/`。

- 内容只改 `src/data/travel.json`，网页和 PDF 一起更新。
- 换城市顺序时，同时改 `cities` 的日期、`days` 和 `moves`；测试会检查晚数、星期和闭馆日。
- 城市插画在 `src/components/Art.tsx`，全部为本站自绘；`npm run art` 生成封面和图标的 SVG。
- 景点照片在 `public/images/places/`，作者、授权和来源在 `src/data/photos.json`；换照片时两处一起改，测试会检查。
- 标题字体是 Noto Serif CJK SC Bold 的子集（SIL OFL 1.1）。标题里出现新字时运行 `scripts/subset-font.sh`。
- PDF 使用 `sedona-2026/scripts/fonts` 里的 Noto Sans SC。
- 公开网站不写姓名、出生日期、证件、签证身份和预订确认号。
