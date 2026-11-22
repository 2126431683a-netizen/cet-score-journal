"use strict";
(function(){
  const size={width:1080,height:1440};
  const sans='"PingFang SC","Microsoft YaHei",-apple-system,sans-serif';
  const serif='Georgia,"Songti SC","STSong","SimSun",serif';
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
  const editions = {
    star:{animal:"巡星之鲸",ink:"#111c37",shade:"#203356",foil:"#dbb66f",light:"#ffebba",paper:"#eee4cf",type:"#303349",cut:28},
    high:{animal:"听松之鹿",ink:"#102f29",shade:"#275345",foil:"#ba9b60",light:"#f5e3aa",paper:"#e9e9d5",type:"#253f34",cut:16},
    close:{animal:"迎曦之隼",ink:"#3c2338",shade:"#663b4b",foil:"#d19a78",light:"#ffdfb2",paper:"#f4e3d4",type:"#583c44",cut:35},
    low:{animal:"提灯之狐",ink:"#193432",shade:"#35504a",foil:"#c69e69",light:"#f7e2ae",paper:"#eee8d5",type:"#354237",cut:23}
  };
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
  function drawCard(data, art) {
    const canvas=document.createElement("canvas");
    canvas.width=size.width; canvas.height=size.height;
    const c=canvas.getContext("2d");
    if(!c)throw new Error("canvas unavailable");
    const tone=data.message.tone, e=editions[tone];
    function paintText(str,x,y,font,color,align,maxWidth){
      c.font=font; c.fillStyle=color; c.textAlign=align||"left";
      c.fillText(str,x,y,maxWidth||1000);
    }
    function line(points,stroke,weight){
      c.beginPath();
      points.forEach((p,i)=>i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));
      c.strokeStyle=stroke; c.lineWidth=weight||2; c.stroke();
    }
    function plate(x,y,w,h,cut,fill,stroke,weight){
      c.beginPath(); c.moveTo(x+cut,y); c.lineTo(x+w-cut,y);
      c.lineTo(x+w,y+cut); c.lineTo(x+w,y+h-cut); c.lineTo(x+w-cut,y+h);
      c.lineTo(x+cut,y+h); c.lineTo(x,y+h-cut); c.lineTo(x,y+cut); c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=weight||2;c.stroke();}
    }
    function diamond(x,y,r,color){
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.fillStyle=color;c.fill();
    }
    function paragraphs(str,x,y,width,leading,font,color){
      c.font=font;let row="";
      for(const ch of str){
        if(row && c.measureText(row+ch).width>width-18 && "，。！？、".indexOf(ch)<0){
          paintText(row,x,y,font,color);row="";y+=leading;
        }
        row+=ch;
      }
      if(row)paintText(row,x,y,font,color);
      return y;
    }
    function gradient(stops){
      const g=c.createLinearGradient(0,0,1080,1440);
      stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
      return g;
    }
    const metal=gradient([e.foil,e.light,"#886c4e",e.light,e.foil]);
    c.fillStyle=e.ink;c.fillRect(0,0,1080,1440);
    plate(12,12,1056,1416,34,e.shade,metal,6);
    plate(24,24,1032,1392,28,e.ink,e.foil,2);
    plate(36,36,1008,1368,25,null,e.foil,1);
    // Emblems engraved into the nameplate of each creature.
    const x=103,y=97;
    plate(x-38,y-38,76,76,21,e.shade,e.foil,2);
    c.save();c.translate(x,y);c.lineCap="round";c.lineJoin="round";
    if(tone==="star"){
      line([[-24,0],[-7,-6],[0,-27],[7,-6],[24,0],[7,6],[0,27],[-7,6],[-24,0]],e.light,3);
      diamond(0,0,6,e.light);
    }else if(tone==="high"){
      [-1,1].forEach(sign=>{
        line([[sign*3,23],[sign*10,9],[sign*20,-4],[sign*20,-22]],e.light,3);
        line([[sign*17,0],[sign*6,-9],[sign*5,-21]],e.light,3);
        line([[sign*20,-8],[sign*28,-16]],e.light,3);
      });
    }else if(tone==="close"){
      line([[-22,22],[-7,-7],[23,-24],[12,0],[-9,10],[-22,22]],e.light,3);
      line([[-15,13],[15,-15]],e.light,2);
    }else{
      line([[-15,-11],[15,-11],[12,18],[0,25],[-12,18],[-15,-11]],e.light,3);
      line([[-9,-12],[-7,-21],[7,-21],[9,-12]],e.light,3);
      diamond(0,4,8,e.light);
    }
    c.restore();
    paintText(cardNames[tone],167,118,"bold 61px "+serif,e.light);
    paintText(data.code,995,85,"bold 37px Georgia,serif",e.light,"right");
    paintText(data.name+"估分卡",995,124,"27px "+sans,e.light,"right");

    const left=57,top=153,w=966,h=584;
    plate(left-5,top-5,w+10,h+10,e.cut+2,metal);
    c.save();plate(left,top,w,h,e.cut);c.clip();
    const scale=Math.max(w/art.naturalWidth,h/art.naturalHeight);
    const sw=art.naturalWidth*scale, sh=art.naturalHeight*scale;
    c.drawImage(art,left+(w-sw)/2,top+(h-sh)/2,sw,sh);
    const fade=c.createLinearGradient(0,top+h-121,0,top+h);
    fade.addColorStop(0,"rgba(8,17,22,0)");fade.addColorStop(1,"rgba(8,17,22,.73)");
    c.fillStyle=fade;c.fillRect(left,top+h-121,w,122);c.restore();
    paintText(e.animal,92,706,"bold 40px "+serif,"#fff2d0");

    // Cut-corner foil and the central jewel join the illustration to the score panel.
    for(const sign of [-1,1]){
      c.save();c.translate(sign<0?56:1024,151);c.scale(sign<0?1:-1,1);
      line([[0,66],[0,25],[25,0],[121,0]],e.light,3);
      line([[8,65],[8,30],[30,8],[84,8]],e.foil,2);diamond(91,8,3,e.light);
      c.restore();
    }
    line([[71,754],[489,754],[509,767],[532,767]],e.foil,2);
    line([[1009,754],[591,754],[571,767],[548,767]],e.foil,2);diamond(540,767,9,e.light);
    paintText("预估总分",83,808,"bold 33px "+sans,e.light);
    paintText(data.total,76,929,"bold 125px Georgia,serif","#fff3d5","left",550);
    paintText("满分 710",989,814,"31px "+sans,e.light,"right");
    const range=data.min===data.max?"参考目标 425 分":"换档参考 "+data.min+"–"+data.max+" 分";
    paintText(range,989,873,"32px "+sans,e.light,"right",404);
    paintText(data.message.reason,989,923,"26px "+sans,"#f4ebd7","right",420);

    plate(56,959,968,369,19,e.paper,e.foil,3);
    const cells=[90,405,721];
    data.parts.forEach((part,i)=>{
      const xx=cells[i];
      if(i)line([[xx-24,985],[xx-24,1102]],"#bcb09a",1.5);
      paintText(part.name,xx,1014,"bold 32px "+sans,e.type);
      paintText(part.score,xx,1068,"bold 51px Georgia,serif",e.type,"left",268);
      paintText(part.source+" · "+part.raw+"/"+part.max,xx,1106,"23px "+sans,e.type,"left",272);
    });
    line([[87,1130],[993,1130]],"#b4a38b",1.5);
    const end=paragraphs(data.message.title,88,1192,908,48,"bold 42px "+serif,e.type);
    paragraphs(data.message.text,89,end+50,903,41,"32px "+sans,e.type);
    paintText("四六级估分手记",78,1377,"26px "+sans,e.light);
    paintText("个人预估 · 以正式成绩为准",1000,1377,"26px "+sans,e.light,"right");
    return canvas.toDataURL("image/png");
  }
  function note(data) {
    const mood={
      star:"今夜收下一尾星鲸。那些反复听过的句子，终于连成一条小小的银河。",
      high:"山鹿在松影尽头回望。我也回头看了一眼，原来自己已经走了这么远。",
      close:"我的卡上是一只等风的晨隼。答案还在路上，今天先把窗打开，让晨光进来。",
      low:"小狐提着灯，陪我走过这一段。先好好吃顿饭，明天再多听懂一句。"
    };
    const title="我的"+data.name+"估分卡 · "+cardNames[data.message.tone];
    const content=[mood[data.message.tone],"这次"+data.name+"预估 "+data.total+" 分，"+data.parts.map(p=>p.name+" "+p.score).join("、")+"。","个人估分，以正式成绩为准。"].join("\n\n");
    return {title,content};
  }
  byId("make-card").addEventListener("click",async ()=>{
    if(!lastSnapshot || lastSnapshot.firstMissing || sheet.open)return;
    const current=lastSnapshot;
    snapshot=current;filePath="";imageData="";img.hidden=true;img.removeAttribute("src");
    const n=note(current);
    byId("card-title").textContent=cardNames[current.message.tone]+" · "+current.name+"估分卡";
    byId("note-title").textContent=n.title;byId("note-copy").textContent=n.content;
    byId("save-card").disabled=true;byId("post-card").disabled=true;
    status.textContent="正在绘制你的卡牌…";sheet.showModal();sheet.scrollTop=0;
    try{
      const art=await loadArt(current.message.tone);
      if(snapshot!==current || !sheet.open)return;
      imageData=drawCard(current,art);img.src=imageData;
      img.alt=current.name+"笔试预估 "+current.total+" 分，"+cardNames[current.message.tone]+"，"+editions[current.message.tone].animal;
      img.hidden=false;status.textContent="";
      byId("save-card").disabled=false;byId("post-card").disabled=false;
    }catch(error){if(snapshot===current)status.textContent="卡面还没画好，请关闭后再打开一次。";}
  });
  async function useImage(action){
    if(pending || !snapshot || !imageData)return;
    const api=mini(),save=action==="save";
    const method=save?"saveImageToPhotosAlbum":"postNote";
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
      if(save){await api.saveImageToPhotosAlbum({filePath:path});status.textContent="成绩卡已存到相册。";}
      else{const n=note(snapshot);await api.postNote({title:n.title,content:n.content,pageType:"photo_publish",mediaInfo:{image_resources:[{url:path}]}});status.textContent="笔记编辑流程已结束。";}
    }catch(err){status.textContent=save?"图片还没有保存。可检查小红书相册权限，或截屏留存。":"写笔记流程已取消或暂时不可用，成绩卡仍在这里。";}
    finally{pending=false;byId("save-card").disabled=false;byId("post-card").disabled=false;sheet.querySelector(".close").disabled=false;}
  }
  sheet.addEventListener("cancel",e=>{if(pending)e.preventDefault();});
  sheet.addEventListener("close",()=>{img.removeAttribute("src");imageData="";filePath="";snapshot=null;});
  byId("save-card").addEventListener("click",()=>useImage("save"));
  byId("post-card").addEventListener("click",()=>useImage("post"));
  initPlatform();
})();
