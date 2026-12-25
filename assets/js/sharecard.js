// 以 Canvas 生成 1080 × 1350 分享卡；不使用任何外部圖片或網絡請求。
const FONT_STACK = '"Microsoft JhengHei", "PingFang HK", "Noto Sans TC", sans-serif';

function font(ctx, weight, size) {
  ctx.font = `${weight} ${size}px ${FONT_STACK}`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawShareCard(canvas, data) {
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 深墨綠背景與柔和光暈
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0d2c39");
  bg.addColorStop(0.5, "#071b25");
  bg.addColorStop(1, "#05121a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(820, 210, 20, 820, 210, 620);
  glow.addColorStop(0, "rgba(226,177,93,0.24)");
  glow.addColorStop(0.55, "rgba(56,116,120,0.10)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 裝飾圓環
  ctx.strokeStyle = "rgba(226,177,93,0.18)";
  ctx.lineWidth = 2;
  for (const [cx, cy, r] of [
    [1030, 80, 310],
    [960, 190, 230],
    [138, 1230, 280],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 右上角「史」修復印記
  ctx.save();
  ctx.translate(858, 222);
  ctx.strokeStyle = "#e2b15d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 104, -1.35, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 104, 1.22, 3.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 104, 4.3, 5.02);
  ctx.stroke();
  ctx.fillStyle = "#f1cf86";
  font(ctx, 700, 112);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("史", 0, 6);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // 標題
  ctx.fillStyle = "#e2b15d";
  font(ctx, 700, 34);
  ctx.fillText("我的時空護照", 90, 130);
  ctx.fillStyle = "#fcf5e4";
  font(ctx, 700, 82);
  ctx.fillText("中國歷史知多少", 87, 236);
  ctx.fillStyle = "#e2b15d";
  font(ctx, 700, 43);
  ctx.fillText("時空文物修復師", 90, 306);

  // 分隔線
  ctx.strokeStyle = "rgba(226,177,93,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 348);
  ctx.lineTo(632, 348);
  ctx.stroke();

  // 大數字統計
  const completed = Math.max(0, Math.min(5, Number(data.completed) || 0));
  ctx.fillStyle = "#f4d695";
  font(ctx, 700, 180);
  const numText = String(completed);
  ctx.fillText(numText, 84, 574);
  const numW = ctx.measureText(numText).width;
  ctx.fillStyle = "#fbf3df";
  font(ctx, 700, 66);
  ctx.fillText("/ 5 件", 90 + numW + 18, 568);
  ctx.fillStyle = "rgba(248,240,220,0.72)";
  font(ctx, 400, 34);
  ctx.fillText("已修復文物", 92, 633);

  // 右側：答對題數
  ctx.fillStyle = "rgba(248,240,220,0.08)";
  roundRect(ctx, 680, 458, 310, 166, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(226,177,93,0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2b15d";
  font(ctx, 700, 28);
  ctx.fillText("完成「知多少」", 708, 505);
  ctx.fillStyle = "#fbf3df";
  font(ctx, 700, 61);
  ctx.fillText(`${Number(data.correct) || 0}`, 708, 584);
  const cw = ctx.measureText(`${Number(data.correct) || 0}`).width;
  ctx.fillStyle = "rgba(248,240,220,0.64)";
  font(ctx, 400, 30);
  ctx.fillText(`/ ${data.totalQuestions || 15} 題`, 716 + cw, 580);

  // 文明足跡
  ctx.fillStyle = "#e2b15d";
  font(ctx, 700, 29);
  ctx.fillText("文明足跡", 90, 758);
  ctx.fillStyle = "rgba(248,240,220,0.52)";
  font(ctx, 400, 25);
  ctx.fillText("秦 · 漢 · 唐 · 宋 · 明", 768, 758);

  const centers = [140, 340, 540, 740, 940];
  ctx.strokeStyle = "rgba(226,177,93,0.26)";
  ctx.setLineDash([7, 9]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centers[0] + 60, 852);
  ctx.lineTo(centers[4] - 60, 852);
  ctx.stroke();
  ctx.setLineDash([]);

  const eras = Array.isArray(data.eras) ? data.eras : [];
  eras.forEach((era, i) => {
    const cx = centers[i] || 140 + i * 200;
    const cy = 852;
    const done = Boolean(era.completed);
    ctx.beginPath();
    ctx.arc(cx, cy, 54, 0, Math.PI * 2);
    if (done) {
      const g = ctx.createLinearGradient(cx - 54, cy - 54, cx + 54, cy + 54);
      g.addColorStop(0, "#f4d695");
      g.addColorStop(1, "#e2b15d");
      ctx.fillStyle = g;
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(10,35,45,0.86)";
      ctx.fill();
      ctx.strokeStyle = "rgba(248,240,220,0.22)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = done ? "#12343e" : "rgba(248,240,220,0.38)";
    font(ctx, 700, 45);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(era.char || "", cx, cy + 2);
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = done ? "#f1cf86" : "rgba(248,240,220,0.44)";
    font(ctx, 700, 25);
    ctx.fillText(done ? "已修復" : "未解鎖", cx, 948);
    ctx.fillStyle = "rgba(248,240,220,0.58)";
    font(ctx, 400, 25);
    ctx.fillText(era.label || "", cx, 988);
  });
  ctx.textAlign = "left";

  // 底部句子
  ctx.fillStyle = "#fbf3df";
  font(ctx, 700, 43);
  ctx.fillText("每一次修復，都把我們與中華文化連得更近。", 90, 1110);
  ctx.fillStyle = "#e2b15d";
  font(ctx, 700, 30);
  ctx.fillText("穿越秦漢唐宋明，親手修復中華記憶。", 90, 1164);

  // 底線與署名
  ctx.strokeStyle = "rgba(226,177,93,0.26)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(90, 1234);
  ctx.lineTo(990, 1234);
  ctx.stroke();
  ctx.fillStyle = "rgba(248,240,220,0.6)";
  font(ctx, 400, 27);
  ctx.fillText("鳳溪廖潤琛紀念學校・第 1 隊", 90, 1287);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(248,240,220,0.44)";
  font(ctx, 400, 23);
  ctx.fillText("國民身份認同應用程式設計比賽 2026/27", 990, 1287);
  ctx.textAlign = "left";
}
