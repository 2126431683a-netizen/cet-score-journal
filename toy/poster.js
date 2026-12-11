"use strict";

(() => {
  const assets = /* CARD_ASSETS */ null;
  const sheet = byId("card-sheet");
  const image = byId("card-image");
  const download = byId("save-card");
  const retry = byId("retry-card");
  const status = byId("card-status");
  let painterPromise;
  let snapshot;
  let objectUrl;
  let request = 0;

  function loadPainter() {
    if (!painterPromise) {
      painterPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = assets.script;
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          reject(new Error("Card renderer could not be loaded"));
        };
        document.head.append(script);
      }).catch(error => {
        painterPromise = null;
        throw error;
      });
    }
    return painterPromise;
  }

  function loadArt(theme) {
    return new Promise((resolve, reject) => {
      const art = new Image();
      art.onload = () => resolve(art);
      art.onerror = () => reject(new Error("Card artwork could not be loaded"));
      art.src = assets.art[theme];
    });
  }

  function clearPreview() {
    image.hidden = true;
    image.removeAttribute("src");
    download.hidden = true;
    download.removeAttribute("href");
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }

  async function generateCard(data) {
    const currentRequest = ++request;
    clearPreview();
    retry.hidden = true;
    status.textContent = "正在生成成绩卡…";
    const theme = data.message.tone;
    try {
      const [art] = await Promise.all([loadArt(theme), loadPainter()]);
      if (!sheet.open || request !== currentRequest) return;
      const canvas = renderScoreCard(cardTemplates[theme], data, art);
      const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!sheet.open || request !== currentRequest) return;
      if (!png) throw new Error("Canvas PNG export failed");
      objectUrl = URL.createObjectURL(png);
      image.src = objectUrl;
      image.alt = data.name + "成绩卡，笔试预估 " + data.total + " 分";
      image.hidden = false;
      download.href = objectUrl;
      download.download = "考后有信-" + data.name + "-" + data.total + "分.png";
      download.hidden = false;
      status.textContent = "也可以长按图片或截屏留存。";
    } catch {
      if (!sheet.open || request !== currentRequest) return;
      status.textContent = "成绩卡生成失败，可以重新试一次。";
      retry.hidden = false;
    }
  }

  byId("make-card").addEventListener("click", () => {
    if (!lastSnapshot || lastSnapshot.firstMissing || sheet.open) return;
    snapshot = lastSnapshot;
    sheet.showModal();
    sheet.scrollTop = 0;
    generateCard(snapshot);
  });
  retry.addEventListener("click", () => {
    if (snapshot) generateCard(snapshot);
  });
  sheet.addEventListener("close", () => {
    if (sheet.open) return;
    ++request;
    clearPreview();
    snapshot = null;
  });
})();
