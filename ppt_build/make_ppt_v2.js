// Apple Keynote 风健康健身 RAG 系统汇报 PPT - v2
// 设计语言：纯白背景 + Apple Blue 强调 + 大留白 + 极简卡片
"use strict";

const pptxgen = require("pptxgenjs");
const { warnIfSlideHasOverlaps, warnIfSlideElementsOutOfBounds } = require("./pptxgenjs_helpers");

// ============== Apple 配色 ==============
const C = {
  white: "FFFFFF",
  bg: "FBFBFD",          // Apple 极浅灰背景
  dark: "1D1D1F",        // Apple 主文字（近黑）
  midDark: "424245",     // 副标题灰
  mid: "86868B",         // Apple 次文字灰
  light: "D2D2D7",       // 边线灰
  card: "F5F5F7",        // Apple 卡片背景
  blue: "0071E3",        // Apple 强调蓝
  blueLight: "2997FF",   // Apple 浅蓝
  green: "30D158",       // Apple 系统绿（成功）
  orange: "FF9500",      // Apple 系统橙（强调）
  purple: "AF52DE",      // Apple 系统紫（学术）
};

// ============== 初始化 ==============
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";  // 13.33" × 7.5" (16:9 大尺寸，更现代)
pres.title = "基于RAG+LoRA微调的健康管理AI助手";
pres.author = "深度学习课程组";

// 主题字体（中文优先级 fallback）
const FONT_TITLE = "PingFang SC";
const FONT_BODY = "Microsoft YaHei UI";
const FONT_CODE = "SF Mono";

// 画布尺寸常量
const SLIDE_W = 13.33;
const SLIDE_H = 7.5;

// ============== Apple 风通用组件 ==============

/** 极简标题（左上角）*/
function appleHeader(slide, eyebrow, title) {
  if (eyebrow) {
    slide.addText(eyebrow, {
      x: 0.7, y: 0.55, w: 12, h: 0.35,
      fontSize: 13, color: C.blue, fontFace: FONT_BODY, bold: true,
      charSpacing: 3, margin: 0,
    });
  }
  slide.addText(title, {
    x: 0.7, y: 0.92, w: 12, h: 0.9,
    fontSize: 36, bold: true, color: C.dark, fontFace: FONT_TITLE,
    margin: 0,
  });
}

/** 极简卡片（无阴影或极轻阴影）*/
function appleCard(slide, x, y, w, h, fillColor) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    fill: { color: fillColor || C.card },
    line: { type: "none" },
    rectRadius: 0.16,
  });
}

/** 大号数字 + 标签（用于关键数据展示）*/
function appleStat(slide, x, y, w, value, label, accentColor) {
  const color = accentColor || C.blue;
  slide.addText(value, {
    x, y, w, h: 1.0,
    fontSize: 56, bold: true, color, fontFace: FONT_TITLE,
    align: "center", margin: 0,
  });
  slide.addText(label, {
    x, y: y + 1.05, w, h: 0.35,
    fontSize: 13, color: C.mid, fontFace: FONT_BODY,
    align: "center", margin: 0,
  });
}

/** 页脚（页码 + 项目名）*/
function appleFooter(slide, pageNum, total) {
  slide.addText(`${pageNum} / ${total}`, {
    x: SLIDE_W - 1.2, y: SLIDE_H - 0.5, w: 0.7, h: 0.3,
    fontSize: 10, color: C.mid, fontFace: FONT_BODY, align: "right", margin: 0,
  });
  slide.addText("Health Fitness RAG · LoRA Fine-tuning", {
    x: 0.7, y: SLIDE_H - 0.5, w: 8, h: 0.3,
    fontSize: 10, color: C.mid, fontFace: FONT_BODY, margin: 0,
  });
}

/** 强调标签（小圆角徽章）*/
function appleBadge(slide, text, x, y, w, bgColor, txtColor) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h: 0.32,
    fill: { color: bgColor || C.blue },
    line: { type: "none" },
    rectRadius: 0.12,
  });
  slide.addText(text, {
    x, y, w, h: 0.32,
    fontSize: 10, bold: true, color: txtColor || C.white, fontFace: FONT_BODY,
    align: "center", valign: "middle", margin: 0,
  });
}

/** 验证函数 */
function validate(slide) {
  warnIfSlideHasOverlaps(slide, pres);
  warnIfSlideElementsOutOfBounds(slide, pres);
}

const TOTAL_PAGES = 16;

// ============================================================
// Slide 1 — 封面
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  // 左上角微小蓝点（极简品牌标识）
  s.addShape(pres.shapes.OVAL, {
    x: 0.7, y: 0.7, w: 0.18, h: 0.18,
    fill: { color: C.blue }, line: { type: "none" },
  });
  s.addText("Deep Learning · Final Project", {
    x: 0.96, y: 0.66, w: 8, h: 0.25,
    fontSize: 11, color: C.mid, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });

  // 主标题（左对齐，极简）
  s.addText("健康管理 AI 助手", {
    x: 0.7, y: 2.5, w: 12, h: 1.0,
    fontSize: 64, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
  });
  s.addText("RAG 检索增强 × LoRA 领域微调", {
    x: 0.7, y: 3.55, w: 12, h: 0.6,
    fontSize: 26, color: C.midDark, fontFace: FONT_TITLE, margin: 0,
  });

  // 横线分隔
  s.addShape(pres.shapes.LINE, {
    x: 0.7, y: 4.6, w: 1.5, h: 0,
    line: { color: C.blue, width: 2 },
  });

  // 元信息
  s.addText([
    { text: "组员  ", options: { color: C.mid, bold: false } },
    { text: "成员A · 成员B · 成员C", options: { color: C.dark } },
  ], { x: 0.7, y: 4.95, w: 10, h: 0.35, fontSize: 14, fontFace: FONT_BODY, margin: 0 });

  s.addText([
    { text: "指导教师  ", options: { color: C.mid } },
    { text: "XXX 教授", options: { color: C.dark } },
  ], { x: 0.7, y: 5.4, w: 10, h: 0.35, fontSize: 14, fontFace: FONT_BODY, margin: 0 });

  s.addText([
    { text: "日期  ", options: { color: C.mid } },
    { text: "2026.05.25", options: { color: C.dark } },
  ], { x: 0.7, y: 5.85, w: 10, h: 0.35, fontSize: 14, fontFace: FONT_BODY, margin: 0 });

  validate(s);
}

// ============================================================
// Slide 2 — 目录
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "CONTENTS", "目录");

  const items = [
    ["01", "项目背景", "为什么做这个？"],
    ["02", "技术方案", "RAG vs 微调 vs 二者结合"],
    ["03", "系统架构", "三层模块化设计"],
    ["04", "知识库与检索", "结构化 + BM25 + 重排"],
    ["05", "LoRA 微调", "为什么 + 怎么做 + 效果"],
    ["06", "效果对比", "Base vs v1 vs v2 实测"],
    ["07", "成果与展望", "落地价值与下一步"],
  ];

  const startY = 2.2;
  const rowH = 0.65;
  items.forEach(([num, name, desc], i) => {
    const y = startY + i * rowH;
    s.addText(num, {
      x: 0.7, y, w: 0.8, h: rowH,
      fontSize: 18, bold: true, color: C.blue, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(name, {
      x: 1.6, y, w: 4, h: rowH,
      fontSize: 18, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(desc, {
      x: 5.7, y, w: 7, h: rowH,
      fontSize: 13, color: C.mid, fontFace: FONT_BODY, margin: 0,
    });
  });

  appleFooter(s, 2, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 3 — 项目背景
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "01  BACKGROUND", "项目背景");

  // 三个大数字卡片
  appleCard(s, 0.7, 2.5, 4.0, 2.0);
  appleStat(s, 0.7, 2.85, 4.0, "3 亿+", "中国健身人口规模", C.blue);

  appleCard(s, 4.85, 2.5, 4.0, 2.0);
  appleStat(s, 4.85, 2.85, 4.0, "300%", "线上健身内容年增", C.orange);

  appleCard(s, 9.0, 2.5, 3.6, 2.0);
  appleStat(s, 9.0, 2.85, 3.6, "稀缺", "专业教练资源", C.purple);

  // 下方核心痛点
  s.addText("核心痛点", {
    x: 0.7, y: 4.95, w: 12, h: 0.4,
    fontSize: 14, bold: true, color: C.blue, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText("通用大模型缺乏专业领域深度 · 训练成本高 · 难以保证回答可溯源", {
    x: 0.7, y: 5.35, w: 12, h: 0.6,
    fontSize: 22, color: C.dark, fontFace: FONT_TITLE, margin: 0,
  });

  s.addText("我们的解：以 RAG 为基础架构，叠加 LoRA 微调形成领域专家模型", {
    x: 0.7, y: 6.15, w: 12, h: 0.45,
    fontSize: 16, color: C.midDark, fontFace: FONT_BODY, italic: true, margin: 0,
  });

  appleFooter(s, 3, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 4 — 技术方案对比（RAG vs 微调 vs 二者结合）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "02  APPROACH", "技术方案选型");

  const colW = 4.0;
  const colH = 4.3;
  const gap = 0.15;
  const startX = 0.7;
  const startY = 2.3;

  const options = [
    {
      title: "纯 RAG",
      badge: "基础", badgeColor: C.mid,
      pros: ["实施快", "知识可溯源", "动态更新"],
      cons: ["回答风格通用", "依赖检索质量"],
    },
    {
      title: "纯微调",
      badge: "高成本", badgeColor: C.orange,
      pros: ["深度内化领域知识", "回答风格统一"],
      cons: ["训练数据需求大", "新知识需重训", "易遗忘旧能力"],
    },
    {
      title: "RAG + LoRA",
      badge: "本项目方案", badgeColor: C.blue,
      pros: ["保留可溯源优势", "回答结构化更专业", "训练 7 分钟即生效"],
      cons: ["需要少量 GPU"],
    },
  ];

  options.forEach((opt, i) => {
    const x = startX + i * (colW + gap);
    const isPrimary = i === 2;

    appleCard(s, x, startY, colW, colH, isPrimary ? C.dark : C.card);

    // 标题
    s.addText(opt.title, {
      x: x + 0.3, y: startY + 0.3, w: colW - 0.6, h: 0.5,
      fontSize: 22, bold: true, color: isPrimary ? C.white : C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    appleBadge(s, opt.badge, x + 0.3, startY + 0.92, 1.5, opt.badgeColor, C.white);

    // 优势
    s.addText("优势", {
      x: x + 0.3, y: startY + 1.5, w: colW - 0.6, h: 0.3,
      fontSize: 11, bold: true, color: isPrimary ? C.blueLight : C.blue,
      fontFace: FONT_BODY, charSpacing: 2, margin: 0,
    });
    s.addText(opt.pros.map(p => ({ text: p, options: { breakLine: true } })), {
      x: x + 0.3, y: startY + 1.8, w: colW - 0.6, h: 1.3,
      fontSize: 13, color: isPrimary ? C.white : C.dark, fontFace: FONT_BODY,
      bullet: { type: "bullet" }, paraSpaceAfter: 4, margin: 0,
    });

    // 劣势
    s.addText("劣势", {
      x: x + 0.3, y: startY + 3.15, w: colW - 0.6, h: 0.3,
      fontSize: 11, bold: true, color: isPrimary ? C.mid : C.mid,
      fontFace: FONT_BODY, charSpacing: 2, margin: 0,
    });
    s.addText(opt.cons.map(p => ({ text: p, options: { breakLine: true } })), {
      x: x + 0.3, y: startY + 3.45, w: colW - 0.6, h: 0.75,
      fontSize: 12, color: isPrimary ? C.light : C.midDark, fontFace: FONT_BODY,
      bullet: { type: "bullet" }, paraSpaceAfter: 2, margin: 0,
    });
  });

  appleFooter(s, 4, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 5 — 系统架构
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "03  ARCHITECTURE", "系统架构");

  // 三层水平架构
  const layers = [
    { name: "UI Layer", desc: "Streamlit · 多轮对话 · 引用展示", color: C.purple },
    { name: "RAG Core", desc: "结构化知识库 · BM25 · CrossEncoder 重排", color: C.blue },
    { name: "LLM Layer", desc: "三模切换：Kimi · 本地 GGUF · 微调 LoRA", color: C.green },
  ];

  const layerY = 2.4;
  const layerH = 1.4;
  const layerGap = 0.25;

  layers.forEach((l, i) => {
    const y = layerY + i * (layerH + layerGap);
    appleCard(s, 0.7, y, 11.9, layerH);

    // 左侧色条
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y, w: 0.12, h: layerH,
      fill: { color: l.color }, line: { type: "none" },
    });

    s.addText(l.name, {
      x: 1.0, y: y + 0.25, w: 4, h: 0.45,
      fontSize: 20, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(l.desc, {
      x: 1.0, y: y + 0.78, w: 10.8, h: 0.45,
      fontSize: 14, color: C.midDark, fontFace: FONT_BODY, margin: 0,
    });

    // 右侧编号
    s.addText(`L${3 - i}`, {
      x: 11.0, y: y + 0.25, w: 1.4, h: 1.0,
      fontSize: 36, bold: true, color: l.color, fontFace: FONT_TITLE,
      align: "right", margin: 0,
    });
  });

  appleFooter(s, 5, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 6 — 知识库构建
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "04  KNOWLEDGE BASE", "结构化知识库");

  // 数据指标
  appleCard(s, 0.7, 2.4, 3.9, 1.4);
  appleStat(s, 0.7, 2.5, 3.9, "20", "权威文档", C.blue);

  appleCard(s, 4.75, 2.4, 3.9, 1.4);
  appleStat(s, 4.75, 2.5, 3.9, "112", "结构化章节", C.green);

  appleCard(s, 8.8, 2.4, 3.85, 1.4);
  appleStat(s, 8.8, 2.5, 3.85, "8", "知识分类", C.purple);

  // 数据来源（小卡片）
  s.addText("权威来源", {
    x: 0.7, y: 4.05, w: 12, h: 0.35,
    fontSize: 13, bold: true, color: C.blue, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });

  const sources = [
    "WHO 身体活动指南",
    "ACSM 运动测试与处方",
    "AHA 心血管健康",
    "中国营养学会膳食指南",
    "美国运动医学学会",
  ];
  sources.forEach((src, i) => {
    const cardX = 0.7 + (i % 5) * 2.4;
    const cardY = 4.5 + Math.floor(i / 5) * 0.7;
    appleCard(s, cardX, cardY, 2.3, 0.55, C.card);
    s.addText(src, {
      x: cardX + 0.15, y: cardY, w: 2.0, h: 0.55,
      fontSize: 11, color: C.dark, fontFace: FONT_BODY,
      valign: "middle", margin: 0,
    });
  });

  // 升级说明
  s.addShape(pres.shapes.LINE, {
    x: 0.7, y: 5.7, w: 11.9, h: 0,
    line: { color: C.light, width: 1 },
  });
  s.addText("结构化改造", {
    x: 0.7, y: 5.85, w: 12, h: 0.35,
    fontSize: 13, bold: true, color: C.blue, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText("整篇文档 → 章节(sections) + 标签(tags) + 关键点(key_points)，检索粒度从「篇」降到「章」", {
    x: 0.7, y: 6.2, w: 12, h: 0.45,
    fontSize: 14, color: C.midDark, fontFace: FONT_BODY, margin: 0,
  });

  appleFooter(s, 6, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 7 — 混合检索（BM25 + CrossEncoder）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "04  RETRIEVAL", "混合检索流水线");

  // 三步流程图（横向）
  const steps = [
    { num: "01", name: "查询扩展", desc: "可选 · LLM 改写", color: C.purple },
    { num: "02", name: "BM25 召回", desc: "jieba 中文分词 · Top-10", color: C.blue },
    { num: "03", name: "CrossEncoder 重排", desc: "ms-marco · Top-3", color: C.green },
  ];

  const stepW = 3.8;
  const stepGap = 0.35;
  const stepY = 2.6;
  steps.forEach((st, i) => {
    const x = 0.7 + i * (stepW + stepGap);
    appleCard(s, x, stepY, stepW, 2.2);

    s.addText(st.num, {
      x: x + 0.3, y: stepY + 0.3, w: 1.5, h: 0.4,
      fontSize: 13, bold: true, color: st.color, fontFace: FONT_TITLE,
      charSpacing: 2, margin: 0,
    });
    s.addText(st.name, {
      x: x + 0.3, y: stepY + 0.8, w: stepW - 0.6, h: 0.5,
      fontSize: 22, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(st.desc, {
      x: x + 0.3, y: stepY + 1.4, w: stepW - 0.6, h: 0.6,
      fontSize: 13, color: C.mid, fontFace: FONT_BODY, margin: 0,
    });

    // 箭头（除最后一个）
    if (i < steps.length - 1) {
      const arrowX = x + stepW + 0.05;
      s.addText("→", {
        x: arrowX, y: stepY + 0.85, w: 0.3, h: 0.5,
        fontSize: 24, color: C.light, align: "center", margin: 0,
      });
    }
  });

  // 升级前后对比
  s.addText("升级路径", {
    x: 0.7, y: 5.1, w: 12, h: 0.35,
    fontSize: 13, bold: true, color: C.blue, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });

  appleCard(s, 0.7, 5.5, 5.9, 1.3);
  s.addText("Before", {
    x: 0.9, y: 5.6, w: 5.5, h: 0.3,
    fontSize: 11, color: C.mid, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText("TF-IDF + 英文停用词（中文失效）", {
    x: 0.9, y: 5.9, w: 5.5, h: 0.45,
    fontSize: 16, color: C.dark, fontFace: FONT_BODY, margin: 0,
  });

  appleCard(s, 6.75, 5.5, 5.85, 1.3, C.blue);
  s.addText("After", {
    x: 6.95, y: 5.6, w: 5.5, h: 0.3,
    fontSize: 11, color: C.blueLight, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText("BM25 + jieba + CrossEncoder 重排", {
    x: 6.95, y: 5.9, w: 5.5, h: 0.45,
    fontSize: 16, bold: true, color: C.white, fontFace: FONT_BODY, margin: 0,
  });

  appleFooter(s, 7, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 8 — LoRA 微调动机
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "05  WHY FINE-TUNE", "为什么要做 LoRA 微调？");

  // 大引言
  s.addText([
    { text: "“", options: { color: C.blue, fontSize: 80 } },
    { text: "RAG 解决了知识来源，", options: { color: C.dark } },
    { text: "微调", options: { color: C.blue, bold: true } },
    { text: "解决了知识表达。”", options: { color: C.dark } },
  ], {
    x: 0.7, y: 2.3, w: 11.9, h: 1.5,
    fontSize: 28, fontFace: FONT_TITLE, margin: 0,
  });

  // 三大动机卡片
  const motiv = [
    { title: "结构化输出", desc: "通用模型输出散文，难以渲染。微调让模型固化「多级编号+量化数据」格式", color: C.blue },
    { title: "权威引用", desc: "训练数据携带 source 字段，模型学会主动引用 WHO/ACSM/AHA 等机构", color: C.green },
    { title: "领域 jargon", desc: "MET、RM、骨小梁、AWGS、HRR 等专业术语出现频率显著提升", color: C.purple },
  ];

  const cardY = 4.4;
  const cardW = 4.0;
  const cardGap = 0.15;
  motiv.forEach((m, i) => {
    const x = 0.7 + i * (cardW + cardGap);
    appleCard(s, x, cardY, cardW, 2.5);

    // 顶部色条
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: cardY, w: cardW, h: 0.08,
      fill: { color: m.color }, line: { type: "none" },
    });

    s.addText(m.title, {
      x: x + 0.3, y: cardY + 0.4, w: cardW - 0.6, h: 0.5,
      fontSize: 20, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(m.desc, {
      x: x + 0.3, y: cardY + 1.05, w: cardW - 0.6, h: 1.4,
      fontSize: 13, color: C.midDark, fontFace: FONT_BODY,
      paraSpaceAfter: 4, margin: 0,
    });
  });

  appleFooter(s, 8, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 9 — LoRA 技术原理
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "05  HOW LORA WORKS", "LoRA 技术原理");

  // 左侧：公式
  appleCard(s, 0.7, 2.4, 6.2, 4.0);
  s.addText("低秩适应", {
    x: 1.0, y: 2.6, w: 5.8, h: 0.5,
    fontSize: 22, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
  });
  s.addText("Low-Rank Adaptation", {
    x: 1.0, y: 3.15, w: 5.8, h: 0.35,
    fontSize: 12, color: C.mid, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });

  s.addText([
    { text: "W", options: { color: C.dark, fontSize: 36 } },
    { text: "trained", options: { color: C.mid, fontSize: 16, subscript: true } },
    { text: " = W", options: { color: C.dark, fontSize: 36 } },
    { text: "frozen", options: { color: C.mid, fontSize: 16, subscript: true } },
    { text: " + ", options: { color: C.dark, fontSize: 36 } },
    { text: "B · A", options: { color: C.blue, bold: true, fontSize: 36 } },
  ], {
    x: 1.0, y: 3.7, w: 5.8, h: 0.9,
    fontFace: FONT_CODE, margin: 0,
  });

  s.addText([
    { text: "原模型权重 W 冻结，只训练新增的低秩矩阵 ", options: { color: C.midDark } },
    { text: "B (d×r) ", options: { color: C.blue, bold: true } },
    { text: "和 ", options: { color: C.midDark } },
    { text: "A (r×d)", options: { color: C.blue, bold: true } },
    { text: "。当 r=16 时，可训练参数仅占全模型的 ", options: { color: C.midDark } },
    { text: "0.5%", options: { color: C.dark, bold: true } },
    { text: "。", options: { color: C.midDark } },
  ], {
    x: 1.0, y: 4.85, w: 5.8, h: 1.3,
    fontSize: 13, fontFace: FONT_BODY, margin: 0,
  });

  // 右侧：本项目超参
  appleCard(s, 7.05, 2.4, 5.55, 4.0, C.dark);
  s.addText("本项目配置 (v2)", {
    x: 7.35, y: 2.6, w: 5.0, h: 0.5,
    fontSize: 16, bold: true, color: C.blueLight, fontFace: FONT_TITLE,
    charSpacing: 1, margin: 0,
  });

  const cfgs = [
    ["Base Model", "Qwen2.5-7B-Instruct"],
    ["Quantization", "4-bit NF4 (QLoRA)"],
    ["LoRA r / alpha", "16 / 32"],
    ["Target Modules", "q/k/v/o/gate/up/down"],
    ["Trainable %", "≈ 0.53%"],
    ["Epochs / LR", "3 / 2e-4"],
    ["GPU / VRAM", "RTX 4060 Laptop · 8GB"],
  ];
  cfgs.forEach(([k, v], i) => {
    const y = 3.25 + i * 0.42;
    s.addText(k, {
      x: 7.35, y, w: 2.2, h: 0.35,
      fontSize: 11, color: C.mid, fontFace: FONT_BODY, margin: 0,
    });
    s.addText(v, {
      x: 9.55, y, w: 3.0, h: 0.35,
      fontSize: 12, color: C.white, bold: true, fontFace: FONT_CODE, margin: 0,
    });
  });

  appleFooter(s, 9, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 10 — 训练数据构建（v1 模板 + v2 Kimi 蒸馏）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "05  DATA PIPELINE", "训练数据构建");

  // 两阶段流程
  // v1
  appleCard(s, 0.7, 2.4, 5.9, 4.2);
  appleBadge(s, "v1 · 模板法", 0.9, 2.6, 1.6, C.mid);
  s.addText("基线方案", {
    x: 0.9, y: 3.05, w: 5.5, h: 0.5,
    fontSize: 22, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
  });
  s.addText([
    { text: "112 ", options: { color: C.dark, bold: true } },
    { text: "sections × 多模板 → ", options: { color: C.midDark } },
    { text: "172 ", options: { color: C.dark, bold: true } },
    { text: "条 Alpaca 格式 Q&A", options: { color: C.midDark } },
  ], {
    x: 0.9, y: 3.7, w: 5.5, h: 0.6,
    fontSize: 14, fontFace: FONT_BODY, margin: 0,
  });
  s.addText("特点", {
    x: 0.9, y: 4.45, w: 5.5, h: 0.3,
    fontSize: 11, bold: true, color: C.mid, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText([
    { text: "成本零、可控、可复现", options: { breakLine: true } },
    { text: "问法多样性受限", options: { breakLine: true } },
    { text: "易产生模板化痕迹" },
  ], {
    x: 0.9, y: 4.75, w: 5.5, h: 1.7,
    fontSize: 13, color: C.dark, fontFace: FONT_BODY,
    bullet: { type: "bullet" }, paraSpaceAfter: 4, margin: 0,
  });

  // v2
  appleCard(s, 6.75, 2.4, 5.85, 4.2, C.dark);
  appleBadge(s, "v2 · 知识蒸馏", 6.95, 2.6, 1.9, C.blue);
  s.addText("升级方案", {
    x: 6.95, y: 3.05, w: 5.5, h: 0.5,
    fontSize: 22, bold: true, color: C.white, fontFace: FONT_TITLE, margin: 0,
  });
  s.addText([
    { text: "Kimi moonshot-v1-32k ", options: { color: C.blueLight, bold: true } },
    { text: "作为教师模型生成", options: { color: C.light } },
  ], {
    x: 6.95, y: 3.7, w: 5.5, h: 0.6,
    fontSize: 14, fontFace: FONT_BODY, margin: 0,
  });
  s.addText("特点", {
    x: 6.95, y: 4.45, w: 5.5, h: 0.3,
    fontSize: 11, bold: true, color: C.mid, fontFace: FONT_BODY, charSpacing: 2, margin: 0,
  });
  s.addText([
    { text: "三种风格：口语化/专业化/场景化", options: { breakLine: true } },
    { text: "贴近真实用户提问分布", options: { breakLine: true } },
    { text: "大模型知识 → 小模型迁移" },
  ], {
    x: 6.95, y: 4.75, w: 5.5, h: 1.7,
    fontSize: 13, color: C.light, fontFace: FONT_BODY,
    bullet: { type: "bullet" }, paraSpaceAfter: 4, margin: 0,
  });

  appleFooter(s, 10, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 11 — 训练曲线（折线图）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "05  TRAINING CURVE", "v1 训练曲线");

  // 实际 loss 数据（每 5 步一个点的均值）
  const lossData = [
    { name: "Loss", labels: ["1", "5", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55", "60", "65", "70", "72"],
      values: [1.25, 1.71, 1.55, 1.42, 1.30, 1.15, 1.02, 0.95, 0.88, 0.85, 0.79, 0.76, 0.72, 0.70, 0.68, 0.80] }
  ];

  s.addChart(pres.charts.LINE, lossData, {
    x: 0.7, y: 2.3, w: 8.5, h: 4.5,
    chartColors: ["0071E3"],
    chartArea: { fill: { color: C.bg } },
    catAxisLineColor: C.light,
    catAxisLabelColor: C.mid,
    catAxisLabelFontSize: 10,
    catAxisLabelFontFace: FONT_BODY,
    catAxisTitle: "Training Steps",
    catAxisTitleColor: C.mid,
    catAxisTitleFontSize: 10,
    showCatAxisTitle: true,
    valAxisLineColor: C.light,
    valAxisLabelColor: C.mid,
    valAxisLabelFontSize: 10,
    valAxisLabelFontFace: FONT_BODY,
    valAxisTitle: "Loss",
    valAxisTitleColor: C.mid,
    valAxisTitleFontSize: 10,
    showValAxisTitle: true,
    showLegend: false,
    lineSize: 2,
    lineDataSymbol: "circle",
    lineDataSymbolSize: 6,
    showTitle: false,
    plotArea: { fill: { color: C.white } },
  });

  // 右侧关键数字
  appleCard(s, 9.5, 2.3, 3.1, 1.4);
  appleStat(s, 9.5, 2.4, 3.1, "0.97", "Final Loss", C.green);

  appleCard(s, 9.5, 3.85, 3.1, 1.4);
  appleStat(s, 9.5, 3.95, 3.1, "7 min", "Wall Clock", C.blue);

  appleCard(s, 9.5, 5.4, 3.1, 1.4);
  appleStat(s, 9.5, 5.5, 3.1, "20 MB", "LoRA Size", C.purple);

  appleFooter(s, 11, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 12 — v1 vs v2 配置对比
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "06  v1 vs v2", "训练配置升级");

  // 表格风对比
  const rows = [
    ["参数", "v1 (基线)", "v2 (升级)"],
    ["训练数据量", "172 条", "560+ 条 (+225%)"],
    ["数据来源", "模板法", "Kimi 蒸馏 + v1"],
    ["LoRA r", "8", "16"],
    ["LoRA alpha", "16", "32"],
    ["Target Modules", "q/k/v/o (4 层)", "q/k/v/o/MLP (7 层)"],
    ["Epochs", "2", "3"],
    ["Trainable Params", "11 M", "40 M"],
    ["适配器大小", "20 MB", "≈ 80 MB"],
    ["训练时长", "7 分钟", "≈ 25 分钟"],
  ];

  const colX = [0.7, 5.0, 9.0];
  const colW = [4.3, 4.0, 4.0];
  const rowH = 0.45;
  const startY = 2.3;

  rows.forEach((row, i) => {
    const y = startY + i * rowH;
    const isHeader = i === 0;

    // 行底色（隔行）
    if (!isHeader && i % 2 === 0) {
      s.addShape(pres.shapes.RECTANGLE, {
        x: 0.7, y, w: 11.9, h: rowH,
        fill: { color: C.bg }, line: { type: "none" },
      });
    }
    if (isHeader) {
      s.addShape(pres.shapes.LINE, {
        x: 0.7, y: y + rowH, w: 11.9, h: 0,
        line: { color: C.dark, width: 1.5 },
      });
    }

    row.forEach((cell, j) => {
      s.addText(cell, {
        x: colX[j], y, w: colW[j], h: rowH,
        fontSize: isHeader ? 12 : 13,
        bold: isHeader || j === 0,
        color: isHeader ? C.mid : (j === 2 ? C.blue : C.dark),
        fontFace: FONT_BODY,
        valign: "middle",
        charSpacing: isHeader ? 2 : 0,
        margin: 0,
      });
    });
  });

  appleFooter(s, 12, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 13 — 真实问答对比（base vs v1）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "06  REAL EXAMPLE", "实测对比");

  // 问题卡
  appleCard(s, 0.7, 2.2, 11.9, 0.7);
  s.addText([
    { text: "Q.  ", options: { color: C.blue, bold: true } },
    { text: "什么是 BMI？正常范围是多少？亚洲人和欧美人标准有差异吗？", options: { color: C.dark } },
  ], {
    x: 0.9, y: 2.2, w: 11.5, h: 0.7,
    fontSize: 14, fontFace: FONT_BODY, valign: "middle", margin: 0,
  });

  // 左侧：Base
  appleBadge(s, "BASE · Qwen2.5-7B", 0.7, 3.05, 2.3, C.mid);
  appleCard(s, 0.7, 3.45, 5.9, 3.6);
  s.addText([
    { text: "BMI（Body Mass Index）是一种用于衡量人体肥胖程度的指标...", options: { breakLine: true, color: C.midDark } },
    { text: "", options: { breakLine: true } },
    { text: "正常范围：18.5 - 24.9 kg/m²", options: { breakLine: true, color: C.dark } },
    { text: "过重：25.0 - 29.9 kg/m²", options: { breakLine: true, color: C.dark } },
    { text: "肥胖：≥30 kg/m²", options: { breakLine: true, color: C.dark } },
    { text: "", options: { breakLine: true } },
    { text: "亚洲成年人正常范围 18.5 - 23.9 kg/m²，过重 24.0-27.9，肥胖 ≥28", options: { color: C.midDark } },
  ], {
    x: 0.95, y: 3.65, w: 5.4, h: 3.25,
    fontSize: 12, fontFace: FONT_BODY, paraSpaceAfter: 3, margin: 0,
  });

  // 右侧：v1 微调
  appleBadge(s, "FINE-TUNED v1", 6.75, 3.05, 1.9, C.blue);
  appleCard(s, 6.75, 3.45, 5.85, 3.6, C.dark);
  s.addText([
    { text: "1. BMI 定义与计算", options: { breakLine: true, bold: true, color: C.blueLight } },
    { text: "   BMI = 体重(kg) / 身高²(m²)", options: { breakLine: true, color: C.light } },
    { text: "", options: { breakLine: true } },
    { text: "2. 正常范围", options: { breakLine: true, bold: true, color: C.blueLight } },
    { text: "   全球: 18.5-24.9 / 亚洲: 18.5-23.9", options: { breakLine: true, color: C.light } },
    { text: "", options: { breakLine: true } },
    { text: "3. 亚洲人差异", options: { breakLine: true, bold: true, color: C.blueLight } },
    { text: "   更倾向腹部脂肪 · 风险阈值更低", options: { breakLine: true, color: C.light } },
    { text: "", options: { breakLine: true } },
    { text: "来源: WHO 2018 · NHANES · AWGS 2019", options: { color: C.mid, italic: true } },
  ], {
    x: 7.0, y: 3.65, w: 5.4, h: 3.25,
    fontSize: 11, fontFace: FONT_BODY, paraSpaceAfter: 2, margin: 0,
  });

  appleFooter(s, 13, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 14 — 微调效果评测（柱状图）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "06  EVALUATION", "效果量化评测");

  // 6 维度对比柱状图
  const evalData = [
    {
      name: "Base 模型",
      labels: ["结构化", "专业术语", "量化数据", "来源引用", "流畅度", "准确性"],
      values: [6.0, 7.0, 6.5, 5.0, 9.0, 8.5],
    },
    {
      name: "Fine-tuned v1",
      labels: ["结构化", "专业术语", "量化数据", "来源引用", "流畅度", "准确性"],
      values: [9.5, 8.5, 9.0, 8.0, 7.0, 7.5],
    },
  ];

  s.addChart(pres.charts.BAR, evalData, {
    x: 0.7, y: 2.3, w: 8.5, h: 4.6,
    barDir: "col",
    chartColors: ["86868B", "0071E3"],
    chartArea: { fill: { color: C.white } },
    plotArea: { fill: { color: C.white } },
    catAxisLineColor: C.light,
    catAxisLabelColor: C.dark,
    catAxisLabelFontSize: 11,
    catAxisLabelFontFace: FONT_BODY,
    valAxisLineColor: C.light,
    valAxisLabelColor: C.mid,
    valAxisLabelFontSize: 10,
    valAxisMaxVal: 10,
    valAxisMinVal: 0,
    showLegend: true,
    legendPos: "t",
    legendFontSize: 11,
    legendFontFace: FONT_BODY,
    showTitle: false,
    barGapWidthPct: 50,
  });

  // 右侧总结
  appleCard(s, 9.5, 2.3, 3.1, 4.6, C.bg);
  s.addText("评测结论", {
    x: 9.7, y: 2.45, w: 2.7, h: 0.4,
    fontSize: 11, bold: true, color: C.blue, charSpacing: 2, fontFace: FONT_BODY, margin: 0,
  });

  const conclusions = [
    { label: "结构化", value: "+3.5", color: C.green },
    { label: "来源引用", value: "+3.0", color: C.green },
    { label: "量化数据", value: "+2.5", color: C.green },
    { label: "专业术语", value: "+1.5", color: C.blue },
    { label: "流畅度", value: "-2.0", color: C.orange },
    { label: "准确性", value: "-1.0", color: C.orange },
  ];
  conclusions.forEach((c, i) => {
    const y = 2.95 + i * 0.55;
    s.addText(c.label, {
      x: 9.7, y, w: 1.5, h: 0.45,
      fontSize: 12, color: C.dark, fontFace: FONT_BODY, valign: "middle", margin: 0,
    });
    s.addText(c.value, {
      x: 11.2, y, w: 1.2, h: 0.45,
      fontSize: 16, bold: true, color: c.color, fontFace: FONT_TITLE,
      align: "right", valign: "middle", margin: 0,
    });
  });

  appleFooter(s, 14, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 15 — 系统演示（截图位）
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "06  LIVE DEMO", "系统演示");

  // 截图占位
  appleCard(s, 0.7, 2.3, 8.0, 4.7, C.bg);
  s.addText("Streamlit 应用截图", {
    x: 0.7, y: 4.4, w: 8.0, h: 0.5,
    fontSize: 18, color: C.mid, fontFace: FONT_BODY, align: "center", margin: 0,
  });
  s.addText("（演示时实时切换：Kimi · 本地 GGUF · 微调 LoRA）", {
    x: 0.7, y: 4.85, w: 8.0, h: 0.4,
    fontSize: 12, color: C.mid, fontFace: FONT_BODY, align: "center", italic: true, margin: 0,
  });

  // 右侧三模式说明
  const modes = [
    { name: "Kimi API", desc: "在线模式 · 通用大模型", color: C.purple },
    { name: "本地 GGUF", desc: "离线模式 · CPU 推理", color: C.orange },
    { name: "LoRA 微调", desc: "本地 GPU · 领域专家", color: C.blue },
  ];
  modes.forEach((m, i) => {
    const y = 2.3 + i * 1.65;
    appleCard(s, 8.85, y, 3.75, 1.4);
    s.addShape(pres.shapes.RECTANGLE, {
      x: 8.85, y, w: 0.1, h: 1.4,
      fill: { color: m.color }, line: { type: "none" },
    });
    s.addText(m.name, {
      x: 9.1, y: y + 0.2, w: 3.4, h: 0.45,
      fontSize: 17, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(m.desc, {
      x: 9.1, y: y + 0.75, w: 3.4, h: 0.45,
      fontSize: 11, color: C.mid, fontFace: FONT_BODY, margin: 0,
    });
  });

  appleFooter(s, 15, TOTAL_PAGES);
  validate(s);
}

// ============================================================
// Slide 16 — 总结与 Q&A
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  appleHeader(s, "07  CONCLUSION", "总结");

  // 四大成果
  const achievements = [
    { icon: "✓", title: "20 篇 / 112 章节", desc: "结构化权威知识库" },
    { icon: "✓", title: "BM25 + CrossEncoder", desc: "中文混合检索流水线" },
    { icon: "✓", title: "7 分钟训练 7B 模型", desc: "QLoRA 高效微调" },
    { icon: "✓", title: "三模切换 UI", desc: "API · 本地 · 微调灵活组合" },
  ];

  achievements.forEach((a, i) => {
    const x = 0.7 + (i % 2) * 6.0;
    const y = 2.3 + Math.floor(i / 2) * 1.55;
    appleCard(s, x, y, 5.9, 1.35);

    // 大对勾
    s.addText(a.icon, {
      x: x + 0.3, y: y + 0.25, w: 0.6, h: 0.85,
      fontSize: 32, bold: true, color: C.green, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(a.title, {
      x: x + 1.0, y: y + 0.25, w: 4.6, h: 0.5,
      fontSize: 18, bold: true, color: C.dark, fontFace: FONT_TITLE, margin: 0,
    });
    s.addText(a.desc, {
      x: x + 1.0, y: y + 0.78, w: 4.6, h: 0.4,
      fontSize: 12, color: C.mid, fontFace: FONT_BODY, margin: 0,
    });
  });

  // Q&A 大字
  s.addText("Q & A", {
    x: 0.7, y: 5.7, w: 11.9, h: 1.2,
    fontSize: 96, bold: true, color: C.blue, fontFace: FONT_TITLE,
    align: "center", margin: 0,
  });

  appleFooter(s, 16, TOTAL_PAGES);
  validate(s);
}

// ============== 保存 ==============
pres.writeFile({ fileName: "../健康管理RAG系统汇报PPT_v2.pptx" })
  .then(name => console.log(`[SUCCESS] Saved: ${name}`))
  .catch(err => { console.error("[FAIL]", err); process.exit(1); });
