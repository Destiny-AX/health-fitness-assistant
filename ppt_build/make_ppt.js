const pptxgen = require("pptxgenjs");

// ===================== 配色系统 =====================
const C = {
  darkGreen: "1B5E20",      // 深绿（标题背景）
  green:     "2E7D32",      // 主绿
  lightGreen:"43A047",      // 亮绿
  blue:      "1565C0",      // 科技蓝
  lightBlue: "1976D2",      // 浅蓝
  skyBlue:   "42A5F5",      // 天蓝（强调）
  orange:    "E65100",      // 橙色（重点）
  amber:     "F57C00",      // 琥珀
  white:     "FFFFFF",
  offWhite:  "F8FAF9",
  lightGray: "ECEFF1",
  midGray:   "90A4AE",
  darkGray:  "37474F",
  textDark:  "212121",
  textMid:   "424242",
};

const makeShadow = () => ({ type: "outer", color: "000000", blur: 8, offset: 3, angle: 135, opacity: 0.12 });

let pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10" × 5.625"
pres.title = "基于RAG技术的健康管理和健身教练智能问答系统";
pres.author = "深度学习课程组";

// ===================================================
// 辅助函数
// ===================================================
function addSlideHeader(slide, title, subtitle) {
  // 顶部绿色渐变条
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 10, h: 0.75,
    fill: { color: C.darkGreen },
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 3.5, h: 0.75,
    fill: { color: C.green },
  });
  slide.addText(title, {
    x: 0.35, y: 0, w: 8.5, h: 0.75,
    fontSize: 22, bold: true, color: C.white,
    valign: "middle", margin: 0,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.35, y: 0.72, w: 9, h: 0.28,
      fontSize: 10, color: C.lightGreen, margin: 0,
    });
  }
}

function addPageNum(slide, num) {
  slide.addText(`${num} / 12`, {
    x: 9.1, y: 5.35, w: 0.85, h: 0.25,
    fontSize: 9, color: C.midGray, align: "right", margin: 0,
  });
}

function addTagChip(slide, text, x, y, w, color) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h: 0.28,
    fill: { color }, line: { color, width: 0 },
    rectRadius: 0.04,
  });
  slide.addText(text, {
    x, y, w, h: 0.28,
    fontSize: 9, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
  });
}

function card(slide, x, y, w, h, opts = {}) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w, h,
    fill: { color: opts.fill || C.white },
    line: { color: opts.border || C.lightGray, width: 1 },
    shadow: opts.shadow !== false ? makeShadow() : undefined,
  });
  if (opts.accent) {
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 0.07, h,
      fill: { color: opts.accent },
      line: { color: opts.accent, width: 0 },
    });
  }
}

// ===================================================
// 第1页：封面
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.darkGreen };

  // 右侧装饰圆（大）
  slide.addShape(pres.shapes.OVAL, {
    x: 6.8, y: -1.5, w: 5.5, h: 5.5,
    fill: { color: C.green, transparency: 60 },
    line: { color: C.green, width: 0 },
  });
  slide.addShape(pres.shapes.OVAL, {
    x: 7.5, y: 2.5, w: 3.5, h: 3.5,
    fill: { color: C.lightBlue, transparency: 75 },
    line: { color: C.lightBlue, width: 0 },
  });

  // 左侧亮色竖条
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.12, h: 5.625,
    fill: { color: C.skyBlue },
    line: { color: C.skyBlue, width: 0 },
  });

  // 副标题标签
  addTagChip(slide, "深度学习课程大作业汇报", 0.45, 0.9, 3.2, C.blue);

  // 主标题
  slide.addText("基于RAG技术的", {
    x: 0.45, y: 1.4, w: 7.5, h: 0.72,
    fontSize: 36, bold: true, color: C.white, margin: 0,
  });
  slide.addText("健康管理和健身教练", {
    x: 0.45, y: 2.08, w: 7.5, h: 0.72,
    fontSize: 36, bold: true, color: C.lightGreen, margin: 0,
  });
  slide.addText("智能问答系统", {
    x: 0.45, y: 2.76, w: 7.5, h: 0.72,
    fontSize: 36, bold: true, color: C.white, margin: 0,
  });

  // 分割线
  slide.addShape(pres.shapes.LINE, {
    x: 0.45, y: 3.65, w: 5.5, h: 0,
    line: { color: C.skyBlue, width: 1.5, dashType: "dash" },
  });

  // 项目信息
  slide.addText([
    { text: "组员：", options: { bold: true, color: C.skyBlue } },
    { text: "成员A（学号）  成员B（学号）  成员C（学号）", options: { color: C.white } },
  ], { x: 0.45, y: 3.85, w: 7.5, h: 0.3, fontSize: 12, margin: 0 });

  slide.addText([
    { text: "指导教师：", options: { bold: true, color: C.skyBlue } },
    { text: "XXX教授", options: { color: C.white } },
    { text: "          日期：", options: { bold: true, color: C.skyBlue } },
    { text: "2026年5月25日", options: { color: C.white } },
  ], { x: 0.45, y: 4.22, w: 7.5, h: 0.3, fontSize: 12, margin: 0 });

  slide.addText([
    { text: "学校/学院：", options: { bold: true, color: C.skyBlue } },
    { text: "XXX大学  计算机科学与技术学院", options: { color: C.white } },
  ], { x: 0.45, y: 4.58, w: 7.5, h: 0.3, fontSize: 12, margin: 0 });

  // 汇报地点
  slide.addText("📍 501教室  ·  汇报时长：10分钟", {
    x: 0.45, y: 5.05, w: 5, h: 0.28,
    fontSize: 9, color: C.midGray, margin: 0,
  });
}

// ===================================================
// 第2页：目录
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "目  录", "Content Overview");

  const items = [
    { num: "01", text: "项目背景与意义", color: C.green },
    { num: "02", text: "技术方案选择", color: C.blue, star: true },
    { num: "03", text: "数据集构建", color: C.blue, star: true },
    { num: "04", text: "系统架构设计", color: C.green },
    { num: "05", text: "核心功能展示", color: C.orange, star: true },
    { num: "06", text: "技术实现细节", color: C.green },
    { num: "07", text: "阶段性成果", color: C.green },
    { num: "08", text: "后续研究路线", color: C.green },
  ];

  // 双列布局
  items.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = col === 0 ? 0.4 : 5.3;
    const y = 1.0 + row * 1.0;

    card(slide, x, y, 4.55, 0.78, { fill: C.white, shadow: true });

    // 数字圆
    slide.addShape(pres.shapes.OVAL, {
      x: x + 0.1, y: y + 0.12, w: 0.55, h: 0.55,
      fill: { color: item.color },
      line: { color: item.color, width: 0 },
    });
    slide.addText(item.num, {
      x: x + 0.1, y: y + 0.12, w: 0.55, h: 0.55,
      fontSize: 14, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });

    slide.addText(item.text, {
      x: x + 0.75, y: y + 0.1, w: 3.3, h: 0.58,
      fontSize: 15, bold: false, color: C.textDark, valign: "middle", margin: 0,
    });

    if (item.star) {
      slide.addText("⭐ 重点", {
        x: x + 3.55, y: y + 0.22, w: 0.88, h: 0.3,
        fontSize: 9, color: C.orange, bold: true, align: "right", margin: 0,
      });
    }
  });

  addPageNum(slide, 2);
}

// ===================================================
// 第3页：项目背景与意义
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "项目背景与意义", "Background & Motivation");

  // 左侧社会需求
  card(slide, 0.3, 1.0, 4.4, 3.2, { fill: C.white, accent: C.green, shadow: true });
  slide.addText("🌍 社会需求", {
    x: 0.5, y: 1.05, w: 4.0, h: 0.35,
    fontSize: 14, bold: true, color: C.green, margin: 0,
  });
  const needsData = [
    ["中国健身人口", "超3亿", C.blue],
    ["线上内容需求增长", "+300%", C.orange],
    ["健身指导专业化缺口", "显著", C.green],
    ["健康管理需求", "持续增长", C.lightBlue],
  ];
  needsData.forEach(([label, val, col], i) => {
    const y = 1.5 + i * 0.58;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.5, y, w: 4.0, h: 0.5,
      fill: { color: C.lightGray }, line: { color: C.lightGray, width: 0 },
    });
    slide.addText(label, {
      x: 0.62, y, w: 2.8, h: 0.5,
      fontSize: 12, color: C.textMid, valign: "middle", margin: 0,
    });
    slide.addText(val, {
      x: 3.3, y, w: 1.1, h: 0.5,
      fontSize: 14, bold: true, color: col, align: "right", valign: "middle", margin: 0,
    });
  });

  // 右侧技术背景
  card(slide, 5.0, 1.0, 4.6, 3.2, { fill: C.white, accent: C.blue, shadow: true });
  slide.addText("💡 技术背景", {
    x: 5.2, y: 1.05, w: 4.2, h: 0.35,
    fontSize: 14, bold: true, color: C.blue, margin: 0,
  });
  const techItems = [
    "大语言模型技术快速发展",
    "RAG成为知识增强重要方案",
    "专业领域问答具有实际价值",
  ];
  techItems.forEach((text, i) => {
    slide.addText([
      { text: "▶  ", options: { color: C.blue, bold: true } },
      { text, options: { color: C.textMid } },
    ], {
      x: 5.2, y: 1.55 + i * 0.55, w: 4.2, h: 0.45,
      fontSize: 12, valign: "middle", margin: 0,
    });
  });

  // 底部目标
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 4.35, w: 9.3, h: 0.95,
    fill: { color: C.green },
    line: { color: C.green, width: 0 },
  });
  slide.addText([
    { text: "🎯 项目目标：", options: { bold: true, color: C.white } },
    { text: "构建基于RAG技术的健康管理与健身教练领域智能问答系统，提供专业、可信的健康健身建议", options: { color: C.offWhite } },
  ], {
    x: 0.5, y: 4.35, w: 9.0, h: 0.95,
    fontSize: 12, valign: "middle", margin: 0,
  });

  addPageNum(slide, 3);
}

// ===================================================
// 第4页：技术方案选择（重点）
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "技术方案选择  ⭐", "Why RAG over Fine-tuning?");

  // 对比表格
  const headers = ["对比维度", "RAG（我们的选择）", "微调"];
  const rows = [
    ["数据需求", "少量文档即可", "需要大量标注数据"],
    ["更新成本", "随时更新知识库", "需要重新训练"],
    ["准确性", "基于文档，可溯源", "可能产生幻觉"],
    ["实现难度", "较低，适合课程", "较高，需要GPU"],
    ["资源需求", "CPU即可运行", "高性能GPU"],
    ["可解释性", "回答可溯源", "黑盒模型"],
  ];

  const tableData = [
    headers.map((h, i) => ({
      text: h,
      options: {
        bold: true,
        color: C.white,
        fill: { color: i === 1 ? C.green : (i === 2 ? C.darkGray : C.blue) },
        align: "center",
      },
    })),
    ...rows.map((row) => row.map((cell, i) => ({
      text: cell,
      options: {
        color: i === 1 ? C.green : C.textMid,
        bold: i === 1,
        fill: { color: i === 1 ? "E8F5E9" : C.white },
        align: "center",
      },
    }))),
  ];

  slide.addTable(tableData, {
    x: 0.3, y: 0.9, w: 5.6, h: 4.5,
    border: { pt: 0.5, color: C.lightGray },
    colW: [1.5, 2.2, 1.9],
    rowH: Array(7).fill(0.52),
  });

  // 右侧RAG核心思想
  card(slide, 6.2, 0.9, 3.55, 2.4, { fill: "E8F5E9", accent: C.green, shadow: true });
  slide.addText("RAG = Prompt Tuning", {
    x: 6.4, y: 0.95, w: 3.2, h: 0.35,
    fontSize: 13, bold: true, color: C.green, margin: 0,
  });
  const ragPoints = [
    "动态注入知识，无需重新训练",
    "回答可溯源，提高可信度",
    "实现成本低，效果可控",
    "适合专业领域知识增强",
  ];
  ragPoints.forEach((text, i) => {
    slide.addText([
      { text: "✓  ", options: { color: C.green, bold: true } },
      { text, options: { color: C.textMid } },
    ], {
      x: 6.4, y: 1.4 + i * 0.45, w: 3.2, h: 0.4,
      fontSize: 11, valign: "middle", margin: 0,
    });
  });

  // 右侧流程图
  card(slide, 6.2, 3.5, 3.55, 1.8, { fill: C.white, accent: C.blue, shadow: true });
  slide.addText("RAG 核心流程", {
    x: 6.4, y: 3.55, w: 3.2, h: 0.28,
    fontSize: 11, bold: true, color: C.blue, margin: 0,
  });
  const flowSteps = ["用户提问", "向量检索", "文档注入", "生成回答"];
  flowSteps.forEach((step, i) => {
    const bx = 6.3 + i * 0.88;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: bx, y: 3.92, w: 0.75, h: 0.38,
      fill: { color: i % 2 === 0 ? C.blue : C.green },
      line: { color: C.white, width: 0 },
    });
    slide.addText(step, {
      x: bx, y: 3.92, w: 0.75, h: 0.38,
      fontSize: 8, color: C.white, align: "center", valign: "middle", bold: true, margin: 0,
    });
    if (i < 3) {
      slide.addText("→", {
        x: bx + 0.75, y: 3.92, w: 0.13, h: 0.38,
        fontSize: 10, color: C.midGray, align: "center", valign: "middle", margin: 0,
      });
    }
  });
  slide.addText("Kimi 2.6 (moonshot-v1-32k) API", {
    x: 6.3, y: 4.45, w: 3.4, h: 0.3,
    fontSize: 9, color: C.midGray, align: "center", italic: true, margin: 0,
  });
  slide.addText("专业回答 + 权威引用", {
    x: 6.3, y: 4.72, w: 3.4, h: 0.38,
    fontSize: 11, color: C.orange, align: "center", bold: true, margin: 0,
  });

  addPageNum(slide, 4);
}

// ===================================================
// 第5页：数据集构建（重点）
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "数据集构建  ⭐", "Authority Knowledge Base");

  // 4个统计数字
  const stats = [
    { val: "20", unit: "篇", desc: "专业文档", color: C.green },
    { val: "41,142", unit: "字", desc: "总字数", color: C.blue },
    { val: "10", unit: "个", desc: "涵盖分类", color: C.orange },
    { val: "14", unit: "个", desc: "权威来源", color: C.lightBlue },
  ];
  stats.forEach((s, i) => {
    const x = 0.3 + i * 2.38;
    card(slide, x, 0.9, 2.1, 1.1, { fill: C.white, shadow: true });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 0.9, w: 2.1, h: 0.18,
      fill: { color: s.color }, line: { color: s.color, width: 0 },
    });
    slide.addText(s.val, {
      x: x + 0.1, y: 1.12, w: 1.4, h: 0.5,
      fontSize: 28, bold: true, color: s.color, margin: 0,
    });
    slide.addText(s.unit, {
      x: x + 1.45, y: 1.38, w: 0.5, h: 0.25,
      fontSize: 11, color: s.color, margin: 0,
    });
    slide.addText(s.desc, {
      x: x + 0.1, y: 1.68, w: 1.9, h: 0.28,
      fontSize: 10, color: C.midGray, margin: 0,
    });
  });

  // 左侧分类详情
  const categories = [
    ["权威指南", "4篇", "WHO / ACSM / 中国营养学会 / 国家体育总局", C.green],
    ["运动科学", "3篇", "NSCA / AHA / AHA+ACSM", C.blue],
    ["运动医学", "3篇", "ACSM", C.orange],
    ["特殊人群", "3篇", "ACSM / CDC / WHO / UNICEF", C.lightBlue],
    ["运动营养", "2篇", "ISSN", C.amber],
    ["其他领域", "5篇", "恢复科学 / 健康评估 / 柔韧性 / 心理健康 / 健身", C.midGray],
  ];

  card(slide, 0.3, 2.15, 5.6, 3.2, { fill: C.white, shadow: true });
  slide.addText("分类详情", {
    x: 0.5, y: 2.2, w: 2.5, h: 0.28,
    fontSize: 12, bold: true, color: C.textDark, margin: 0,
  });
  categories.forEach((cat, i) => {
    const y = 2.58 + i * 0.44;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y, w: 0.06, h: 0.32,
      fill: { color: cat[3] }, line: { color: cat[3], width: 0 },
    });
    slide.addText(cat[0], {
      x: 0.55, y, w: 1.2, h: 0.32,
      fontSize: 11, bold: true, color: cat[3], valign: "middle", margin: 0,
    });
    slide.addText(cat[1], {
      x: 1.75, y, w: 0.5, h: 0.32,
      fontSize: 11, color: C.orange, bold: true, valign: "middle", margin: 0,
    });
    slide.addText(cat[2], {
      x: 2.35, y, w: 3.4, h: 0.32,
      fontSize: 9, color: C.midGray, valign: "middle", margin: 0,
    });
  });

  // 右侧权威机构
  const orgs = [
    ["WHO", "国际权威组织", "2篇", C.blue],
    ["ACSM", "国际学术组织", "6篇", C.green],
    ["中国营养学会", "国家级官方机构", "1篇", C.orange],
    ["国家体育总局", "国家级官方机构", "1篇", C.orange],
    ["ISSN / AHA", "国际权威学术/医学", "4篇", C.lightBlue],
    ["其他机构", "NSCA / AASM 等", "4篇", C.midGray],
  ];

  card(slide, 6.1, 2.15, 3.75, 3.2, { fill: C.white, shadow: true });
  slide.addText("权威来源", {
    x: 6.3, y: 2.2, w: 3.2, h: 0.28,
    fontSize: 12, bold: true, color: C.textDark, margin: 0,
  });
  orgs.forEach((org, i) => {
    const y = 2.58 + i * 0.44;
    slide.addShape(pres.shapes.OVAL, {
      x: 6.2, y: y + 0.04, w: 0.24, h: 0.24,
      fill: { color: org[3] }, line: { color: org[3], width: 0 },
    });
    slide.addText(org[0], {
      x: 6.52, y, w: 1.5, h: 0.32,
      fontSize: 10, bold: true, color: org[3], valign: "middle", margin: 0,
    });
    slide.addText(org[2], {
      x: 7.95, y, w: 0.75, h: 0.32,
      fontSize: 10, color: C.orange, bold: true, valign: "middle", align: "center", margin: 0,
    });
  });

  addPageNum(slide, 5);
}

// ===================================================
// 第6页：系统架构设计
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "系统架构设计", "System Architecture");

  // 4层架构图（左侧）
  const layers = [
    { title: "用户界面层", sub: "Streamlit Web", detail: "多轮对话  ·  引用展示  ·  系统状态", color: C.blue, icon: "🖥" },
    { title: "RAG 核心引擎层", sub: "向量检索 + Prompt构建", detail: "TF-IDF检索  ·  文档组合  ·  Prompt工程", color: C.green, icon: "⚙" },
    { title: "大语言模型层", sub: "Kimi 2.6", detail: "moonshot-v1-32k  ·  32K上下文", color: C.lightBlue, icon: "🤖" },
    { title: "权威知识库层", sub: "20篇文档 · 14个机构", detail: "41,142字  ·  10分类  ·  TF-IDF向量索引", color: C.orange, icon: "📚" },
  ];

  layers.forEach((layer, i) => {
    const y = 0.88 + i * 1.08;
    card(slide, 0.3, y, 6.2, 0.92, { fill: C.white, shadow: true });
    // 色块
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.3, y, w: 6.2, h: 0.12,
      fill: { color: layer.color }, line: { color: layer.color, width: 0 },
    });
    slide.addText(layer.icon, {
      x: 0.38, y: y + 0.18, w: 0.5, h: 0.5,
      fontSize: 20, align: "center", valign: "middle", margin: 0,
    });
    slide.addText(layer.title, {
      x: 0.95, y: y + 0.12, w: 2.5, h: 0.38,
      fontSize: 14, bold: true, color: layer.color, margin: 0,
    });
    slide.addText(layer.sub, {
      x: 0.95, y: y + 0.5, w: 2.8, h: 0.3,
      fontSize: 10, color: C.midGray, margin: 0,
    });
    slide.addText(layer.detail, {
      x: 3.7, y: y + 0.24, w: 2.7, h: 0.46,
      fontSize: 11, color: C.textMid, valign: "middle", margin: 0,
    });

    // 箭头（除最后一层）
    if (i < 3) {
      slide.addText("↓", {
        x: 2.5, y: y + 0.92, w: 1.5, h: 0.16,
        fontSize: 14, color: C.midGray, align: "center", margin: 0,
      });
    }
  });

  // 右侧关键技术点
  card(slide, 6.8, 0.88, 2.95, 4.4, { fill: C.white, accent: C.green, shadow: true });
  slide.addText("关键技术点", {
    x: 7.0, y: 0.95, w: 2.6, h: 0.3,
    fontSize: 12, bold: true, color: C.green, margin: 0,
  });
  const techPoints = [
    { t: "向量检索", d: "TF-IDF相似度匹配", c: C.blue },
    { t: "动态Prompt", d: "RAG Prompt构建", c: C.green },
    { t: "多轮对话", d: "保持上下文记忆", c: C.orange },
    { t: "引用溯源", d: "显示权威来源", c: C.lightBlue },
  ];
  techPoints.forEach((tp, i) => {
    const y = 1.42 + i * 0.82;
    slide.addShape(pres.shapes.OVAL, {
      x: 6.9, y: y + 0.04, w: 0.28, h: 0.28,
      fill: { color: tp.c }, line: { color: tp.c, width: 0 },
    });
    slide.addText(tp.t, {
      x: 7.25, y, w: 2.4, h: 0.3,
      fontSize: 12, bold: true, color: tp.c, margin: 0,
    });
    slide.addText(tp.d, {
      x: 7.25, y: y + 0.3, w: 2.4, h: 0.28,
      fontSize: 10, color: C.midGray, margin: 0,
    });
  });

  addPageNum(slide, 6);
}

// ===================================================
// 第7页：核心功能展示（重点）
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "核心功能展示  ⭐", "Core Feature Demo");

  // 左侧界面示意
  card(slide, 0.3, 0.9, 4.7, 4.45, { fill: C.white, shadow: true });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 0.9, w: 4.7, h: 0.32,
    fill: { color: C.darkGray }, line: { color: C.darkGray, width: 0 },
  });
  slide.addText("🖥  健康管理智能问答系统 — Streamlit", {
    x: 0.38, y: 0.9, w: 4.5, h: 0.32,
    fontSize: 9, color: C.offWhite, valign: "middle", margin: 0,
  });

  // 模拟对话界面
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 1.3, w: 3.5, h: 0.32,
    fill: { color: "E3F2FD" }, line: { color: C.lightBlue, width: 0.5 },
  });
  slide.addText("如何科学减脂？", {
    x: 0.5, y: 1.3, w: 3.3, h: 0.32,
    fontSize: 10, color: C.blue, valign: "middle", margin: 0,
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 1.72, w: 4.4, h: 1.5,
    fill: { color: "F1F8E9" }, line: { color: C.green, width: 0.5 },
  });
  slide.addText("根据WHO身体活动指南和ACSM运动处方标准，科学减脂建议：\n1. 保持每周150分钟中等强度有氧运动\n2. 结合抗阻训练维持肌肉量\n3. 控制热量摄入，蛋白质摄入≥1.2g/kg\n\n📎 参考来源：WHO身体活动指南 · ACSM运动处方指南", {
    x: 0.5, y: 1.75, w: 4.2, h: 1.4,
    fontSize: 9, color: C.textMid, valign: "top", margin: 0,
  });
  slide.addText("▼ 展开参考资料（3篇）", {
    x: 0.4, y: 3.3, w: 4.4, h: 0.28,
    fontSize: 9, color: C.blue, margin: 0,
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 3.62, w: 4.4, h: 1.45,
    fill: { color: C.lightGray }, line: { color: C.midGray, width: 0.3 },
  });
  slide.addText("📄 WHO身体活动指南（相似度：0.85）\n📄 ACSM运动处方指南（相似度：0.82）\n📄 中国居民膳食指南（相似度：0.78）", {
    x: 0.5, y: 3.65, w: 4.2, h: 1.35,
    fontSize: 9, color: C.textMid, margin: 0,
  });

  // 右侧功能亮点
  const features = [
    { num: "01", title: "智能问答", desc: "基于RAG，多轮对话保持上下文", color: C.blue },
    { num: "02", title: "向量检索", desc: "TF-IDF精准匹配 + 相似度评分", color: C.green },
    { num: "03", title: "引用溯源", desc: "标注权威来源 + 官方原文链接", color: C.orange },
    { num: "04", title: "多轮对话", desc: "支持连续追问 + 智能意图理解", color: C.lightBlue },
  ];

  features.forEach((feat, i) => {
    const y = 0.95 + i * 1.02;
    card(slide, 5.2, y, 4.5, 0.88, { fill: C.white, shadow: true });
    slide.addShape(pres.shapes.OVAL, {
      x: 5.3, y: y + 0.16, w: 0.56, h: 0.56,
      fill: { color: feat.color }, line: { color: feat.color, width: 0 },
    });
    slide.addText(feat.num, {
      x: 5.3, y: y + 0.16, w: 0.56, h: 0.56,
      fontSize: 13, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });
    slide.addText(feat.title, {
      x: 5.95, y: y + 0.1, w: 3.5, h: 0.32,
      fontSize: 13, bold: true, color: feat.color, margin: 0,
    });
    slide.addText(feat.desc, {
      x: 5.95, y: y + 0.44, w: 3.5, h: 0.32,
      fontSize: 11, color: C.midGray, margin: 0,
    });
  });

  addPageNum(slide, 7);
}

// ===================================================
// 第8页：技术实现细节
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "关键技术实现", "Technical Implementation");

  // RAG流程（左侧+中间）
  card(slide, 0.3, 0.9, 5.8, 4.4, { fill: C.white, shadow: true });
  slide.addText("RAG 检索流程详解", {
    x: 0.5, y: 0.95, w: 5.4, h: 0.3,
    fontSize: 13, bold: true, color: C.green, margin: 0,
  });

  const flowItems = [
    { step: "用户提问", detail: '"如何科学减脂？"', color: C.blue },
    { step: "向量检索", detail: "计算与20篇文档的TF-IDF相似度", color: C.green },
    { step: "Top-3文档", detail: "WHO(0.85)  ACSM(0.82)  营养学会(0.78)", color: C.orange },
    { step: "构建Prompt", detail: "[角色设定] + [知识库内容] + [用户问题]", color: C.lightBlue },
    { step: "Kimi生成回答", detail: "专业回答 + 权威引用标注", color: C.green },
  ];

  flowItems.forEach((item, i) => {
    const y = 1.38 + i * 0.7;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.45, y, w: 1.5, h: 0.46,
      fill: { color: item.color }, line: { color: item.color, width: 0 },
    });
    slide.addText(item.step, {
      x: 0.45, y, w: 1.5, h: 0.46,
      fontSize: 10, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });
    if (i < flowItems.length - 1) {
      slide.addText("↓", {
        x: 0.8, y: y + 0.46, w: 0.8, h: 0.24,
        fontSize: 12, color: C.midGray, align: "center", margin: 0,
      });
    }
    slide.addText(item.detail, {
      x: 2.1, y: y + 0.08, w: 3.85, h: 0.3,
      fontSize: 10, color: C.textMid, valign: "middle", margin: 0,
    });
  });

  // 右侧
  card(slide, 6.3, 0.9, 3.4, 2.0, { fill: C.white, accent: C.blue, shadow: true });
  slide.addText("Prompt 工程设计", {
    x: 6.5, y: 0.95, w: 3.0, h: 0.3,
    fontSize: 12, bold: true, color: C.blue, margin: 0,
  });
  const promptParts = [
    { name: "系统角色", desc: "专业健身教练设定", color: C.blue },
    { name: "知识注入", desc: "Top-3相关文档内容", color: C.green },
    { name: "回答要求", desc: "专业·详细·标注来源", color: C.orange },
  ];
  promptParts.forEach((p, i) => {
    slide.addText([
      { text: `[${p.name}]`, options: { bold: true, color: p.color } },
      { text: `  ${p.desc}`, options: { color: C.textMid } },
    ], {
      x: 6.5, y: 1.38 + i * 0.45, w: 3.0, h: 0.38,
      fontSize: 11, valign: "middle", margin: 0,
    });
  });

  card(slide, 6.3, 3.05, 3.4, 2.25, { fill: C.white, accent: C.orange, shadow: true });
  slide.addText("多轮对话实现", {
    x: 6.5, y: 3.1, w: 3.0, h: 0.3,
    fontSize: 12, bold: true, color: C.orange, margin: 0,
  });
  const multiItems = ["保存完整对话历史", "构建包含历史的上下文Prompt", "保持话题连贯性与记忆"];
  multiItems.forEach((text, i) => {
    slide.addText([
      { text: "▶  ", options: { color: C.orange, bold: true } },
      { text, options: { color: C.textMid } },
    ], {
      x: 6.5, y: 3.5 + i * 0.52, w: 3.0, h: 0.45,
      fontSize: 11, valign: "middle", margin: 0,
    });
  });

  addPageNum(slide, 8);
}

// ===================================================
// 第9页：阶段性成果
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "阶段性成果", "Achievements So Far");

  // 左侧成果清单
  const achievements = [
    "20篇权威文档知识库（41,142字）",
    "14个权威来源，覆盖10个分类",
    "基于TF-IDF的向量检索系统",
    "RAG Prompt构建模块",
    "Streamlit用户界面",
    "Kimi 2.6 API集成",
    "多轮对话支持",
    "引用溯源功能",
  ];

  card(slide, 0.3, 0.9, 5.6, 4.4, { fill: C.white, shadow: true });
  slide.addText("✅ 已完成功能清单", {
    x: 0.5, y: 0.96, w: 5.0, h: 0.3,
    fontSize: 13, bold: true, color: C.green, margin: 0,
  });
  achievements.forEach((item, i) => {
    const y = 1.38 + i * 0.46;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: 0.45, y: y + 0.06, w: 0.28, h: 0.28,
      fill: { color: C.green }, line: { color: C.green, width: 0 },
    });
    slide.addText("✓", {
      x: 0.45, y: y + 0.06, w: 0.28, h: 0.28,
      fontSize: 9, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });
    slide.addText(item, {
      x: 0.85, y, w: 4.9, h: 0.4,
      fontSize: 12, color: C.textMid, valign: "middle", margin: 0,
    });
  });

  // 右侧代码统计 + 技术栈
  card(slide, 6.1, 0.9, 3.6, 2.0, { fill: C.white, accent: C.blue, shadow: true });
  slide.addText("代码统计", {
    x: 6.3, y: 0.96, w: 3.0, h: 0.3,
    fontSize: 12, bold: true, color: C.blue, margin: 0,
  });
  slide.addText("Python 代码约", {
    x: 6.3, y: 1.35, w: 1.8, h: 0.28,
    fontSize: 11, color: C.textMid, margin: 0,
  });
  slide.addText("800", {
    x: 7.9, y: 1.28, w: 0.7, h: 0.5,
    fontSize: 28, bold: true, color: C.blue, margin: 0,
  });
  slide.addText("行", {
    x: 8.55, y: 1.4, w: 0.5, h: 0.28,
    fontSize: 12, color: C.blue, margin: 0,
  });
  slide.addText("知识库文档：20篇  ·  涵盖10大分类", {
    x: 6.3, y: 1.85, w: 3.2, h: 0.28,
    fontSize: 10, color: C.midGray, margin: 0,
  });

  const techStack = [
    { name: "LangChain", desc: "LLM框架", color: C.green },
    { name: "Streamlit", desc: "Web界面", color: C.blue },
    { name: "scikit-learn", desc: "向量检索", color: C.orange },
    { name: "python-dotenv", desc: "环境管理", color: C.midGray },
  ];
  card(slide, 6.1, 3.05, 3.6, 2.25, { fill: C.white, accent: C.green, shadow: true });
  slide.addText("技术栈", {
    x: 6.3, y: 3.1, w: 3.0, h: 0.3,
    fontSize: 12, bold: true, color: C.green, margin: 0,
  });
  techStack.forEach((t, i) => {
    const x = i % 2 === 0 ? 6.2 : 7.9;
    const y = 3.52 + Math.floor(i / 2) * 0.82;
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 1.55, h: 0.62,
      fill: { color: t.color }, line: { color: t.color, width: 0 },
    });
    slide.addText(t.name, {
      x, y, w: 1.55, h: 0.36,
      fontSize: 10, bold: true, color: C.white, align: "center", valign: "bottom", margin: 0,
    });
    slide.addText(t.desc, {
      x, y: y + 0.36, w: 1.55, h: 0.26,
      fontSize: 8, color: C.offWhite, align: "center", margin: 0,
    });
  });

  // 底部亮点
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 5.12, w: 9.4, h: 0.38,
    fill: { color: C.green }, line: { color: C.green, width: 0 },
  });
  slide.addText("专业领域聚焦  ·  权威知识支撑  ·  可溯源回答  ·  多轮对话能力", {
    x: 0.5, y: 5.12, w: 9.0, h: 0.38,
    fontSize: 11, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
  });

  addPageNum(slide, 9);
}

// ===================================================
// 第10页：后续研究路线
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "后续研究路线", "Future Work Plan");

  // 时间轴标签
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 0.9, w: 4.3, h: 0.38,
    fill: { color: C.blue }, line: { color: C.blue, width: 0 },
  });
  slide.addText("📅 短期优化  （5.25 → 6.22）", {
    x: 0.4, y: 0.9, w: 4.1, h: 0.38,
    fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0,
  });

  const shortTermItems = [
    { title: "检索优化", desc: "尝试BM25、稠密向量（Sentence-BERT）\n提升检索准确率和召回率", color: C.blue },
    { title: "知识库扩展", desc: "增加到30-50篇文档\n覆盖更多细分领域", color: C.green },
    { title: "评估体系", desc: "建立问答质量评估指标\n用户满意度调查", color: C.orange },
    { title: "界面优化", desc: "添加用户反馈功能\n优化交互体验", color: C.lightBlue },
  ];
  shortTermItems.forEach((item, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.3 + col * 4.8;
    const y = 1.44 + row * 1.32;
    card(slide, x, y, 4.5, 1.18, { fill: C.white, shadow: true });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.5, h: 0.14,
      fill: { color: item.color }, line: { color: item.color, width: 0 },
    });
    slide.addText(item.title, {
      x: x + 0.15, y: y + 0.2, w: 4.0, h: 0.32,
      fontSize: 13, bold: true, color: item.color, margin: 0,
    });
    slide.addText(item.desc, {
      x: x + 0.15, y: y + 0.54, w: 4.1, h: 0.56,
      fontSize: 10, color: C.textMid, margin: 0,
    });
  });

  // 中期展望
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 4.15, w: 9.4, h: 0.32,
    fill: { color: C.orange }, line: { color: C.orange, width: 0 },
  });
  slide.addText("🚀 中期展望  （6.22之后）", {
    x: 0.5, y: 4.15, w: 4.0, h: 0.32,
    fontSize: 12, bold: true, color: C.white, valign: "middle", margin: 0,
  });

  const midTermItems = ["混合检索：关键词+语义", "文档分块：细粒度检索", "用户画像：个性化推荐", "多模态：图片/视频内容"];
  midTermItems.forEach((text, i) => {
    const x = 0.4 + i * 2.38;
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 4.55, w: 2.1, h: 0.7,
      fill: { color: "FFF3E0" }, line: { color: C.amber, width: 0.8 },
    });
    slide.addText(text, {
      x, y: 4.55, w: 2.1, h: 0.7,
      fontSize: 10, color: C.orange, align: "center", valign: "middle", bold: true, margin: 0,
    });
  });

  addPageNum(slide, 10);
}

// ===================================================
// 第11页：人员分工
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.offWhite };
  addSlideHeader(slide, "团队分工", "Team Responsibilities");

  const members = [
    {
      name: "成员A",
      role: "知识库构建",
      items: ["20篇权威文档整理", "分类体系设计", "来源核实与标注"],
      color: C.blue,
    },
    {
      name: "成员B",
      role: "RAG核心开发",
      items: ["检索模块实现", "Prompt构建", "API集成", "向量索引"],
      color: C.green,
    },
    {
      name: "成员C",
      role: "前端开发",
      items: ["Streamlit界面", "多轮对话逻辑", "引用展示", "系统测试"],
      color: C.orange,
    },
    {
      name: "全员协作",
      role: "测试与文档",
      items: ["功能测试", "效果评估", "汇报PPT", "实验报告"],
      color: C.lightBlue,
    },
  ];

  members.forEach((m, i) => {
    const x = 0.3 + i * 2.38;
    card(slide, x, 0.9, 2.1, 4.4, { fill: C.white, shadow: true });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y: 0.9, w: 2.1, h: 0.46,
      fill: { color: m.color }, line: { color: m.color, width: 0 },
    });
    slide.addText(m.name, {
      x: x + 0.1, y: 0.9, w: 1.9, h: 0.46,
      fontSize: 16, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });
    slide.addText(m.role, {
      x: x + 0.1, y: 1.45, w: 1.9, h: 0.36,
      fontSize: 11, bold: true, color: m.color, align: "center", margin: 0,
    });
    slide.addShape(pres.shapes.LINE, {
      x: x + 0.2, y: 1.85, w: 1.7, h: 0,
      line: { color: C.lightGray, width: 0.7 },
    });
    m.items.forEach((item, j) => {
      slide.addText([
        { text: "◆  ", options: { color: m.color, bold: true } },
        { text: item, options: { color: C.textMid } },
      ], {
        x: x + 0.1, y: 1.98 + j * 0.52, w: 1.85, h: 0.46,
        fontSize: 10, margin: 0,
      });
    });
  });

  // 底部
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 5.12, w: 9.4, h: 0.38,
    fill: { color: C.darkGray }, line: { color: C.darkGray, width: 0 },
  });
  slide.addText("团队协作 · 优势互补 · 共同完成系统开发与测试", {
    x: 0.5, y: 5.12, w: 9.0, h: 0.38,
    fontSize: 11, color: C.white, align: "center", valign: "middle", margin: 0,
  });

  addPageNum(slide, 11);
}

// ===================================================
// 第12页：总结与致谢
// ===================================================
{
  let slide = pres.addSlide();
  slide.background = { color: C.darkGreen };

  // 装饰圆
  slide.addShape(pres.shapes.OVAL, {
    x: 7.5, y: -1.0, w: 4.5, h: 4.5,
    fill: { color: C.green, transparency: 70 },
    line: { color: C.green, width: 0 },
  });
  slide.addShape(pres.shapes.OVAL, {
    x: -1.0, y: 3.0, w: 3.5, h: 3.5,
    fill: { color: C.blue, transparency: 80 },
    line: { color: C.blue, width: 0 },
  });

  slide.addText("项目总结", {
    x: 0.5, y: 0.25, w: 5, h: 0.5,
    fontSize: 22, bold: true, color: C.white, margin: 0,
  });

  // 5大创新点
  const innovations = [
    { num: "01", title: "专业领域聚焦", desc: "健康管理和健身教练，区别于通用问答", color: C.skyBlue },
    { num: "02", title: "权威知识支撑", desc: "20篇文档，14个权威机构背书", color: C.lightGreen },
    { num: "03", title: "RAG作为Prompt Tuning", desc: "无需微调，动态更新知识库", color: C.amber },
    { num: "04", title: "引用溯源", desc: "回答可溯源，提高可信度", color: C.skyBlue },
    { num: "05", title: "多轮对话", desc: "支持深入交流，模拟真实咨询", color: C.lightGreen },
  ];

  innovations.forEach((inn, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.3 + col * 3.2;
    const y = 0.9 + row * 1.35;
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 2.9, h: 1.15,
      fill: { color: C.darkGreen, transparency: 0 },
      line: { color: inn.color, width: 1.5 },
    });
    slide.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 0.45, h: 1.15,
      fill: { color: inn.color, transparency: 40 },
      line: { color: inn.color, width: 0 },
    });
    slide.addText(inn.num, {
      x: x + 0.04, y, w: 0.38, h: 1.15,
      fontSize: 16, bold: true, color: C.white, align: "center", valign: "middle", margin: 0,
    });
    slide.addText(inn.title, {
      x: x + 0.52, y: y + 0.1, w: 2.3, h: 0.38,
      fontSize: 11, bold: true, color: inn.color, margin: 0,
    });
    slide.addText(inn.desc, {
      x: x + 0.52, y: y + 0.5, w: 2.3, h: 0.58,
      fontSize: 9, color: C.offWhite, margin: 0,
    });
  });

  // 项目价值
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0.3, y: 3.35, w: 9.4, h: 0.46,
    fill: { color: C.blue, transparency: 20 },
    line: { color: C.skyBlue, width: 0.5 },
  });
  slide.addText("🎯  降低专业健身指导门槛  ·  提供7×24小时健康咨询  ·  可扩展至其他专业领域", {
    x: 0.5, y: 3.35, w: 9.0, h: 0.46,
    fontSize: 11, color: C.white, align: "center", valign: "middle", margin: 0,
  });

  // 致谢
  slide.addText("感谢指导教师的悉心指导，感谢团队成员的共同努力！", {
    x: 1.5, y: 4.0, w: 7.0, h: 0.5,
    fontSize: 14, color: C.lightGreen, align: "center", italic: true, margin: 0,
  });

  slide.addText("Q & A", {
    x: 4.0, y: 4.7, w: 2.0, h: 0.7,
    fontSize: 30, bold: true, color: C.white, align: "center", margin: 0,
  });
}

// ===================================================
// 输出文件
// ===================================================
const outPath = "D:/Trae_Solo_Project/deeplearning_final/health_fitness_assistant/健康管理RAG系统汇报PPT.pptx";
pres.writeFile({ fileName: outPath }).then(() => {
  console.log("✅ PPT已生成：" + outPath);
}).catch((err) => {
  console.error("❌ 生成失败：", err);
});
