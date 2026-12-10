const pptxgen = require("pptxgenjs");
const OUT = "/Users/sohee/Gitrulu/1_Projects/stemcell-atlas-ecosystem/docs/research_plan.pptx";

/* 색이 의미를 갖는다: 민트=경로 켜짐(+1), 산호=꺼짐(-1).
   이 프로젝트의 핵심 개념이 그대로 팔레트가 된다. */
const THEME = {
  name: "StemCell Atlas",
  headFontFace: "맑은 고딕", bodyFontFace: "맑은 고딕",
  colors: {
    dk1: "16233C", lt1: "FFFFFF", dk2: "5C6B82", lt2: "F4F7F9",
    accent1: "00A896",   // +1 활성
    accent2: "0B7285",   // 심화 teal
    accent3: "E8505B",   // -1 억제 · 반증 · 막힘
    accent4: "F2A65A",   // 주의
    accent5: "7D8CA3",   // 중립
    accent6: "2F9E68",   // 완료
    hlink: "0B7285", folHlink: "7D8CA3",
  },
};
const K = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "heesohee";
pres.title = "StemCell Atlas Ecosystem 연구 계획";
const C = pres.SchemeColor;
const SW = 13.33, SH = 7.5;

/* ================= 레이아웃 ================= */
pres.defineSlideMaster({
  title: "TITLE", background: { color: K.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.25, w: 7.6, h: 1.7,
        fontSize: 42, bold: true, color: C.background1, align: "left" }, text: " " } },
    { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 4.05, w: 7.6, h: 1.1,
        fontSize: 16, color: "8FB8C9", align: "left" }, text: " " } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION", background: { color: K.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.75, w: 11.5, h: 1.1,
        fontSize: 34, bold: true, color: C.background1, align: "left" }, text: " " } },
    { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 3.9, w: 11.5, h: 0.9,
        fontSize: 15, color: "8FB8C9", align: "left" }, text: " " } },
  ],
});
["CONTENT", "TITLE_ONLY"].forEach((nm) => pres.defineSlideMaster({
  title: nm, background: { color: K.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.72, y: 0.46, w: 11.9, h: 0.72,
        fontSize: 30, bold: true, color: C.text1, align: "left" }, text: " " } },
    ...(nm === "CONTENT" ? [{ placeholder: { options: { name: "body", type: "body",
        x: 0.72, y: 1.4, w: 11.9, h: 5.3, fontSize: 15, color: C.text2 }, text: " " } }] : []),
  ],
  slideNumber: { x: 12.25, y: 6.98, fontSize: 9.5, color: "B4BECB" },
}));

pres.defineSlideMaster({ title: "DARK", background: { color: K.dk1 } });

/* ================= 모티프 ================= */
/** 부호 붙은 경로 칩 — 이 덱의 반복 요소 */
function chip(s, x, y, label, sign, o = {}) {
  const on = sign > 0;
  const col = sign === 0 ? K.accent5 : on ? K.accent1 : K.accent3;
  const w = o.w || 1.32, h = o.h || 0.34;
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.5,
    fill: { color: o.solid ? col : "FFFFFF" }, line: { color: col, width: 1.25 },
    objectName: `chip-${label}` });
  s.addText([
    { text: label + "  ", options: { color: o.solid ? "FFFFFF" : C.text1 } },
    { text: sign === 0 ? "0" : on ? "+1" : "−1",
      options: { color: o.solid ? "FFFFFF" : col, bold: true } },
  ], { x, y, w, h, isTextBox: true, margin: 0, fontSize: o.fs || 11.5,
       align: "center", valign: "middle" });
}
/** 줄기 → 운명 분기 다이어그램 */
function fates(s, x, y, scale, dim) {
  const stem = dim ? "3C5068" : K.accent1;
  const leaf = dim ? ["4A6076", "4A6076", "4A6076", "4A6076"]
                   : [K.accent1, K.accent2, K.accent4, K.accent3];
  const r = 0.26 * scale, cx = x, cy = y;
  s.addShape(pres.ShapeType.ellipse, { x: cx, y: cy - r / 2, w: r, h: r,
    fill: { color: stem }, objectName: "fate-stem" });
  const dx = 2.5 * scale;
  leaf.forEach((c, i) => {
    const oy = (i - 1.5) * 0.62 * scale;
    const up = oy < 0;
    s.addShape(pres.ShapeType.line, {
      x: cx + r, y: Math.min(cy, cy + oy), w: dx - r - 0.1 * scale,
      h: Math.abs(oy) || 0.004, line: { color: dim ? "32465F" : "9FD8CE", width: 1.1 },
      flipV: up, objectName: `fate-l${i}` });
    s.addShape(pres.ShapeType.ellipse, { x: cx + dx, y: cy + oy - r * 0.4,
      w: r * 0.8, h: r * 0.8, fill: { color: c }, objectName: `fate-${i}` });
  });
}
const card = (s, x, y, w, h, nm, fill) => s.addShape(pres.ShapeType.roundRect, {
  x, y, w, h, rectRadius: 0.06, fill: { color: fill || K.lt2 },
  line: { color: fill ? fill : "E6EBF0", width: 1 }, objectName: nm });
const bullets = (s, items, o) => s.addText(
  items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
  Object.assign({ isTextBox: true, fontSize: 14, color: C.text1, paraSpaceAfter: 8,
                  valign: "top" }, o));
const kicker = (s, t) => s.addText(t, { x: 0.72, y: 1.22, w: 11.9, h: 0.34, isTextBox: true,
  margin: 0, fontSize: 13.5, color: C.text2 });

/* ================= 1. 표지 ================= */
pres.addSection({ title: "도입" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "도입" });
s.addText("StemCell Atlas\nEcosystem", { placeholder: "title" });
s.addText("From Transcriptomes to Cell Fate · 연구 계획", { placeholder: "body" });
fates(s, 9.0, 3.3, 1.25, false);
["d_wnt", "d_tgfb", "d_bmp"].forEach((g, i) =>
  chip(s, 9.0 + i * 1.45, 5.3, g, i === 1 ? -1 : 1, { solid: false, fs: 11 }));
s.addText("2026-12-10 · heesohee", { x: 0.9, y: 5.35, w: 6, h: 0.35, isTextBox: true,
  margin: 0, fontSize: 12, color: "63809A" });
s.addNotes("무엇을 증명하려 하는지, 그리고 어떻게 틀렸다고 결론 낼지를 먼저 못 박는 것이 이 발표의 목적이다.");

/* ================= 2. 한 장 요약 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "도입" });
s.addText("한 장 요약", { placeholder: "title" });
[["질문", "배양 조건을 신호 경로 좌표로 쓰면, 학습에 없던 분자의 조건을 예측할 수 있는가", K.accent2],
 ["반증", "LOMO — 한 분자를 빼고 학습해 그 조건을 맞히는지 본다. 못 맞히면 틀린 것", K.accent3],
 ["현재", "입력(경로 좌표 64조건)은 섰고, 출력(세포 조성 라벨)이 아직 안 섰다", K.accent4],
 ["다음", "bulk 마커 점수로 라벨 없이 먼저 답을 시도한다", K.accent1],
].forEach(([k, v, col], i) => {
  const y = 1.52 + i * 1.3;
  card(s, 0.72, y, 11.9, 1.08, `sum-${i}`);
  s.addShape(pres.ShapeType.roundRect, { x: 1.0, y: y + 0.29, w: 1.0, h: 0.5, rectRadius: 0.5,
    fill: { color: col }, objectName: `sumk-${i}` });
  s.addText(k, { x: 1.0, y: y + 0.29, w: 1.0, h: 0.5, isTextBox: true, margin: 0,
    fontSize: 13, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  s.addText(v, { x: 2.25, y: y + 0.2, w: 10.1, h: 0.68, isTextBox: true, margin: 0,
    fontSize: 15.5, color: C.text1, valign: "middle" });
});

/* ================= 3. 연구 질문 ================= */
pres.addSection({ title: "질문" });
s = pres.addSlide({ masterName: "DARK", sectionTitle: "질문" });
s.addText("RESEARCH QUESTION", { x: 0.9, y: 0.85, w: 11.5, h: 0.35, isTextBox: true,
  margin: 0, fontSize: 12.5, color: "6E8BA6", charSpacing: 2.5 });
s.addText("연구 질문", { x: 0.9, y: 1.25, w: 11.5, h: 0.62, isTextBox: true, margin: 0,
  fontSize: 30, bold: true, color: "FFFFFF" });
s.addText([
  { text: "배양 조건을 ", options: { color: "FFFFFF" } },
  { text: "신호 경로 좌표", options: { color: "4FD1BA", bold: true } },
  { text: "로 표현하면,\n학습에 쓰지 않은 ", options: { color: "FFFFFF" } },
  { text: "분자", options: { color: "4FD1BA", bold: true } },
  { text: "로 만든 조건의 세포 구성을\n예측할 수 있는가?", options: { color: "FFFFFF" } },
], { x: 0.9, y: 2.25, w: 11.5, h: 2.1, isTextBox: true, margin: 0, fontSize: 25,
     bold: true, lineSpacing: 38, valign: "top" });
const flow = [["배양 조건", "CHIR · SB431542 · BMP4", "3C5068"],
              ["경로 좌표", "d_wnt +1 · d_tgfb −1", K.accent1],
              ["세포 구성", "stem · prolif · diff", "3C5068"]];
flow.forEach(([t, d, col], i) => {
  const x = 0.9 + i * 3.95;
  s.addShape(pres.ShapeType.roundRect, { x, y: 5.0, w: 3.5, h: 1.2, rectRadius: 0.06,
    fill: { color: "1E2E4C" }, line: { color: i === 1 ? K.accent1 : "2C3F5E", width: 1.3 },
    objectName: `flow-${i}` });
  s.addText(t, { x: x + 0.25, y: 5.2, w: 3.0, h: 0.35, isTextBox: true, margin: 0,
    fontSize: 14.5, bold: true, color: i === 1 ? "4FD1BA" : "C7D4E2" });
  s.addText(d, { x: x + 0.25, y: 5.58, w: 3.0, h: 0.42, isTextBox: true, margin: 0,
    fontSize: 11.5, color: "7E93AC", valign: "top" });
  if (i < 2) s.addText("→", { x: x + 3.55, y: 5.35, w: 0.35, h: 0.5, isTextBox: true,
    margin: 0, fontSize: 19, color: "5A739A", align: "center" });
});

/* ================= 4. 왜 경로인가 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "질문" });
s.addText("왜 분자가 아니라 경로인가", { placeholder: "title" });
kicker(s, "같은 일을 하는 다른 약이 나왔을 때, 무엇을 배웠느냐가 갈린다.");
// 왼쪽 — 분자
card(s, 0.72, 1.75, 5.75, 4.45, "mol", "FDF0F1");
s.addText("분자로 표현하면", { x: 1.05, y: 2.0, w: 5.1, h: 0.42, isTextBox: true, margin: 0,
  fontSize: 18, bold: true, color: K.accent3 });
s.addText("조건 = { CHIR, SB431542, BMP4 }", { x: 1.05, y: 2.5, w: 5.1, h: 0.35,
  isTextBox: true, margin: 0, fontSize: 12.5, color: C.text2, fontFace: "Consolas" });
["약 이름을 외우는 것에 가깝다", "새 분자가 나오면 예측할 수 없다", "일반화되지 않는다"]
  .forEach((t, i) => {
    const y = 3.05 + i * 0.62;
    s.addShape(pres.ShapeType.ellipse, { x: 1.05, y: y + 0.08, w: 0.17, h: 0.17,
      fill: { color: K.accent3 }, objectName: `md-${i}` });
    s.addText(t, { x: 1.38, y, w: 4.8, h: 0.4, isTextBox: true, margin: 0, fontSize: 14,
      color: C.text1, valign: "middle" });
  });
s.addText("A-83-01 ?", { x: 1.05, y: 5.15, w: 2.0, h: 0.4, isTextBox: true, margin: 0,
  fontSize: 13, bold: true, color: K.accent3, valign: "middle" });
s.addText("→   모른다", { x: 2.9, y: 5.15, w: 3.3, h: 0.4, isTextBox: true, margin: 0,
  fontSize: 13, color: C.text2, valign: "middle" });
// 오른쪽 — 경로
card(s, 6.85, 1.75, 5.75, 4.45, "pth", "EAF7F4");
s.addText("경로로 표현하면", { x: 7.18, y: 2.0, w: 5.1, h: 0.42, isTextBox: true, margin: 0,
  fontSize: 18, bold: true, color: K.accent2 });
[["d_wnt", 1], ["d_tgfb", -1], ["d_bmp", 1]].forEach(([g, sg], i) =>
  chip(s, 7.18 + i * 1.5, 2.52, g, sg, { w: 1.38, fs: 11 }));
["상태를 배운다 — 분자가 아니라", "처음 보는 약도 경로만 알면 예측", "분자를 가로질러 일반화 (검증 대상)"]
  .forEach((t, i) => {
    const y = 3.35 + i * 0.62;
    s.addShape(pres.ShapeType.ellipse, { x: 7.18, y: y + 0.08, w: 0.17, h: 0.17,
      fill: { color: K.accent1 }, objectName: `pd-${i}` });
    s.addText(t, { x: 7.51, y, w: 4.8, h: 0.4, isTextBox: true, margin: 0, fontSize: 14,
      color: C.text1, valign: "middle" });
  });
s.addText("A-83-01 ?", { x: 7.18, y: 5.35, w: 2.0, h: 0.4, isTextBox: true, margin: 0,
  fontSize: 13, bold: true, color: K.accent2, valign: "middle" });
s.addText("→   d_tgfb −1 로 읽는다", { x: 9.03, y: 5.35, w: 3.4, h: 0.4, isTextBox: true,
  margin: 0, fontSize: 13, color: C.text1, valign: "middle" });
s.addText("경로 좌표가 정말 일반화하는지는 아직 모른다. 그걸 확인하는 것이 이 연구다.",
  { x: 0.72, y: 6.42, w: 11.9, h: 0.4, isTextBox: true, margin: 0, fontSize: 13.5,
    italic: true, color: C.text2 });

/* ================= 5. LOMO ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "질문" });
s.addText("반증 시험 — LOMO", { placeholder: "title" });
kicker(s, "Leave-One-Molecule-Out · TGFβ 를 끄는 약은 둘이다. 분자는 다르지만 하는 일은 같다.");
// 두 분자
card(s, 0.72, 1.72, 5.4, 1.15, "pair");
s.addText("SB431542", { x: 1.0, y: 1.72, w: 1.9, h: 1.15, isTextBox: true, margin: 0,
  fontSize: 14, bold: true, color: C.text1, valign: "middle" });
s.addText("≡", { x: 2.95, y: 1.72, w: 0.5, h: 1.15, isTextBox: true, margin: 0,
  fontSize: 20, color: K.accent1, align: "center", valign: "middle" });
s.addText("A-83-01", { x: 3.5, y: 1.72, w: 1.6, h: 1.15, isTextBox: true, margin: 0,
  fontSize: 14, bold: true, color: C.text1, valign: "middle" });
chip(s, 5.05, 2.12, "d_tgfb", -1, { w: 0.95, fs: 10 });
s.addText("둘 다 같은 좌표로 읽힌다", { x: 6.35, y: 1.72, w: 6.3, h: 1.15, isTextBox: true,
  margin: 0, fontSize: 14, color: C.text2, valign: "middle" });
// 3 단계
[["1", "빼고 학습", "A-83-01 을 쓴 조건을\n전부 빼고 학습시킨다", K.accent2],
 ["2", "맞혀보게 한다", "본 적 없는 A-83-01\n조건을 예측하게 한다", K.accent1],
 ["3", "판정", "맞히면 경로를 배운 것\n못 맞히면 이름만 외운 것", K.accent3],
].forEach(([n, t, d, col], i) => {
  const x = 0.72 + i * 4.18;
  card(s, x, 3.15, 3.72, 2.0, `st-${n}`);
  s.addShape(pres.ShapeType.ellipse, { x: x + 0.3, y: 3.42, w: 0.56, h: 0.56,
    fill: { color: col }, objectName: `stn-${n}` });
  s.addText(n, { x: x + 0.3, y: 3.42, w: 0.56, h: 0.56, isTextBox: true, margin: 0,
    fontSize: 19, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  s.addText(t, { x: x + 1.0, y: 3.47, w: 2.5, h: 0.46, isTextBox: true, margin: 0,
    fontSize: 16, bold: true, color: col, valign: "middle" });
  s.addText(d, { x: x + 0.3, y: 4.12, w: 3.12, h: 0.85, isTextBox: true, margin: 0,
    fontSize: 13, color: C.text1, lineSpacing: 19, valign: "top" });
  if (i < 2) s.addText("→", { x: x + 3.76, y: 3.95, w: 0.38, h: 0.5, isTextBox: true,
    margin: 0, fontSize: 20, color: "A9B5C4", align: "center" });
});
card(s, 0.72, 5.42, 11.9, 1.25, "lomo-note", "FDF0F1");
s.addText([
  { text: "성능 지표가 아니라 반증 시험이다.   ", options: { bold: true, color: K.accent3 } },
  { text: "통과해야 '맞다'가 아니라, 실패하면 '경로 좌표는 분자를 가로질러 일반화하지 않는다'로 결론 내고 접는다.",
    options: { color: C.text1 } },
], { x: 1.05, y: 5.42, w: 11.2, h: 1.25, isTextBox: true, margin: 0, fontSize: 14.5, valign: "middle" });

/* ================= 6. 현황 구분 ================= */
pres.addSection({ title: "현황" });
s = pres.addSlide({ masterName: "SECTION", sectionTitle: "현황" });
s.addText("지금까지 모은 것", { placeholder: "title" });
s.addText("데이터 · 지식 · 좌표", { placeholder: "body" });
fates(s, 9.6, 2.0, 0.85, true);

/* ================= 7. 데이터 현황 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "현황" });
s.addText("데이터 수집 현황", { placeholder: "title" });
[["108", "카탈로그 등록", K.dk2], ["7", "실제 수집", K.accent1],
 ["66", "파일 · 손상 0", K.accent2], ["6", "논문 확인", K.accent5]]
.forEach(([b, l, col], i) => {
  const x = 0.72 + i * 3.02;
  s.addText(b, { x, y: 1.3, w: 2.8, h: 0.9, isTextBox: true, margin: 0, fontSize: 48,
    bold: true, color: col, align: "center", objectName: `stat-${i}` });
  s.addText(l, { x, y: 2.2, w: 2.8, h: 0.35, isTextBox: true, margin: 0, fontSize: 12,
    color: C.text2, align: "center" });
});
s.addTable([
  [{ text: "ID" }, { text: "조직" }, { text: "종류" }, { text: "조건" }, { text: "라벨" }].map(
    (c) => Object.assign(c, { options: { bold: true, color: "FFFFFF", fill: { color: K.dk1 } } })),
  ["HRT-06", "heart", "scRNA", "35행", "O"], ["LUN-17", "lung", "scRNA", "10행", "O"],
  ["LUN-06", "lung", "scRNA", "4행", "O"], ["STO-02", "stomach", "scRNA", "0행", "O"],
  ["STO-01", "stomach", "bulk", "26행", "–"], ["LIV-01", "liver", "bulk", "11행", "–"],
  [{ text: "LIV-03", options: { color: K.accent3, bold: true } },
   { text: "liver", options: { color: K.accent3 } }, { text: "bulk", options: { color: K.accent3 } },
   { text: "0행 — 미큐레이션", options: { color: K.accent3, bold: true } },
   { text: "–", options: { color: K.accent3 } }],
], { x: 0.72, y: 2.85, w: 7.3, colW: [1.3, 1.5, 1.5, 2.1, 0.9], fontSize: 12.5,
     border: { type: "solid", color: "E6EBF0", pt: 1 }, color: "16233C",
     fill: { color: "FFFFFF" }, rowH: 0.36, valign: "middle" });
// 조직별 커버리지
card(s, 8.3, 2.85, 4.32, 3.85, "cov");
s.addText("조직별 수집률", { x: 8.6, y: 3.05, w: 3.7, h: 0.35, isTextBox: true, margin: 0,
  fontSize: 15, bold: true, color: C.text1 });
[["lung", 2, 21], ["heart", 1, 18], ["liver", 2, 16], ["stomach", 2, 2],
 ["pluripotent", 0, 9], ["그 외 9개", 0, 42]].forEach(([t, got, tot], i) => {
  const y = 3.5 + i * 0.47;
  s.addText(t, { x: 8.6, y, w: 1.8, h: 0.35, isTextBox: true, margin: 0, fontSize: 12,
    color: got ? C.text1 : C.text2, valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: 10.5, y: y + 0.11, w: 1.3, h: 0.13,
    rectRadius: 0.07, fill: { color: "E2E8EE" }, objectName: `cb-${i}` });
  if (got) s.addShape(pres.ShapeType.roundRect, { x: 10.5, y: y + 0.11,
    w: Math.max(1.3 * (got / tot), 0.12), h: 0.13, rectRadius: 0.07,
    fill: { color: K.accent1 }, objectName: `cf-${i}` });
  s.addText(`${got}/${tot}`, { x: 11.9, y, w: 0.65, h: 0.35, isTextBox: true, margin: 0,
    fontSize: 11, color: C.text2, align: "right", valign: "middle" });
});
s.addText("core 65개 중 7개만 수집했다.",
  { x: 8.6, y: 6.28, w: 3.7, h: 0.32, isTextBox: true, margin: 0, fontSize: 11.5,
    color: C.text2, valign: "top" });

/* ================= 8. 경로 좌표 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "현황" });
s.addText("경로 좌표 — 조건 64개 × 축 16개", { placeholder: "title" });
s.addChart(pres.ChartType.bar, [{
  name: "조건 수", labels: ["d_camp", "d_rspo", "d_egf", "d_wnt", "d_fgf", "d_tgfb", "d_bmp", "d_ra"],
  values: [3, 8, 8, 8, 9, 10, 12, 17],
}], {
  x: 0.72, y: 1.3, w: 6.5, h: 4.9, barDir: "bar", chartColors: [K.accent2],
  showTitle: true, title: "축별로 값이 변하는 조건 수", titleFontSize: 13.5, titleColor: "5C6B82",
  titleFontFace: "+mn-lt", showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 10.5,
  dataLabelColor: "5C6B82", dataLabelFontFace: "+mn-lt", showLegend: false,
  catAxisLabelColor: "5C6B82", valAxisLabelColor: "5C6B82", catAxisLabelFontSize: 10.5,
  valAxisLabelFontSize: 10.5, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  valGridLine: { color: "EEF2F5", size: 1 }, catGridLine: { style: "none" },
});
s.addText("LOMO 를 돌릴 수 있는 축", { x: 7.6, y: 1.35, w: 5.0, h: 0.4, isTextBox: true,
  margin: 0, fontSize: 17, bold: true, color: C.text1 });
s.addText("같은 방향으로 쓰인 분자가 둘 이상이어야 한다", { x: 7.6, y: 1.75, w: 5.0, h: 0.32,
  isTextBox: true, margin: 0, fontSize: 12, color: C.text2 });
[["d_tgfb", -1, "A-83-01 ↔ SB431542", "10조건", true],
 ["d_fgf", 1, "FGF10 ↔ FGF7", "9조건", true],
 ["d_wnt", 1, "CHIR-99021 ↔ Wnt3a", "8조건", true],
 ["d_camp", 0, "8-Br-cAMP ↔ IBMX", "3조건 · 얇음", false],
].forEach(([ax, sg, pair, n, ok], i) => {
  const y = 2.25 + i * 0.86;
  card(s, 7.6, y, 5.0, 0.72, `ax-${i}`, ok ? "FFFFFF" : "F7F9FA");
  chip(s, 7.82, y + 0.19, ax, ok ? sg : 0, { w: 1.2, fs: 10 });
  s.addText(pair, { x: 9.15, y, w: 2.35, h: 0.72, isTextBox: true, margin: 0, fontSize: 11.5,
    color: ok ? C.text1 : C.text2, valign: "middle" });
  s.addText(n, { x: 11.5, y, w: 0.9, h: 0.72, isTextBox: true, margin: 0, fontSize: 10.5,
    color: ok ? C.text2 : K.accent4, align: "right", valign: "middle" });
});
card(s, 7.6, 5.75, 5.0, 0.95, "gap", "FEF6EC");
s.addText("Notch · Hedgehog 는 매핑해 뒀지만 이를 건드린 배지가 아직 없다 — 수집 기준에 넣는다.",
  { x: 7.85, y: 5.75, w: 4.5, h: 0.95, isTextBox: true, margin: 0, fontSize: 11.5,
    color: "8A5A14", valign: "middle" });

/* ================= 9. 저장소 셋 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "현황" });
s.addText("저장소 세 개가 질문을 나눠 맡는다", { placeholder: "title" });
kicker(s, "규칙을 정하는 곳 · 답을 만드는 곳 · 보여주는 곳을 섞지 않는다.");
[["ecosystem", "규칙을 정한다", "코드 없음 · 문서 21",
  ["아키텍처 5종 · ADR 6건", "Data Contract 0.1.0", "성공 기준을 못 박는다"], K.accent5],
 ["ai", "답을 만든다", "분석 엔진 · 파일 99",
  ["카탈로그 108 · 조건 86행", "경로 좌표 64조건", "T00 기준선 4종"], K.accent1],
 ["explorer", "답을 보여준다", "웹 서비스 · 초안만",
  ["화면 초안 10개", "분석을 다시 하지 않는다", "계약이 서야 시작"], K.dk2],
].forEach(([name, role, meta, items, col], i) => {
  const x = 0.72 + i * 4.18;
  card(s, x, 1.75, 3.72, 4.0, `repo-${i}`);
  s.addShape(pres.ShapeType.roundRect, { x: x + 0.3, y: 2.0, w: 0.5, h: 0.5,
    rectRadius: 0.5, fill: { color: col }, objectName: `rn-${i}` });
  s.addText(String(i + 1), { x: x + 0.3, y: 2.0, w: 0.5, h: 0.5, isTextBox: true, margin: 0,
    fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  s.addText(role, { x: x + 0.95, y: 2.02, w: 2.6, h: 0.46, isTextBox: true, margin: 0,
    fontSize: 17, bold: true, color: C.text1, valign: "middle" });
  s.addText(`stemcell-atlas-${name}`, { x: x + 0.3, y: 2.62, w: 3.12, h: 0.3, isTextBox: true,
    margin: 0, fontSize: 11, color: col, fontFace: "Consolas", bold: true });
  s.addText(meta, { x: x + 0.3, y: 2.92, w: 3.12, h: 0.3, isTextBox: true, margin: 0,
    fontSize: 11, color: C.text2 });
  bullets(s, items, { x: x + 0.3, y: 3.38, w: 3.12, h: 2.2, fontSize: 13 });
  if (i < 2) s.addText("→", { x: x + 3.76, y: 3.5, w: 0.38, h: 0.5, isTextBox: true,
    margin: 0, fontSize: 20, color: "A9B5C4", align: "center" });
});

s.addText("explorer 는 ai 가 낸 산출물을 읽기만 한다. 분석을 두 곳에서 하지 않는 것이 이 구조의 핵심이다.",
  { x: 0.72, y: 6.05, w: 11.9, h: 0.4, isTextBox: true, margin: 0, fontSize: 13.5,
    italic: true, color: C.text2 });

/* ================= 10. T00 ================= */
pres.addSection({ title: "평가" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "평가" });
s.addText("T00 — 모델이 넘어야 할 선", { placeholder: "title" });
kicker(s, "성공 기준을 모델을 돌리기 전에 못 박았다. 결과를 보고 바꾸지 않는다.");
s.addChart(pres.ChartType.bar, [
  { name: "T00 기준선", labels: ["class(전체)", "comp·HRT", "comp·STO", "comp·LUN"],
    values: [0.1442, 0.1224, 0.1485, 0.1075] },
  { name: "넘어야 할 선", labels: ["class(전체)", "comp·HRT", "comp·STO", "comp·LUN"],
    values: [0.1226, 0.1040, 0.1262, 0.0914] },
], {
  x: 0.72, y: 1.75, w: 7.5, h: 4.5, barDir: "col", chartColors: [K.dk2, K.accent1],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 9.5, dataLabelColor: "5C6B82",
  dataLabelFontFace: "+mn-lt", dataLabelFormatCode: "0.000",
  showLegend: true, legendPos: "b", legendFontSize: 11, legendColor: "5C6B82",
  legendFontFace: "+mn-lt", catAxisLabelColor: "5C6B82", valAxisLabelColor: "5C6B82",
  catAxisLabelFontSize: 10.5, valAxisLabelFontSize: 10.5, catAxisLabelFontFace: "+mn-lt",
  valAxisLabelFontFace: "+mn-lt", valGridLine: { color: "EEF2F5", size: 1 },
  catGridLine: { style: "none" },
});
card(s, 8.5, 1.75, 4.12, 2.4, "rule");
s.addText("성공 규칙", { x: 8.8, y: 1.98, w: 3.5, h: 0.38, isTextBox: true, margin: 0,
  fontSize: 16, bold: true, color: C.text1 });
bullets(s, ["T00 대비 MAE 15% 이상 감소", "평가 조건 과반에서 T00 이상", "순열 검정 p < 0.05"],
  { x: 8.8, y: 2.42, w: 3.5, h: 1.6, fontSize: 13 });
card(s, 8.5, 4.3, 4.12, 1.95, "caution", "FEF6EC");
s.addText("자료 충족은 class 하나뿐", { x: 8.8, y: 4.52, w: 3.5, h: 0.35, isTextBox: true,
  margin: 0, fontSize: 14, bold: true, color: "8A5A14" });
s.addText("composition 셋은 조건이 7~35개로 적어, 성능 수치를 결론으로 쓰지 않기로 미리 정했다.",
  { x: 8.8, y: 4.9, w: 3.5, h: 1.2, isTextBox: true, margin: 0, fontSize: 12, color: "8A5A14",
    lineSpacing: 18, valign: "top" });

/* ================= 11. 막힌 곳 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "평가" });
s.addText("지금 막힌 곳 — 출력이 서지 않았다", { placeholder: "title" });
[["조건 → 경로 좌표", "된다. 64조건이 좌표를 갖는다", 1.0, K.accent1, "완료"],
 ["scRNA → 세포 조성 라벨", "막혔다. 사전 등록 기준 8개 중 4개만 통과", 0.5, K.accent3, "막힘"],
 ["좌표 → 조성 예측 (T01)", "보류. 라벨이 서야 시작한다", 0.0, "C9D2DB", "대기"],
 ["LOMO 반증 시험", "아직. 3개 축이 준비돼 있다", 0.0, "C9D2DB", "대기"],
].forEach(([step, state, frac, col, tag], i) => {
  const y = 1.6 + i * 1.22;
  s.addText(step, { x: 0.72, y, w: 3.5, h: 0.5, isTextBox: true, margin: 0, fontSize: 15,
    bold: true, color: C.text1, valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: 4.35, y: y + 0.08, w: 0.72, h: 0.33,
    rectRadius: 0.5, fill: { color: frac === 0 ? "EDF1F5" : col }, objectName: `tg-${i}` });
  s.addText(tag, { x: 4.35, y: y + 0.08, w: 0.72, h: 0.33, isTextBox: true, margin: 0,
    fontSize: 10.5, bold: true, color: frac === 0 ? "8A96A5" : "FFFFFF",
    align: "center", valign: "middle" });
  s.addText(state, { x: 5.3, y, w: 7.3, h: 0.5, isTextBox: true, margin: 0, fontSize: 14,
    color: C.text2, valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: 5.3, y: y + 0.56, w: 7.3, h: 0.13,
    rectRadius: 0.07, fill: { color: "E2E8EE" }, objectName: `pb-${i}` });
  if (frac > 0) s.addShape(pres.ShapeType.roundRect, { x: 5.3, y: y + 0.56, w: 7.3 * frac,
    h: 0.13, rectRadius: 0.07, fill: { color: col }, objectName: `pf-${i}` });
});
card(s, 0.72, 6.35, 11.9, 0.75, "blocked", "FEF6EC");
s.addText("숫자를 만들 수는 있지만 믿을 수 없는 숫자여서 만들지 않는다.",
  { x: 1.05, y: 6.35, w: 11.2, h: 0.75, isTextBox: true, margin: 0, fontSize: 14.5,
    bold: true, color: "8A5A14", valign: "middle" });

/* ================= 12. bulk 우회 ================= */
pres.addSection({ title: "계획" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "계획" });
s.addText("우회로 — bulk 마커 점수", { placeholder: "title" });
kicker(s, "scRNA 주석을 거치지 않으므로, 막힌 것과 무관하게 지금 진행할 수 있다.");
s.addTable([
  [{ text: "예측 목표" }, { text: "출처" }, { text: "뜻" }, { text: "상태" }].map(
    (c) => Object.assign(c, { options: { bold: true, color: "FFFFFF", fill: { color: K.dk1 } } })),
  ["class", "scRNA 주석", "세포 유형 비율", { text: "막힘 (4/8)", options: { color: K.accent3 } }],
  ["composition", "scRNA 주석", "세부 유형 비율", { text: "막힘", options: { color: K.accent3 } }],
  [{ text: "marker_score", options: { bold: true, color: K.accent2 } },
   { text: "bulk 마커 점수", options: { bold: true } }, "마커 상대 점수",
   { text: "지금 가능", options: { bold: true, color: K.accent1 } }],
], { x: 0.72, y: 1.75, w: 11.9, colW: [2.9, 2.9, 3.2, 2.9], fontSize: 13.5,
     border: { type: "solid", color: "E6EBF0", pt: 1 }, color: "16233C",
     fill: { color: "FFFFFF" }, rowH: 0.46, valign: "middle" });
card(s, 0.72, 4.25, 5.85, 2.1, "gain", "EAF7F4");
s.addText("늘어나는 조건", { x: 1.02, y: 4.45, w: 5.25, h: 0.38, isTextBox: true, margin: 0,
  fontSize: 16, bold: true, color: K.accent2 });
s.addText([{ text: "37", options: { fontSize: 30, bold: true, color: K.accent2 } },
           { text: "  조건을 지금 바로", options: { fontSize: 14, color: C.text1 } }],
  { x: 1.02, y: 4.88, w: 5.25, h: 0.55, isTextBox: true, margin: 0, valign: "middle" });
s.addText("STO-01 26 + LIV-01 11 · bulk 전용 core 20개 더 수집 가능",
  { x: 1.02, y: 5.5, w: 5.25, h: 0.65, isTextBox: true, margin: 0, fontSize: 12.5,
    color: C.text1, lineSpacing: 18, valign: "top" });
card(s, 6.77, 4.25, 5.85, 2.1, "limit", "FDF0F1");
s.addText("한계는 숨기지 않는다", { x: 7.07, y: 4.45, w: 5.25, h: 0.38, isTextBox: true,
  margin: 0, fontSize: 16, bold: true, color: K.accent3 });
s.addText("bulk 는 마커가 올라갔을 때 세포가 늘어난 건지, 같은 세포가 더 발현한 건지 구분할 수 없다.\n비율이 아니라 상대 점수다.",
  { x: 7.07, y: 4.88, w: 5.25, h: 1.3, isTextBox: true, margin: 0, fontSize: 13,
    color: C.text1, lineSpacing: 20, valign: "top" });

/* ================= 13. 진행 계획 ================= */
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "계획" });
s.addText("진행 계획", { placeholder: "title" });
kicker(s, "1·2·3 은 서로를 기다리지 않는다. 라벨이 고쳐지길 기다리지 않고 답을 시도한다.");
[["1", "bulk 경로 열기", "지금 바로",
  ["마커 점수 스크립트", "LIV-03 큐레이션", "T00 재측정 → T01"], K.accent1],
 ["2", "수집", "병렬", ["bulk 전용 core 20개", "Notch · Hedgehog 연구", "scRNA 후보 20개"], K.accent2],
 ["3", "라벨 수리", "병렬", ["k 를 유형 수에 묶기", "군집·세포별 혼합", "재측정 → 8/8"], K.accent4],
 ["4", "반증", "2·3 이후", ["LOMO: tgfb · fgf · wnt", "못 넘으면 결론 내고 기록"], K.accent3],
].forEach(([n, t, when, items, col], i) => {
  const x = 0.72 + i * 3.08;
  card(s, x, 1.75, 2.78, 4.0, `ph-${n}`);
  s.addShape(pres.ShapeType.roundRect, { x, y: 1.75, w: 2.78, h: 0.62, rectRadius: 0.06,
    fill: { color: col }, objectName: `phh-${n}` });
  s.addText(`${n}   ${t}`, { x: x + 0.22, y: 1.75, w: 2.4, h: 0.62, isTextBox: true,
    margin: 0, fontSize: 14.5, bold: true, color: "FFFFFF", valign: "middle" });
  s.addText(when, { x: x + 0.28, y: 2.5, w: 2.2, h: 0.32, isTextBox: true, margin: 0,
    fontSize: 11.5, bold: true, color: col });
  bullets(s, items, { x: x + 0.28, y: 2.92, w: 2.22, h: 2.7, fontSize: 12.5 });
});

s.addText("가장 먼저 집을 것 — 1단계의 마커 점수 스크립트. 막힌 것을 기다리지 않고 답을 시도하는 가장 빠른 길이다.",
  { x: 0.72, y: 6.05, w: 11.9, h: 0.4, isTextBox: true, margin: 0, fontSize: 13.5,
    italic: true, color: C.text2 });

/* ================= 14. 결론 ================= */
s = pres.addSlide({ masterName: "SECTION", sectionTitle: "계획" });
s.addText("무엇을 성공으로, 무엇을 실패로 칠 것인가", { placeholder: "title" });
s.addText("둘 다 미리 정해 두었다", { placeholder: "body" });
fates(s, 9.6, 2.0, 0.85, true);
[["성공", "LOMO 에서 학습에 없던 분자의 조건을 기준선보다 잘 맞힌다", "4FD1BA"],
 ["실패", "못 맞힌다 → 경로 좌표는 분자를 가로질러 일반화하지 않는다", "FF9099"],
].forEach(([k, v, col], i) => {
  const y = 4.75 + i * 0.9;
  s.addShape(pres.ShapeType.roundRect, { x: 0.9, y: y + 0.09, w: 0.95, h: 0.45,
    rectRadius: 0.5, fill: { color: "1E2E4C" }, line: { color: col, width: 1.2 },
    objectName: `cc-${i}` });
  s.addText(k, { x: 0.9, y: y + 0.09, w: 0.95, h: 0.45, isTextBox: true, margin: 0,
    fontSize: 13, bold: true, color: col, align: "center", valign: "middle" });
  s.addText(v, { x: 2.1, y, w: 10.3, h: 0.63, isTextBox: true, margin: 0, fontSize: 15,
    color: "D3E0ED", valign: "middle" });
});
s.addNotes("실패도 결과다. 실패하면 그대로 기록하고 접는다.");

pres.writeFile({ fileName: OUT }).then(async () => {
  // apply_theme.js 경로는 환경변수로 받는다 (pptxgenjs 는 테마 색을 쓰지 못한다).
  const THEME_LIB = process.env.APPLY_THEME_PATH || "./apply_theme.js";
  const { applyTheme } = require(require("path").resolve(THEME_LIB));
  await applyTheme(OUT, THEME);
  console.log("완료:", OUT);
});
