"use strict";
// Transcribed in the same descending order as the reference, including its zero-score rows.
const four = {
  son:     [249,229,224,218,213,208,203,198,192,187,182,177,172,166,161,156,151,146,140,135,130,125,120,114,109,104,99,94,88,86,86,86,86,86,86,86],
  granny:  [249,229,224,220,215,210,205,200,196,191,186,181,176,172,167,162,157,152,148,143,138,133,128,124,119,114,109,104,100,95,90,87,87,87,87,87],
  disgust: [249,235,231,227,222,218,214,209,205,201,196,192,188,183,179,175,170,166,162,157,153,149,144,140,136,131,127,123,118,114,110,105,101,97,92,88],
  organic: [249,236,231,227,222,217,212,207,203,198,193,188,183,179,174,169,164,159,155,150,145,140,135,131,126,121,116,111,107,102,97,92,87,83,81,81],
  music:   [249,231,227,222,218,213,209,204,200,195,191,186,182,177,173,168,164,159,155,150,146,141,137,132,128,123,119,114,110,105,101,96,92,87,83,81],
  write:   [212,207,202,198,193,188,183,178,174,169,164,159,154,150,145,140,135,130,126,121,116,111,106,102,97,92,87,82,78,73,68]
};
const six = {
  anniversary:[249,244,238,232,226,220,214,209,203,197,191,185,179,173,167,162,156,150,144,138,132,126,121,115,109,103,97,91,85,80,74,68,62,56,50,44],
  career:     [249,229,223,218,212,207,201,195,190,184,179,173,168,162,156,151,145,140,134,129,123,117,112,106,101,95,90,84,78,73,67,62,56,51,45,45],
  africa:     [249,248,248,248,244,237,230,223,216,209,202,194,187,180,173,166,159,152,145,138,131,124,117,110,103,96,89,82,75,68,61,54,47,45,45,45],
  g20:        [249,248,246,239,233,226,220,213,207,200,194,187,181,174,167,161,154,148,141,135,128,122,115,109,102,95,88,82,75,69,62,56,49,45,45,45],
  discipline: [249,245,238,231,225,218,211,204,197,190,183,176,169,162,155,148,141,134,127,120,113,107,100,93,86,79,72,65,58,51,45,45,45,45,45,45],
  write:      [212,206,200,194,188,182,176,170,164,158,152,146,140,134,128,122,116,110,104,98,92,86,80,74,68,62,56,50,44,38,32]
};
const exams = {
  cet4:{name:"四级", listen:{"儿子":four.son,"老奶":four.granny},
    read:{"disgust":four.disgust,"有机":four.organic,"♫ 音乐":four.music},write:{"写译":four.write}},
  cet6:{name:"六级", listen:{"纪念日":six.anniversary,"career":six.career},
    read:{"非洲":six.africa,"G20":six.g20,"自律":six.discipline},write:{"写译":six.write}}
};
const sections = [
  {key:"listen", items:[
    {id:"listen-first", label:"听力前 15 题", hint:"第 1–15 题 · 每题 1 小分", max:15, weight:1},
    {id:"listen-last", label:"听力后 10 题", hint:"第 16–25 题 · 每题 2 小分", max:10, weight:2}
  ]},
  {key:"read", items:[
    {id:"words", label:"选词填空", hint:"第 26–35 题 · 每题 0.5 小分", max:10, weight:0.5},
    {id:"matching", label:"段落匹配", hint:"第 36–45 题 · 每题 1 小分", max:10, weight:1},
    {id:"reading", label:"仔细阅读", hint:"第 46–55 题 · 每题 2 小分", max:10, weight:2}
  ]},
  {key:"write", items:[
    {id:"essay", label:"作文", hint:"预估小分 · 0–15", max:15, weight:1},
    {id:"translation", label:"翻译", hint:"预估小分 · 0–15", max:15, weight:1}
  ]}
];

const byId = id => document.getElementById(id);
const fmt = n => Number(n.toFixed(2)).toString();
const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const levels = ["偏易","中等","偏难"];
const names = {listen:"听力",read:"阅读",write:"写译"};
const subjects = Object.keys(names);
function blankDraft() {
  return {level:{listen:1,read:1}, papers:{listen:"",read:""}, quiz:{listen:null,read:null}, inputs:{}, tab:"listen"};
}
const drafts = {cet4:blankDraft(),cet6:blankDraft()};
let exam = "cet4";
let draft = drafts[exam];
let active = "listen";
let assessing = "listen";
let answers = [];
let lastSnapshot;
const descriptions = {
  listen:["语速平稳，多数答案能从原话里听出来。","语速自然，需要跟上转折并识别同义表达。","连读较多、信息密集，需要排除干扰并推断。"],
  read:["关键词醒目，多数题能直接定位原句。","需要识别改写，并联系相邻句子判断。","定位线索分散，多个选项相近，需要跨段推断。"]
};
const questions = {
  listen:[
    ["整体语速和连读程度？",["慢且清晰","略有连读","自然连读","快且连读多"]],
    ["关键信息怎样出现？",["直接重复","顺序交代","夹有转折","密集切换"]],
    ["从录音到正确选项，需要几步？",["原词对应","简单换词","转述筛选","多步推断"]]
  ],
  read:[
    ["答案线索分布在哪里？",["原句显眼","同段易找","需跨句找","散在多段"]],
    ["选项与原文的表达有多接近？",["原词复现","简单替换","同义改写","抽象概括"]],
    ["排除干扰项时需要做什么？",["直接排除","核对细节","区分近义","综合推断"]]
  ]
};
const notes = {
  listen:"前 15 题每题 1 小分，后 10 题每题 2 小分，满分 35 小分。",
  read:"选词填空每题 0.5 小分，段落匹配每题 1 小分，仔细阅读每题 2 小分，满分 35 小分。",
  write:"作文和翻译各按 0–15 小分自评，相加后查本级写译表，满分 212 分。"
};
function convert(points, column) {
  const last = column.length - 1;
  const low = Math.floor(points), high = Math.ceil(points);
  return column[last - low] + (points - low) * (column[last - high] - column[last - low]);
}
function groupButtons(labels, className, chosen) {
  return labels.map((label,i) => '<button type="button" class="' + className + '" data-choice="' + i +
    '" aria-pressed="' + (i === chosen) + '">' + label + '</button>').join("");
}
function syncButtons(group, selectedIndex) {
  for (const button of group.querySelectorAll("[data-choice]")) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.choice) === selectedIndex));
  }
}

function bindPanels() {
  for (const [i,section] of sections.entries()) {
    const key=section.key;
    byId("tab-"+key).addEventListener("click",()=>switchPanel(key));
    for(const item of section.items){
      const input=byId(item.id);
      input.addEventListener("input",update);
      input.closest(".stepper").addEventListener("click",event=>{
        const button=event.target.closest("[data-delta]");
        if(!button)return;
        const base=Number.isFinite(input.valueAsNumber)?input.valueAsNumber:0;
        let value=base + Number(button.dataset.delta)*(key==="write"?0.5:1);
        if(key!=="write")value=Math.round(value);
        input.value=fmt(Math.max(0,Math.min(item.max,value))); update();
      });
    }
    if(key!=="write"){
      byId("paper-"+key).addEventListener("change",event=>{ draft.papers[key]=event.target.value; update(); });
      byId("levels-"+key).addEventListener("click",event=>{
        const choice=event.target.closest("[data-choice]");
        if(!choice)return;
        draft.level[key]=Number(choice.dataset.choice); draft.quiz[key]=null; update();
      });
      byId("guide-"+key).addEventListener("click",()=>openAssessment(key));
    }
    byId("next-"+key).addEventListener("click",()=>i<2?switchPanel(subjects[i+1],true):finish());
  }
}
function switchPanel(key, focusTab = false) {
  active = key;
  draft.tab = key;
  for (const subject of subjects) {
    const current = key === subject;
    const tab = byId("tab-" + subject);
    tab.setAttribute("aria-selected",String(current));
    tab.tabIndex = current ? 0 : -1;
    byId("panel-" + subject).hidden = !current;
  }
  if (focusTab) byId("tab-" + key).focus();
}
function readEntry(item, subjective) {
  const input = byId(item.id), n = input.valueAsNumber;
  let error = "";
  if (input.validity.badInput) error = "请输入数字";
  else if (input.value !== "" && (!Number.isFinite(n) || n < 0 || n > item.max || (!subjective && !Number.isInteger(n)))) {
    error = "请输入 0–" + item.max + (subjective ? " 之间的小分" : " 的整数题数");
  }
  input.setAttribute("aria-invalid",String(Boolean(error)));
  if (byId(item.id + "-error").textContent !== error) byId(item.id + "-error").textContent = error;
  const field = input.closest(".field");
  field.classList.toggle("invalid",Boolean(error));
  field.querySelector('[data-delta="-1"]').disabled = n === 0;
  field.querySelector('[data-delta="1"]').disabled = n === item.max;
  return error || input.value === "" ? null : n;
}
function estimateSection(key, raw) {
  const bank = exams[exam][key];
  const paper = key === "write" ? "写译" : draft.papers[key];
  if (paper) {
    const score = convert(raw,bank[paper]);
    return {score, min:score, max:score};
  }
  const scores = Object.values(bank).map(column => convert(raw,column)).sort((a,b) => a-b);
  const mid = (scores[Math.floor((scores.length-1)/2)] + scores[Math.floor(scores.length/2)]) / 2;
  const min = scores[0], max = scores[scores.length-1];
  return {score:[min,mid,max][draft.level[key]],min,max};
}
const target = 425;
const cardNames = {star:"星河有信",high:"青山来贺",close:"一线晨光",low:"慢慢有春"};
function resultFeedback(total, low, high) {
  const near = total >= 415 && total <= 435;
  const crosses = low < target && high >= target;
  if (near || crosses) {
    const reason = near ? "总分在 415–435 分之间" : "换档范围跨过 425 分";
    let title = "风已转向，天正在亮。";
    if (total === target) title = "恰好 425，晨光落在翅尖。";
    else if (total > target) title = "估分越过了 425，先为自己高兴。";
    return {tone:"close",mark:"☆",reason,title,text:"晨隼在风里多停了一会儿。分数揭晓之前，你也可以从容等一场天亮。"};
  }
  if (total >= 550) return {tone:"star",mark:"✦",reason:"估分达到 550 分",title:"恭喜，今夜星河为你回信。",text:"把这片星光收下吧。你曾一遍遍听懂的句子，如今像星鲸背上的光，连成了一条银河。"};
  if (total > 435) return {tone:"high",mark:"✓",reason:"估分高于 435、低于 550 分",title:"恭喜，山的这一程，你走到了。",text:"山鹿在松影尽头停下，等你看一眼来路。原来走过的每一步，都算数。"};
  return {tone:"low",mark:"♡",reason:"估分低于 415，换档也未到 425",title:"慢一点，林间还有一盏灯。",text:"小狐把灯留在岔路口。今天先歇一歇，下次多听懂一句，就再往前走一步。"};
}
function updateFeedback(complete,total,minimum,maximum) {
  const box = byId("feedback");
  box.hidden = !complete;
  if (!complete) return;
  const message = resultFeedback(Number(fmt(total)),Number(fmt(minimum)),Number(fmt(maximum)));
  box.dataset.tone = message.tone;
  byId("feedback-mark").textContent = message.mark;
  byId("feedback-title").textContent = message.title;
  const gap = Number(fmt(total - target));
  let distance = "估分刚好到 425。";
  if (gap > 0) distance = "估分超过 425 目标 " + fmt(gap) + " 分。";
  if (gap < 0) distance = "离 425 目标还差 " + fmt(-gap) + " 分。";
  const closings = {star:"这一程，值得庆祝。",high:"回头看看，走过的路已经很长。",close:"留一点余地，等正式成绩揭晓。",low:"先给自己一点休息的时间。"};
  byId("feedback-text").textContent = distance + closings[message.tone];
}
function update() {
  let filled = 0, total = 0, minimum = 0, maximum = 0;
  let firstMissing = null;
  const parts = [];
  for (const {key,items} of sections) {
    const write = key === "write";
    if (!write) {
      const exact = Boolean(draft.papers[key]);
      const group = byId("levels-" + key);
      group.hidden = exact;
      byId("guide-" + key).hidden = exact;
      syncButtons(group,draft.level[key]);
      const note = exact ? "按「" + draft.papers[key] + "」卷的原表赋分。" :
        (draft.quiz[key] ? "小测建议 · " : "") + descriptions[key][draft.level[key]];
      byId(key + "-note").textContent = note;
    }
    let raw = 0, count = 0;
    for (const item of items) {
      const value = readEntry(item,write);
      if (value === null) { if (!firstMissing) firstMissing = {key,id:item.id}; }
      else { raw += value * item.weight; count++; }
    }
    const ready = count === items.length;
    const estimate = ready ? estimateSection(key,raw) : {score:0,min:0,max:0};
    total += estimate.score;
    minimum += estimate.min;
    maximum += estimate.max;
    filled += count;
    const display = ready ? fmt(estimate.score) : "—";
    parts.push({name:names[key],score:display,raw:fmt(raw),max:write?30:35,source:write?"作文与翻译自评":(draft.papers[key]||levels[draft.level[key]]+"档")});
    byId(key + "-score").textContent = display;
    byId(key + "-subtotal").textContent = display;
    byId(key + "-raw").textContent = "小分 " + (ready ? fmt(raw) : "—") + " / " + (write ? 30 : 35);
    byId("panel-" + key).querySelector(".skip-status").hidden = true;
  }
  const complete = !firstMissing;
  const result = complete ? fmt(total) : "—";
  const progress = "已填 " + filled + " / 7 项";
  byId("total").textContent = result;
  byId("progress").textContent = progress;
  byId("mobile-value").textContent = result;
  byId("mobile-note").textContent = complete ? "查看分项" : progress;
  byId("score-hint").textContent = complete
    ? (fmt(minimum) === fmt(maximum) ? "参考目标 425 分" : "换档参考 " + fmt(minimum) + "–" + fmt(maximum) + " 分")
    : "填完三项，即可估总分、生成成绩卡。";
  updateFeedback(complete,total,minimum,maximum);
  byId("make-card").hidden = !complete;
  lastSnapshot = {firstMissing,parts,total:result,name:exams[exam].name,code:exam==="cet4"?"CET-4":"CET-6",min:fmt(minimum),max:fmt(maximum),message:complete?resultFeedback(Number(result),Number(fmt(minimum)),Number(fmt(maximum))):null};
}
function showScore() {
  byId("score-title").focus({preventScroll:true});
  byId("scorecard").scrollIntoView({block:"start"});
}
function finish() {
  const missing = lastSnapshot.firstMissing;
  if (!missing) return showScore();
  switchPanel(missing.key);
  const status = byId("panel-" + missing.key).querySelector(".skip-status");
  status.hidden = false;
  status.textContent = "请补全有效的题数或小分，以便计算总分。";
  byId(missing.id).focus();
}
function proposedLevel() {
  if (answers.some(choice => choice === null)) return null;
  const mean = answers.reduce((sum,value) => sum + value,0) / answers.length;
  return Math.round(mean * (levels.length - 1) / 3);
}
function displayAdvice() {
  const level = proposedLevel();
  byId("advice").textContent = level === null ? "已选 " + answers.filter(x => x !== null).length + " / 3 项" :
    "建议选「" + levels[level] + "」。三项特征等权，取最接近的档位。";
  byId("apply-level").disabled = level === null;
}
function openAssessment(key) {
  assessing = key;
  answers = draft.quiz[key] ? [...draft.quiz[key]] : [null,null,null];
  byId("guide-title").textContent = names[key] + "难度判断";
  const parent = byId("questions");
  parent.textContent = "";
  questions[key].forEach(([question,options],i) => {
    const group = document.createElement("fieldset");
    group.className = "question";
    group.innerHTML = "<legend>" + question + '</legend><div class="rubric-options">' + groupButtons(options,"rubric-option",answers[i]) + "</div>";
    group.addEventListener("click",event => {
      const option = event.target.closest("[data-choice]");
      if (!option) return;
      answers[i] = Number(option.dataset.choice);
      syncButtons(group,answers[i]);
      displayAdvice();
    });
    parent.append(group);
  });
  displayAdvice();
  byId("guide").showModal();
}
function renderBank(key) {
  syncButtons(byId("bank-tabs"),subjects.indexOf(key));
  byId("table-title").textContent = exams[exam].name + "赋分说明";
  byId("bank-note").textContent = notes[key] + (key === "write" ? "" : " 记得真题主题时，可直接选择对应卷名。");
  const cols = Object.values(exams[exam][key]);
  const labels = Object.keys(exams[exam][key]);
  const max = cols[0].length - 1;
  let rows = "";
  for (let raw = max; raw >= 0; raw--) {
    rows += '<tr><th scope="row">' + raw + "</th>" + cols.map(col => "<td>" + col[max-raw] + "</td>").join("") + "</tr>";
  }
  byId("bank-table").innerHTML = '<thead><tr><th scope="col">小分</th>' + labels.map(label => '<th scope="col">' + label + "</th>").join("") + "</tr></thead><tbody>" + rows + "</tbody>";
}
function loadExam(next) {
  exam = next;
  draft = drafts[exam];
  document.documentElement.dataset.exam = exam;
  for (const code of Object.keys(exams)) byId(code).setAttribute("aria-pressed",String(exam === code));
  byId("score-title").textContent = exams[exam].name + "预估总分";
  for (const {key,items} of sections) {
    for (const item of items) byId(item.id).value = draft.inputs[item.id] || "";
    if (key === "write") continue;
    const select = byId("paper-" + key);
    select.textContent = "";
    select.appendChild(new Option("按难度估算",""));
    const group = document.createElement("optgroup");
    group.label = "按真题卷名";
    for (const title of Object.keys(exams[exam][key])) group.append(new Option(title + "卷",title));
    select.append(group);
    select.value = draft.papers[key];
  }
  switchPanel(draft.tab);
  update();
}
bindPanels();
for (const code of Object.keys(exams)) {
  byId(code).addEventListener("click",() => {
    if (code === exam) return;
    for (const {items} of sections) for (const item of items) draft.inputs[item.id] = byId(item.id).value;
    loadExam(code);
  });
}
loadExam(exam);
byId("tabs").addEventListener("keydown",event => {
  const index = subjects.indexOf(active);
  const destinations = {ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2};
  if (!(event.key in destinations)) return;
  event.preventDefault();
  switchPanel(subjects[destinations[event.key]],true);
});
byId("apply-level").addEventListener("click",() => {
  const level = proposedLevel();
  if (level === null) return;
  draft.level[assessing] = level;
  draft.quiz[assessing] = [...answers];
  byId("guide").close();
  update();
});
byId("bank-tabs").innerHTML = groupButtons(subjects.map(key => names[key]),"bank-tab",0);
byId("bank-tabs").addEventListener("click",event => {
  const button = event.target.closest("[data-choice]");
  if (button) renderBank(subjects[Number(button.dataset.choice)]);
});
byId("open-table").addEventListener("click",() => {
  renderBank(active);
  byId("table-details").open = false;
  byId("lookup").showModal();
});
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").addEventListener("click",() => dialog.close());
}
byId("mobile-summary").addEventListener("click",showScore);
if ("IntersectionObserver" in window) {
const observer = new IntersectionObserver(([entry]) => {
  byId("mobile-summary").hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
});
observer.observe(byId("scorecard"));
}
