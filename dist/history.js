// 画面内の移動を履歴に残し、「戻る」で1つ前の画面（絞り込み・比較中の選手・位置）に戻す。
(()=>{
const fields=["team","leg","year","sort","search","teamRecordSort","teamRecordFilter"],checks=["favOnly","familyOnly"];
const backButton=$("back-button");
let depth=0,timer=0,restoring=false;
const modeButton=id=>document.querySelector("#"+id+" button[aria-pressed='true']")?.id;
function snapshot(){
  return {guide:true,depth,y:scrollY,
    values:Object.fromEntries(fields.map(id=>[id,$(id).value])),
    checks:Object.fromEntries(checks.map(id=>[id,$(id).checked])),
    schoolMode,playerMode,race:modeButton("race-mode"),
    players:selectedCompare.map(r=>r.id),sortCompare,
    open:[...document.querySelectorAll("main details")].map(d=>d.open)};
}
function save(){clearTimeout(timer);if(restoring)return;try{history.replaceState(snapshot(),"");}catch(e){}}
function saveSoon(){clearTimeout(timer);timer=setTimeout(save,400);}
function push(url){depth++;try{history.pushState(snapshot(),"",url);}catch(e){depth--;}backButton.hidden=!depth;saveSoon();}
function restore(s){
  restoring=true;clearTimeout(timer);depth=s.depth;
  fields.forEach(id=>$(id).value=s.values[id]);checks.forEach(id=>$(id).checked=s.checks[id]);
  schoolMode=s.schoolMode;playerMode=s.playerMode;
  for(const [id,m] of [["schoolTabs",schoolMode],["playerTabs",playerMode]])$(id).querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));
  selectedCompare.length=0;s.players.forEach(id=>{const r=all.find(r=>r.id===id);if(r)selectedCompare.push(r);});
  sortCompare=s.sortCompare;queryPlayer.value="";hideSuggestions();
  renderSchools();renderPlayers();renderRoster();renderTeamRecords();renderComparison();
  if(s.race&&modeButton("race-mode")!==s.race)$(s.race).click();
  document.querySelectorAll("main details").forEach((d,i)=>d.open=!!s.open[i]);
  backButton.hidden=!depth;
  scrollTo({top:s.y,behavior:"instant"});
  requestAnimationFrame(()=>{scrollTo({top:s.y,behavior:"instant"});restoring=false;});
}
history.scrollRestoration="manual";
const moves="[data-team],[data-leg],[data-compare-player],[data-show-profile],[data-family-group],[data-record-team],[data-example],[data-select-player],a[href^='#']";
// 移動する前の状態を記録してから、各ボタンの処理のあとに新しい履歴を作る。
addEventListener("click",e=>{
  const move=e.target.closest?.(moves);if(!move||e.target.closest("[data-fav]")||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const id=move.dataset.comparePlayer;
  if(id&&selectedCompare.length>=maxCompare&&!selectedCompare.some(r=>r.id===id))return;
  save();
  const hash=move.matches("a[href^='#']")?move.getAttribute("href"):null;
  if(hash){e.preventDefault();document.querySelector(hash)?.scrollIntoView({behavior:"smooth"});}
  setTimeout(()=>push(hash||location.pathname+location.search),0);
},true);
addEventListener("popstate",e=>{if(e.state?.guide)restore(e.state);});
addEventListener("scroll",()=>{if(!restoring)saveSoon();},{passive:true});
document.addEventListener("change",saveSoon);document.addEventListener("input",saveSoon);document.addEventListener("click",saveSoon);
addEventListener("pagehide",save);
backButton.addEventListener("click",()=>history.back());
if(history.state?.guide)restore(history.state);else save();
})();
