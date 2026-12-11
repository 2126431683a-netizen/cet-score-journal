"use strict";

(function () {
  const sheet = byId("card-sheet");
  const image = byId("card-image");
  const status = byId("card-status");
  const saveButton = byId("save-card");
  const postButton = byId("post-card");
  const closeButton = sheet.querySelector(".close");
  const renderer = document.currentScript && document.currentScript.getAttribute("data-card-renderer");
  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.className = "secondary";
  retryButton.textContent = "重新生成";
  retryButton.hidden = true;
  saveButton.parentElement.appendChild(retryButton);

  let clientVersion = 0;
  let layoutRequest = 0;
  let cardRequest = 0;
  let rendererPromise;
  let snapshot;
  let imageData = "";
  let tempFile = "";
  let pending = false;

  function miniTool() {
    return window.xhs && window.xhs.miniTool;
  }

  function methodAvailable(api, name) {
    return Boolean(api && typeof api[name] === "function");
  }

  function saveMethod(api) {
    if (clientVersion >= 9560 && methodAvailable(api, "saveMediaToPhotosAlbum")) {
      return "saveMediaToPhotosAlbum";
    }
    if (clientVersion >= 9420 && methodAvailable(api, "saveImageToPhotosAlbum")) {
      return "saveImageToPhotosAlbum";
    }
    return "";
  }

  function syncActions() {
    const api = miniTool();
    saveButton.hidden = !saveMethod(api);
    postButton.hidden = !methodAvailable(api, "postNote");
    saveButton.disabled = pending || !imageData;
    postButton.disabled = pending || !imageData;
    closeButton.disabled = pending;
  }

  function reserveTop(info) {
    if (!info) return;
    const buttons = info.menuButtons || {};
    const valid = rect => rect && rect.height > 0 && rect.width > 0 && Number.isFinite(rect.bottom);
    const rects = valid(buttons.capsule) ? [buttons.capsule] : [buttons.back, buttons.me, buttons.share];
    const safe = Number(info.safeArea && info.safeArea.top) || 0;
    const top = rects.reduce((height, rect) => valid(rect) ? Math.max(height, rect.bottom) : height, safe);
    document.documentElement.style.setProperty("--top", Math.max(0, top) + "px");
  }

  async function initPlatform() {
    const api = miniTool();
    let env = window.xhs && window.xhs.launchOptions && window.xhs.launchOptions.miniToolEnv;
    reserveTop(env && env.windowInfo);
    if (!(env && env.buildVersion) && methodAvailable(api, "getLaunchOptions")) {
      try {
        const options = await api.getLaunchOptions();
        env = options && options.miniToolEnv;
        reserveTop(env && env.windowInfo);
      } catch (error) { /* The static layout remains available. */ }
    }
    clientVersion = Math.floor((Number(env && env.buildVersion) || 0) / 1000);
    syncActions();
    if (clientVersion < 9490 || !methodAvailable(api, "getWindowInfo")) return;

    async function updateLayout() {
      const request = ++layoutRequest;
      try {
        const info = await api.getWindowInfo();
        if (layoutRequest === request) reserveTop(info);
      } catch (error) { /* Keep the last valid dimensions. */ }
    }
    let timer;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(updateLayout, 160);
    });
    updateLayout();
  }

  function loadRenderer() {
    if (typeof renderScoreCard === "function") return Promise.resolve();
    if (!renderer) return Promise.reject(new Error("Card renderer unavailable"));
    if (!rendererPromise) {
      rendererPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = renderer;
        script.onload = () => {
          if (typeof renderScoreCard === "function") resolve();
          else reject(new Error("Card renderer was not initialized"));
        };
        script.onerror = () => {
          script.remove();
          reject(new Error("Card renderer could not load"));
        };
        document.head.appendChild(script);
      }).catch(error => {
        rendererPromise = null;
        throw error;
      });
    }
    return rendererPromise;
  }

  function loadArt(tone) {
    const embedded = byId("art-" + tone);
    return new Promise((resolve, reject) => {
      const art = new Image();
      art.onload = () => resolve(art);
      art.onerror = () => reject(new Error("Card illustration could not load"));
      art.src = embedded ? embedded.textContent : "./art/" + tone + ".jpg";
    });
  }

  function note(data) {
    const mood = {
      star: "今夜收下一尾星鲸。那些反复听过的句子，终于连成一条小小的银河。",
      high: "山鹿在松影尽头回望。我也回头看了一眼，原来自己已经走了这么远。",
      close: "我的卡上是一只等风的晨隼。答案还在路上，今天先把窗打开，让晨光进来。",
      low: "小狐提着灯，陪我走过这一段。先好好吃顿饭，明天再多听懂一句。"
    };
    const description = "这次" + data.name + "预估 " + data.total + " 分，" +
      data.parts.map(part => part.name + " " + part.score).join("、") + "。";
    return {
      title: "我的" + data.name + "成绩卡",
      content: [mood[data.message.tone], description, "个人估分，以正式成绩为准。"].join("\n\n")
    };
  }

  function clearImage() {
    image.hidden = true;
    image.removeAttribute("src");
    imageData = "";
    tempFile = "";
    syncActions();
  }

  async function generateCard(data) {
    const request = ++cardRequest;
    clearImage();
    retryButton.hidden = true;
    status.textContent = "正在生成成绩卡…";
    try {
      const tone = data.message.tone;
      const resources = await Promise.all([loadArt(tone), loadRenderer()]);
      if (request !== cardRequest || !sheet.open) return;
      const result = renderScoreCard(cardTemplates[tone], data, resources[0]);
      if (result.indexOf("data:image/png") !== 0) throw new Error("Card export failed");
      imageData = result;
      image.src = result;
      image.alt = data.name + "成绩卡，笔试预估 " + data.total + " 分";
      image.hidden = false;
      syncActions();
      status.textContent = saveButton.hidden && postButton.hidden ? "可以截屏留存成绩卡。" : "";
    } catch (error) {
      if (request !== cardRequest || !sheet.open) return;
      status.textContent = "成绩卡生成失败，可以再试一次。";
      retryButton.hidden = false;
    }
  }

  async function mediaPath(api) {
    if (tempFile) return tempFile;
    if (methodAvailable(api, "writeTempFile")) {
      try {
        const result = await api.writeTempFile({data: imageData});
        const path = result && result.filePath;
        if (typeof path === "string" && path.indexOf("xhsfile://") === 0) tempFile = path;
      } catch (error) { /* The media APIs also accept an image data URI. */ }
    }
    return tempFile || imageData;
  }

  async function useImage(action) {
    if (pending || !snapshot || !imageData) return;
    const api = miniTool();
    const isSave = action === "save";
    const method = isSave ? saveMethod(api) : "postNote";
    if (!methodAvailable(api, method)) {
      syncActions();
      status.textContent = "当前环境可以预览成绩卡，也可截屏留存。";
      return;
    }
    pending = true;
    syncActions();
    status.textContent = isSave ? "正在保存成绩卡…" : "正在打开笔记编辑页…";
    try {
      const path = await mediaPath(api);
      if (method === "saveMediaToPhotosAlbum") {
        const result = await api.saveMediaToPhotosAlbum({items: [{type: "image", filePath: path}]});
        const item = result && result.results && result.results[0];
        if (!item || item.errCode !== 0) throw item || new Error("Missing album result");
      } else if (isSave) {
        await api.saveImageToPhotosAlbum({filePath: path});
      } else {
        const draft = note(snapshot);
        draft.mediaInfo = {image_resources: [{url: path}]};
        if (clientVersion >= 9430) draft.pageType = "photo_publish";
        await api.postNote(draft);
      }
      status.textContent = isSave ? "成绩卡已存到相册。" : "已返回成绩卡。";
    } catch (error) {
      if (error && (error.errCode === 50202 || error.errCode === 50203)) tempFile = "";
      status.textContent = isSave
        ? (error && error.errCode === 20001 ? "相册权限未开启，可以截屏留存。" : "成绩卡未保存，可以再试一次或截屏留存。")
        : "笔记编辑已取消或暂时不可用，成绩卡还在这里。";
    } finally {
      pending = false;
      syncActions();
    }
  }

  byId("make-card").addEventListener("click", () => {
    if (!lastSnapshot || lastSnapshot.firstMissing || sheet.open) return;
    snapshot = lastSnapshot;
    const draft = note(snapshot);
    byId("note-title").textContent = draft.title;
    byId("note-copy").textContent = draft.content;
    sheet.showModal();
    sheet.scrollTop = 0;
    generateCard(snapshot);
  });
  retryButton.addEventListener("click", () => {
    if (snapshot) generateCard(snapshot);
  });
  sheet.addEventListener("cancel", event => {
    if (pending) event.preventDefault();
  });
  sheet.addEventListener("close", () => {
    if (sheet.open) return;
    ++cardRequest;
    clearImage();
    snapshot = null;
  });
  saveButton.addEventListener("click", () => useImage("save"));
  postButton.addEventListener("click", () => useImage("post"));
  syncActions();
  initPlatform();
})();
