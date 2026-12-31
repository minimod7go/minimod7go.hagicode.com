---
name: minimod7go
description: 模组陈列柜：暗色柜体，封面和截图是展品
colors:
  ink: "#0e0e12"
  panel: "#1b1e2a"
  line: "#2e3346"
  text: "#eef0f6"
  muted: "#a3a9bd"
  sun: "#ffd60a"
typography:
  display:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "3rem"
    fontWeight: 900
    lineHeight: 1
  headline:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1.875rem"
    fontWeight: 900
    lineHeight: 1.2
  section:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.333
  title:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.35
  body:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "10px 24px"
  button-subscribe:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-outline:
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
    height: "44px"
  card-mod:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: minimod7go

## Overview

**Creative North Star: "模组陈列柜"**

网站是一个暗色的陈列柜，模组的封面和游戏截图是展品。封面自带巨大的黄色提问和前后对比，画面本身很响，所以界面退后：近黑的底、灰蓝的面板、细边线，黄色只用来指出标题、当前位置和下一步。

普通组件是扁平的。立体和光影现在只出现在首页陈列架；以后其他页面也可以加立体效果，前提是它用来展示模组画面。

**Key Characteristics:**

- 深色单一主题，一种强调色。
- 画面按原比例展示，细节可以放大看。
- 中英两份，版式要同时容得下两种长度。
- 动效跟随访客的操作。页面自己发起的动作只有陈列架开场滚入一次。

## Colors

颜色取自创意工坊封面：近黑、封面黄、石板灰蓝。

### Primary

- **封面黄** (sun)：首页大标题、当前导航、主按钮、悬停边线、焦点框、选中文字的底色。

### Neutral

- **柜底黑** (ink)：页面和全屏看图的底色，也是黄底按钮上的字色。
- **展板蓝灰** (panel)：卡片、游戏格子、图片衬底、未加载的封面。
- **缝线灰** (line)：分隔线和所有静止状态的边框。
- **标签白** (text)：正文和标题。
- **说明灰** (muted)：游戏名、日期、说明、次要链接。

### Named Rules

**The One Yellow Rule.** 黄色是唯一的强调色。新的状态先用它或灰阶表达，不另加颜色。

## Typography

**Display / Body Font:** 系统无衬线字体（system-ui、PingFang SC、Microsoft YaHei），不加载网络字体。层次靠字号和字重拉开。

### Hierarchy

- **Display**（900，1.875rem，640px 起 3rem）：首页大标题。
- **Headline**（900，1.875rem）：其他页面的标题。
- **Section**（700，1.5rem）：页内分区标题。
- **Title**（800，1.25rem，1.35）：陈列架当前模组名。卡片标题用 700、1rem。
- **Body**（400，1rem；导语 1.125rem）：正文。长段落限宽 42rem 到 48rem。
- **Label**（400，0.875rem）：导航、说明、计数；卡片里的游戏名用 0.75rem。计数用等宽数字。

## Layout

页面容器最宽 72rem，左右留白 16px，上下 40px。断点沿用 Tailwind 默认值：640px、768px、1024px。模组网格依次为 1、2、3 列，游戏格子为 1、2、4 列。分区之间留 40px 到 64px，组内用 4px 到 20px。

首页陈列架和视口同宽，高度为 `clamp(250px, min(54vh, 92vw), 540px)`。全屏看图占满视口，分为顶栏、画面和底栏。

## Elevation & Depth

界面不用阴影。层次由底色深浅（ink、panel）和 1px 边线表达。

深度只出现在首页陈列架：封面摆在弧形架上，有厚度、倒影和侧边打光，两侧逐渐压暗；中间那张朝鼠标倾斜并带反光。

### Named Rules

**The True Cover Rule.** 灯光只打在封面侧边。正对访客的封面保持创意工坊原色，反光只在鼠标悬停时出现，强度很低。

**The Depth Serves The Artifact Rule.** 立体效果只用来展示模组画面，按钮、文字和面板保持扁平。

## Shapes

卡片和图片用 8px 圆角加 1px 边线，订阅按钮 6px，头像 4px。陈列架和看图里的控件是胶囊形或圆形。3D 封面保持直角，厚度为封面高度的 9%。

## Components

### Buttons

主按钮是黄底黑字的实心块：陈列架和看图里是胶囊形，详情页的订阅按钮是 6px 圆角。次要按钮是 line 色描边的胶囊或 44px 圆钮，悬停时边线和文字变黄。焦点用 2px 黄色外框，偏移 3px。

### Cards

模组卡片是 panel 底、line 边、8px 圆角。封面放进 4:3 的框里完整显示，不裁切；标题下最多两行摘要。整张卡片可点，悬停时边线变黄。

### Navigation

页头一行：头像和站名在左，站内链接、HagiCode 链接和语言切换在右，窄屏换行。当前页的链接是黄色，外部和语言链接是说明灰。页尾用 HagiLight 组件，强调色和边线色接到 sun 与 line。

### Cover Shelf

首页的 3D 陈列架。支持拖动、横向滚动、方向键和两个圆钮，下方显示当前模组名、游戏、序号和进入按钮。没有 WebGL2 时退回横向滑动的平面封面条。移动用指数缓出；系统开了“减少动态效果”时直接到位、不倾斜。

### Picture Viewer

原生 `<dialog>` 全屏看图。缩略图用放大镜光标，悬停时边线变黄。可翻页、按原尺寸或更大倍数放大、触屏滑动，关闭后焦点回到原图。支持 View Transitions 时缩略图过渡到全屏。

## Do's and Don'ts

### Do:

- **Do** 让封面和截图完整显示，用衬底补空，不裁切。
- **Do** 给每段界面文字写中英两份。
- **Do** 为每个增强效果准备没有 WebGL 或 JavaScript 时也能用的版本。
- **Do** 响应 `prefers-reduced-motion`。
- **Do** 沿用组织头像和 HagiLight 页头链接、页尾。

### Don't:

- **Don't** 给普通卡片和按钮加阴影或立体效果。
- **Don't** 引入第二种强调色。
- **Don't** 自动轮播，或做访客停不下来的循环动画。
- **Don't** 为了光效改变封面正面的颜色。
