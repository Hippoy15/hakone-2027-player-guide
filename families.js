// Relationships verified in published sporting interviews/reports. No inferred relationships.
const familyGroups = [
 {name:"新妻3兄弟",type:"3兄弟・双子",note:"玲旺は神奈川大の4年生。遼己と昂己は双子で、早稲田大と神奈川大の2校から3人がそろって登録されています。",
  members:[{name:"新妻玲旺",role:"長兄"},{name:"新妻遼己",role:"双子の兄"},{name:"新妻昂己",role:"双子の弟"}],
  sources:[["文化放送・大会展望","https://www.joqr.co.jp/news/article/188395/"],["日刊スポーツ・3兄弟","https://www.nikkansports.com/sports/athletics/news/202612120001652.html"]]},
 {name:"平松兄弟",type:"双子",note:"専修大の龍青は4区登録。青学の享祐は補欠登録で、当日変更によっては同区間で対決する可能性があります。",
  members:[{name:"平松龍青",role:"双子の兄"},{name:"平松享祐",role:"双子の弟"}],
  sources:[["日刊スポーツ・兄弟の紹介","https://www.nikkansports.com/premium/sports/news/202610230000002.html"],["日刊スポーツ・4区展望","https://www.nikkansports.com/sports/athletics/news/202612310001215.html"]]},
 {name:"山口兄弟",type:"双子",note:"ともに日本大4年。2025年の全日本大学駅伝では彰太から聡太へタスキをつなぎました。",
  members:[{name:"山口彰太",role:"双子の兄"},{name:"山口聡太",role:"双子の弟"}],
  sources:[["文化放送・大会展望","https://www.joqr.co.jp/news/article/188395/"]]},
 {name:"松山兄弟",type:"双子",note:"ともに東海大2年。2026年の全日本大学駅伝では4区の優太から5区の唯人へタスキをつなぎました。",
  members:[{name:"松山優太",role:"双子の兄"},{name:"松山唯人",role:"双子の弟"}],
  sources:[["文化放送・大会展望","https://www.joqr.co.jp/news/article/188395/"],["日刊スポーツ・松山兄弟","https://www.nikkansports.com/sports/athletics/news/202612190000124.html"]]},
 {name:"黒田兄弟",type:"兄弟・OB",note:"兄の朝日は青学OBで、前回大会5区の区間記録保持者。弟の然は今大会の登録選手です。",
  members:[{name:"黒田朝日",role:"兄",outside:"青学OB・GMO（今大会対象外）"},{name:"黒田然",role:"弟"}],
  sources:[["日刊スポーツ・黒田然","https://www.nikkansports.com/premium/sports/news/202610230001712.html"],["瀬戸内海放送・黒田兄弟","https://news.ksb.co.jp/article/16274826"]]}
];
const familyByName=new Map(familyGroups.flatMap(g=>g.members.map(m=>[m.name,g])));
function familyInfo(r){return familyByName.get(r.name);}
function familyTerms(r){const g=familyInfo(r);return g?[g.name,"兄弟",g.members.find(m=>m.name===r.name).role,...g.members.map(m=>m.name)].join(" "):"";}
function familyBadge(r){const g=familyInfo(r);if(!g)return "";const m=g.members.find(m=>m.name===r.name);return `<span class="family-badge">${esc(m.role)}</span>`;}
function familySource(g){return g.sources.map(([label,url])=>`<a class="source-ref" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`).join("");}
function familyMembers(g,current){
 return g.members.map(m=>{
  const r=all.find(r=>r.name===m.name);
  if(m.name===current)return "";
  return `<div class="family-member"><div><span class="family-role">${esc(m.role)}</span> <strong>${esc(m.name)}</strong><small>${r?esc(r.team)+"・"+r.year+"年・"+legLabel(r):esc(m.outside||"今大会対象外")}</small></div>${r?`<button type="button" data-compare-player="${r.id}" class="family-add">比較に追加</button>`:""}</div>`;
 }).join("");
}
function familyProfile(r){const g=familyInfo(r);return g?`<div class="family-profile"><h4>${esc(g.name)} ${familyBadge(r)}</h4>${familyMembers(g,r.name)}<p>${esc(g.note)}</p><div>${familySource(g)}</div></div>`:"";}
function renderFamilies(){
 const target=document.getElementById("familyGrid");
 target.innerHTML=familyGroups.map((g,i)=>`<article class="family-card"><div class="family-heading"><h3>${esc(g.name)}</h3><span class="family-badge">${esc(g.type)}</span></div>${familyMembers(g)}<p>${esc(g.note)}</p><div>${familySource(g)}</div>${g.members.filter(m=>!m.outside).length>1?`<button type="button" class="family-compare" data-family-group="${i}">この兄弟のタイムを比較（選択入替）</button>`:""}</article>`).join("");
}
