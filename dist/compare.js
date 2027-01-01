// Mobile-first comparison of official entry records.
const selectedCompare=[];
const maxCompare=5;
const raceLabels=["5000m","10000m","ハーフ"];
let sortCompare=-1;
function normQuery(value){return String(value??"").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[髙]/g,"高").replace(/[﨑]/g,"崎").replace(/\s+/g,"");}
function findCompare(query){
  const q=normQuery(query);if(!q)return [];
  return all.map(r=>{
    const name=normQuery(r.name),reading=normQuery(r.reading);
    const fields=[name,reading,normQuery(r.team),normQuery(r.school),normQuery(r.affiliation),normQuery(familyTerms(r))];
    const tokens=query.trim().split(/\s+/).map(normQuery).filter(Boolean);
    const score=name===q||reading===q?0:name.startsWith(q)||reading.startsWith(q)?1:name.includes(q)||reading.includes(q)?2:fields.some(x=>x.includes(q))||tokens.every(t=>fields.some(x=>x.includes(t)))?3:99;
    return {r,score};
  }).filter(x=>x.score<99).sort((a,b)=>a.score-b.score||a.r.name.localeCompare(b.r.name,"ja")).map(x=>x.r);
}
const rankedPbs=[0,1,2].map(i=>all.map(r=>timeVal(r.pb[i])).filter(Number.isFinite).sort((a,b)=>a-b));
function rankPb(r,i){
  const n=timeVal(r.pb[i]);if(!Number.isFinite(n))return "記録未掲載";
  return (rankedPbs[i].filter(x=>x<n).length+1)+"位 / "+rankedPbs[i].length+"人";
}
function profileCompare(r){
  if(!r)return "";
  const w=watch.find(w=>w[0]===r.name),p=portraits[r.name];
  let best=raceLabels.map((label,i)=>`<div><small>${label}</small><strong>${esc(r.pb[i]||"—")}</strong><small>${rankPb(r,i)}</small></div>`).join("");
  return `<article class="quick-profile" style="--team:${colors[r.t]}"><div class="quick-profile-header"><span class="profile-avatar">${esc(r.name.slice(0,2))}</span><div><div class="quick-team">${esc(r.team)} · ${r.year}年 · ${legLabel(r)}${r.captain?" · 主将":""}</div><h3>${esc(r.name)}</h3><div class="quick-meta">${esc(r.reading)} / ${esc(r.school)}${r.affiliation?" / "+esc(r.affiliation):""}</div></div></div><div class="quick-pb">${best}</div>${w?`<div class="quick-achievements"><b>${esc(w[1])}</b><p>${esc(w[2])}</p><p class="quick-meta">${esc(w[3])}</p>${refs(w.slice(4))}</div>`:'<p class="quick-meta">登録区間・学年・自己ベストは公式登録資料に基づきます。直前の状態は未確認です。</p>'}${careerProfile(r)}${familyProfile(r)}<div class="quick-profile-links">${refs(["entry"])}${p?`<a href="${esc(p[1])}" target="_blank" rel="noopener">写真掲載元</a>`:""}</div></article>`;
}
const queryPlayer=$("query-player"), suggestionBox=$("suggest-player");
function hideSuggestions(){
  suggestionBox.hidden=true;queryPlayer.setAttribute("aria-expanded","false");
}
function showSuggestions(){
  const q=queryPlayer.value;
  if(!normQuery(q)||selectedCompare.length>=maxCompare){hideSuggestions();return;}
  const list=findCompare(q).filter(r=>!selectedCompare.some(x=>x.id===r.id));
  suggestionBox.hidden=false;queryPlayer.setAttribute("aria-expanded","true");
  suggestionBox.innerHTML=list.length?list.slice(0,8).map(r=>`<button type="button" data-select-player="${r.id}"><span class="suggest-name"><strong>${esc(r.name)} </strong><b>＋ 追加</b></span><small>${esc(r.team)}・${r.year}年・${legLabel(r)} / ${esc(r.school)}</small></button>`).join("")+(list.length>8?`<p class="suggest-more">${list.length}件中8件。名前などで絞り込んでください。</p>`:""):'<p class="suggest-more">追加できる選手が見つかりません。</p>';
}
function addPlayer(r){
  if(!r||selectedCompare.some(x=>x.id===r.id)||selectedCompare.length>=maxCompare)return;
  selectedCompare.push(r);queryPlayer.value="";hideSuggestions();renderComparison();
}
function gapText(n,i){
 const sec=(Math.round(n*(i===2?1:100))/(i===2?1:100));
 if(sec>=60){const mins=Math.floor(sec/60),rest=sec-mins*60;return "+"+mins+"分"+(i===2?rest.toFixed(0):rest.toFixed(2))+"秒";}
 return "+"+sec.toFixed(i===2?0:2)+"秒";
}
function renderComparison(){
 const n=selectedCompare.length,full=n===maxCompare;
 renderRecentComparison();
 $("selected-count").textContent=n+" / "+maxCompare+"人";
 $("clear-players").disabled=!n;
 queryPlayer.disabled=full; $("clear-query").disabled=full;
 queryPlayer.placeholder=full?"5人選択済み・解除して追加":"名前・読み仮名・大学・出身校";
 $("quick-examples").hidden=n>0;
 const openIds=new Set([...document.querySelectorAll("#compare-details details[open]")].map(x=>x.dataset.detailId));
 if(!n){
  $("comparison-result").innerHTML='<p class="compare-empty">選手名を入力して、候補をタップすると記録が表示されます。</p>';
  $("compare-details").innerHTML="";return;
 }
 const bests=raceLabels.map((_,i)=>Math.min(...selectedCompare.map(r=>timeVal(r.pb[i]))));
 const knownCounts=raceLabels.map((_,i)=>selectedCompare.filter(r=>Number.isFinite(timeVal(r.pb[i]))).length);
 const sorted=[...selectedCompare];
 if(sortCompare>=0)sorted.sort((a,b)=>timeVal(a.pb[sortCompare])-timeVal(b.pb[sortCompare]));
 const heads=raceLabels.map((label,i)=>`<th scope="col" aria-sort="${sortCompare===i?"ascending":"none"}"><button type="button" data-sort-compare="${i}" class="${sortCompare===i?"sorted":""}" aria-label="${label}の速い順に並び替え">${label}<span aria-hidden="true">${sortCompare===i?"▼":"⇅"}</span></button></th>`).join("");
 const rows=sorted.map(r=>`<tr><th scope="row" class="compare-name"><button type="button" data-show-profile="${r.id}" class="compare-name-link">${esc(r.name)}</button><small>${esc(short(r.team))} ${r.year}年</small><button type="button" data-remove-player="${r.id}" class="remove-player" aria-label="${esc(r.name)}を比較から外す">×</button></th>${raceLabels.map((_,i)=>{
  const v=timeVal(r.pb[i]),known=Number.isFinite(v),diff=known?v-bests[i]:0,best=known&&diff===0&&knownCounts[i]>1;
  return `<td class="${best?"multi-best":""}"><strong>${known?esc(r.pb[i]):"—"}</strong><small>${!known?"未掲載":knownCounts[i]<2?"":best?"最速":gapText(diff,i)}</small></td>`;
 }).join("")}</tr>`).join("");
 $("comparison-result").innerHTML=`<div class="multi-result"><table class="multi-table"><thead><tr><th scope="col"><button type="button" data-sort-compare="-1" class="${sortCompare===-1?"sorted":""}" aria-label="追加順に並び替え">選手</button></th>${heads}</tr></thead><tbody>${rows}</tbody></table><p class="multi-legend">${n===1?"もう1人追加すると比較できます。":"緑＝最速 ／ ＋は最速との差。種目名をタップすると速い順。"}</p></div>`;
 $("compare-details").innerHTML=`<h3 class="detail-heading">選手の詳しい情報</h3>`+selectedCompare.map(r=>`<details class="multi-detail" data-detail-id="${r.id}" ${openIds.has(r.id)?"open":""}><summary><span class="detail-dot" style="background:${colors[r.t]}"></span><strong>${esc(r.name)}</strong><small>${esc(short(r.team))}・${legLabel(r)}</small></summary>${profileCompare(r)}</details>`).join("");
}
queryPlayer.addEventListener("input",showSuggestions);
queryPlayer.addEventListener("compositionend",showSuggestions);
queryPlayer.addEventListener("focus",showSuggestions);
queryPlayer.addEventListener("keydown",e=>{
 if(e.isComposing)return;
 if(e.key==="Enter"){const r=findCompare(queryPlayer.value).find(r=>!selectedCompare.some(x=>x.id===r.id));if(r){e.preventDefault();addPlayer(r);}}
 if(e.key==="Escape")hideSuggestions();
 if(e.key==="ArrowDown"&&!suggestionBox.hidden){e.preventDefault();suggestionBox.querySelector("button")?.focus();}
});
$("clear-query").addEventListener("click",()=>{queryPlayer.value="";hideSuggestions();queryPlayer.focus();});
$("clear-players").addEventListener("click",()=>{selectedCompare.length=0;sortCompare=-1;queryPlayer.value="";hideSuggestions();renderComparison();});
document.addEventListener("click",e=>{
 const group=e.target.closest("[data-family-group]");if(group){const g=familyGroups[+group.dataset.familyGroup];if(g){selectedCompare.length=0;sortCompare=-1;g.members.forEach(m=>addPlayer(all.find(r=>r.name===m.name)));$("quick-search").scrollIntoView({behavior:"smooth",block:"start"});}return;}
 const sel=e.target.closest("[data-select-player]");if(sel){addPlayer(all.find(r=>r.id===sel.dataset.selectPlayer));return;}
 const example=e.target.closest("[data-example]");if(example){selectedCompare.length=0;sortCompare=-1;example.dataset.example.split("|").forEach(name=>addPlayer(findCompare(name)[0]));return;}
 const remove=e.target.closest("[data-remove-player]");if(remove){const pos=selectedCompare.findIndex(r=>r.id===remove.dataset.removePlayer);if(pos>=0)selectedCompare.splice(pos,1);renderComparison();return;}
 const sort=e.target.closest("[data-sort-compare]");if(sort){sortCompare=+sort.dataset.sortCompare;renderComparison();return;}
 const detail=e.target.closest("[data-show-profile]");if(detail){const target=document.querySelector('[data-detail-id="'+detail.dataset.showProfile+'"]');if(target){target.open=true;target.scrollIntoView({behavior:"smooth",block:"start"});}return;}
 const pick=e.target.closest("[data-compare-player]");if(pick){const r=all.find(r=>r.id===pick.dataset.comparePlayer);if(selectedCompare.length>=maxCompare&&!selectedCompare.some(x=>x.id===r.id)){alert("比較は最大5人です。選手を解除してから追加してください。");}else addPlayer(r);$("quick-search").scrollIntoView({behavior:"smooth"});return;}
 if(!e.target.closest("#multi-search"))hideSuggestions();
});
renderComparison();
