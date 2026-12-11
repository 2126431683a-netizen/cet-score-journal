"use strict";
(function(){
  const sheet=byId("card-sheet"), img=byId("card-image"), status=byId("card-status");
  let snapshot=null, imageData="", filePath="", pending=false, clientVersion=0;
  function version(options){
    const n=options && options.miniToolEnv && Number(options.miniToolEnv.buildVersion);
    return Number.isFinite(n)&&n>0?Math.floor(n/1000):0;
  }
  function mini(){return window.xhs && window.xhs.miniTool;}
  function reserveTop(info){
    if(!info)return;
    const buttons=info.menuButtons||{};
    const valid=r=>r && r.height>0 && r.width>0 && Number.isFinite(r.bottom);
    const rects=valid(buttons.capsule)?[buttons.capsule]:[buttons.back,buttons.me,buttons.share];
    const safe=Number(info.safeArea && info.safeArea.top)||0;
    const top=rects.reduce((y,r)=>valid(r)?Math.max(y,r.bottom):y,safe);
    document.documentElement.style.setProperty("--top",Math.max(0,top)+"px");
  }
  async function initPlatform(){
    const api=mini(); let opts=window.xhs && window.xhs.launchOptions;
    reserveTop(opts && opts.miniToolEnv && opts.miniToolEnv.windowInfo);
    if(!version(opts) && api && typeof api.getLaunchOptions==="function"){
      try{opts=await api.getLaunchOptions();}catch(error){opts=null;}
    }
    clientVersion=version(opts);
    async function layout(){
      if(clientVersion>=9490 && api && typeof api.getWindowInfo==="function"){
        try{reserveTop(await api.getWindowInfo());}catch(error){ /* Keep the launch snapshot. */ }
      }
    }
    await layout();
    let timer;
    window.addEventListener("resize",()=>{clearTimeout(timer);timer=setTimeout(layout,160);});
  }
  // The standalone HTML supplies embedded art. The mini tool loads only the selected local JPEG.
  function loadArt(tone) {
    const embedded = byId("art-"+tone);
    return new Promise((resolve,reject)=>{
      const art=new Image();
      art.onload=()=>resolve(art);
      art.onerror=()=>reject(new Error("illustration unavailable"));
      art.src=embedded ? embedded.textContent : "./art/"+tone+".jpg";
    });
  }
  function note(data) {
    const mood={
      star:"今夜收下一尾星鲸。那些反复听过的句子，终于连成一条小小的银河。",
      high:"山鹿在松影尽头回望。我也回头看了一眼，原来自己已经走了这么远。",
      close:"我的卡上是一只等风的晨隼。答案还在路上，今天先把窗打开，让晨光进来。",
      low:"小狐提着灯，陪我走过这一段。先好好吃顿饭，明天再多听懂一句。"
    };
    const title="我的"+data.name+"成绩卡";
    const content=[mood[data.message.tone],"这次"+data.name+"预估 "+data.total+" 分，"+data.parts.map(p=>p.name+" "+p.score).join("、")+"。","个人估分，以正式成绩为准。"].join("\n\n");
    return {title,content};
  }
  byId("make-card").addEventListener("click",async ()=>{
    if(!lastSnapshot || lastSnapshot.firstMissing || sheet.open)return;
    const current=lastSnapshot;
    const template=cardTemplates[current.message.tone];
    snapshot=current;filePath="";imageData="";img.hidden=true;img.removeAttribute("src");
    const n=note(current);
    byId("card-title").textContent="成绩卡";
    byId("note-title").textContent=n.title;byId("note-copy").textContent=n.content;
    byId("save-card").disabled=true;byId("post-card").disabled=true;
    status.textContent="正在生成成绩卡…";sheet.showModal();sheet.scrollTop=0;
    try{
      const art=await loadArt(current.message.tone);
      if(snapshot!==current || !sheet.open)return;
      imageData=renderScoreCard(template,current,art);img.src=imageData;
      img.alt=current.name+"成绩卡，笔试预估 "+current.total+" 分";
      img.hidden=false;status.textContent="";
      byId("save-card").disabled=false;byId("post-card").disabled=false;
    }catch(error){if(snapshot===current)status.textContent="成绩卡未生成，请关闭后重试。";}
  });
  async function useImage(action){
    if(pending || !snapshot || !imageData)return;
    const api=mini(),save=action==="save";
    const unified=Boolean(save && api && clientVersion>=9560 && typeof api.saveMediaToPhotosAlbum==="function");
    const method=save?(unified?"saveMediaToPhotosAlbum":"saveImageToPhotosAlbum"):"postNote";
    if(!api || typeof api[method]!=="function" || (save && clientVersion<9420)){
      status.textContent=save?"当前环境未提供相册保存，可以截屏留存这张卡。":"请在支持图文笔记的小红书客户端打开。";return;
    }
    pending=true;byId("save-card").disabled=true;byId("post-card").disabled=true;
    sheet.querySelector(".close").disabled=true;
    status.textContent=save?"正在保存成绩卡…":"正在打开笔记编辑页…";
    try{
      if(!filePath && typeof api.writeTempFile==="function"){
        const tmp=await api.writeTempFile({data:imageData});filePath=tmp && tmp.filePath || "";
      }
      const path=filePath||imageData;
      if(save){
        if(unified){
          const result=await api.saveMediaToPhotosAlbum({items:[{type:"image",filePath:path}]});
          if(!result || !result.results || !result.results[0] || result.results[0].errCode!==0)throw new Error("image was not saved");
        }else{
          await api.saveImageToPhotosAlbum({filePath:path});
        }
        status.textContent="成绩卡已存到相册。";
      }else{
        const n=note(snapshot);
        const options={title:n.title,content:n.content,mediaInfo:{image_resources:[{url:path}]}};
        if(clientVersion>=9430)options.pageType="photo_publish";
        await api.postNote(options);
        status.textContent="笔记编辑流程已结束。";
      }
    }catch(err){status.textContent=save?"图片还没有保存。可检查小红书相册权限，或截屏留存。":"写笔记流程已取消或暂时不可用，成绩卡仍在这里。";}
    finally{pending=false;byId("save-card").disabled=false;byId("post-card").disabled=false;sheet.querySelector(".close").disabled=false;}
  }
  sheet.addEventListener("cancel",e=>{if(pending)e.preventDefault();});
  sheet.addEventListener("close",()=>{img.removeAttribute("src");imageData="";filePath="";snapshot=null;});
  byId("save-card").addEventListener("click",()=>useImage("save"));
  byId("post-card").addEventListener("click",()=>useImage("post"));
  initPlatform();
})();
