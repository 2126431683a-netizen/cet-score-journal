"use strict";

const cardTemplates = Object.create(null);

function renderScoreCard(template, data, artwork) {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  const sans = '"PingFang SC","Microsoft YaHei",-apple-system,sans-serif';
  const serif = '"Songti SC","STSong","SimSun",Georgia,serif';
  const numerals = 'Georgia,"Times New Roman",serif';
  const type = {
    score: "bold 138px " + numerals,
    subscore: "bold 54px " + numerals,
    label: "bold 39px " + sans,
    detail: "38px " + sans,
    note: "bold 49px " + serif
  };

  function block(x, y, w, h, fill) {
    context.fillStyle = fill;
    context.fillRect(x, y, w, h);
  }

  function text(value, x, y, font, color, align = "left", maxWidth = width) {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(String(value), x, y, maxWidth);
  }

  function line(points, color, weight = 1) {
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  function frame(x, y, w, h, cut, fill, stroke, weight = 1) {
    context.beginPath();
    context.moveTo(x + cut, y);
    context.lineTo(x + w - cut, y);
    context.lineTo(x + w, y + cut);
    context.lineTo(x + w, y + h - cut);
    context.lineTo(x + w - cut, y + h);
    context.lineTo(x + cut, y + h);
    context.lineTo(x, y + h - cut);
    context.lineTo(x, y + cut);
    context.closePath();
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = weight;
      context.stroke();
    }
  }

  function diamond(x, y, radius, color) {
    frame(x - radius, y - radius, radius * 2, radius * 2, radius, color);
  }

  function gradient(x1, y1, x2, y2, stops) {
    const paint = context.createLinearGradient(x1, y1, x2, y2);
    for (const [offset, color] of stops) paint.addColorStop(offset, color);
    return paint;
  }

  function image(x, y, w, h, cut = 0) {
    const scale = Math.max(w / artwork.naturalWidth, h / artwork.naturalHeight);
    const paintedWidth = artwork.naturalWidth * scale;
    const paintedHeight = artwork.naturalHeight * scale;
    context.save();
    frame(x, y, w, h, cut);
    context.clip();
    context.drawImage(artwork, x + (w - paintedWidth) / 2, y + (h - paintedHeight) / 2,
      paintedWidth, paintedHeight);
    context.restore();
  }

  function paragraph(value, x, y, maxWidth, leading, font, color, align = "left") {
    context.font = font;
    let row = "";
    for (const character of value) {
      if (row && context.measureText(row + character).width > maxWidth - 15 &&
          "，。！？、：；」》".indexOf(character) < 0) {
        text(row, x, y, font, color, align, maxWidth);
        y += leading;
        row = "";
      }
      row += character;
    }
    if (row) text(row, x, y, font, color, align, maxWidth);
    return y;
  }

  function subjects(parts, centers, labelY, scoreY, color, accent = color) {
    parts.forEach((part, index) => {
      const x = centers[index];
      text(part.name, x, labelY, type.label, accent, "center");
      text(part.score, x, scoreY, type.subscore, color, "center", 230);
    });
  }

  const range = data.min === data.max
    ? "参考目标 425 分"
    : "换档 " + data.min + "–" + data.max + " 分";

  template.draw({block, text, line, frame, diamond, gradient, image, paragraph, subjects, type}, data, range);
  return canvas.toDataURL("image/png");
}
