/* 돌이전쟁: 카드 — deterministic state-driven rules engine */
(() => {
"use strict";

const C=[
["새싹","풀",40,5,1,"아군 1명의 체력 2 회복",0],["덩굴","풀",20,7,2,"적 1명의 다음 공격 피해 50% 감소",4],["네잎클로버","풀",15,6,2,"아군 1명이 다음에 받는 피해 3 감소",3],["민들레","풀",25,6,2,"아군 1명의 다음 공격 피해 +5",4],["나무","풀",15,20,4,"자신이 다음에 받는 피해 -7",4],["풀잎","풀",35,4,1,"자신 또는 아군 1명 HP +1",1],["꽃","풀",20,7,2,"모든 아군 HP +1",4],["선인장","풀",15,12,3,"자신에게 피해를 준 적에게 3 피해",3],["버섯","풀",20,8,3,"처치될 때 모든 적에게 2 피해",5],["거대한 나무","풀",5,30,5,"3턴 동안 모든 아군 받는 피해 -2",10],
["눈사람","얼음",30,10,3,"모든 적 1 피해 + 1턴 피해량 20% 감소",3],["얼음골렘","얼음",15,15,4,"적 1명의 공격력 2턴 -3",5],["눈폭풍","얼음",10,8,3,"모든 적 2 피해",4],["얼음벽","얼음",15,20,4,"아군 1명이 다음 받는 피해 완전 무효",7],["빙결정","얼음",15,7,3,"적 1명이 다음 자신의 차례에 공격 불가",4],["눈덩이","얼음",30,5,1,"적 1명 3 피해",2],["펭귄","얼음",20,8,2,"적 1명의 다음 공격 피해 -5",3],["빙하","얼음",8,25,5,"모든 적의 다음 공격 피해 -3",7],["서리","얼음",20,6,2,"적 1명의 피해량 2턴 20% 감소",5],["얼음결정","얼음",10,10,4,"적 1명 1턴 행동 불가",6],
["불씨","불",25,6,2,"적 1명 2 피해 + 2턴 화상 1",4],["화산석","불",10,12,4,"자신 HP 3 소모 → 적 1명 7 피해",5],["불꽃","불",30,5,1,"적 1명 3 피해",2],["횃불","불",20,8,2,"적 1명 2 피해 + 3턴 화상",4],["화염구","불",15,7,3,"적 1명 8 피해",5],["용암","불",10,15,4,"적 5 피해 + 2턴 화상 2",6],["불도마뱀","불",15,12,3,"HP 절반 이하라면 공격 피해 +2",3],["태양","불",5,25,5,"모든 아군 다음 공격 +5",9],["운석","불",5,10,5,"모든 적 5 피해",10],
["바위","땅",30,15,2,"자신이 다음 받는 피해 -5",3],["골렘","땅",10,25,5,"다음 공격 2배, 이후 2턴 공격 불가",7],["자갈","땅",40,5,1,"적 1명 2 피해",1],["돌벽","땅",20,20,3,"자신이 다음 받는 피해 -8",4],["석상","땅",10,20,4,"2턴 동안 받는 피해 50% 감소",7],["바위산","땅",5,35,5,"받는 첫 번째 피해 완전 무효",8],["광부","땅",15,10,3,"아이템 1개 획득",5],["보석","땅",10,8,4,"다음 자신이 받는 피해 0",6],["땅곰","땅",15,18,3,"적 1명 6 피해",4],
["깃털","바람",25,5,1,"즉시 추가 행동 1회",8],["회오리","바람",10,8,3,"적 1명 현재 HP 2 감소 후 덱으로 반환",6],["바람","바람",35,5,1,"적의 다음 공격 대상을 무작위 변경",4],["돌풍","바람",20,7,2,"적 1명을 덱으로 반환",6],["회오리바람","바람",15,8,3,"적 4 피해 + 덱 위로 이동",5],["독수리","바람",15,10,3,"다음 공격이 방어 효과 무시",5],["매","바람",10,8,4,"적 1명 7 피해",5],["태풍","바람",8,15,5,"모든 적을 덱으로 반환",12],["바람새","바람",20,6,2,"아군 1명의 다음 공격을 한 번 더 사용 가능",8]
];
const L=[
["돌이","땅",60,10,"99% 확률 10% 반사, 1% 확률 100% 반사(후자는 무피해). 땅 아군 수×2가 모든 아군 공격에 추가.","적 1명 10 피해 + 1턴 기절","모든 적 1 피해 + 추가 공격 1회",2,4],
["식빵이","음식",100,10,"아군이 받는 피해의 50%를 대신 받고 자신은 추가로 25% 감소. 모든 아군이 음식이면 매턴 5 회복.","2턴 무적","",7,0],
["윈터","얼음",30,10,"매턴 5 피해, 공격 -2. 모든 아군이 얼음이면 자해 없음, 공격 -1.","적 1명 40 피해 + 4턴 기절","상대 덱의 카드 1장 20 피해 + 2턴 기절",4,6],
["모래","땅",40,10,"매턴 아이템 1개. 보유 아이템 수만큼 자신의 모든 피해 증가. 모든 아군이 땅이면 3턴마다 2회 공격.","모든 적 1 피해","적 1명을 전장에서 제거(2회)",0,0],
["복돌이","바람",45,10,"모든 적 중 최저 HP에게 자신의 피해 +5. 출혈 피해에는 추가 +2.","적 1명 15 피해 + HP 0까지 매턴 출혈 3","다음 턴 자신의 피해 2배",4,7],
["스노우","얼음",35,10,"HP 0 즉시 35로 부활. 매 3턴 아군에게 보호막.","아군이 이번 라운드 5회 공격","아군 디버프 해제",20,5],
["앙버터","불",80,10,"매턴 아군 HP 3 회복. 모든 아군이 음식이면 아군 처치 시 다른 아군 3턴 무적 +2 회복.","저장된 열기를 소모해 영구 화상","선택한 적 3명의 평균 HP/5를 열기로 저장",0,0],
["대파","풀",45,10,"매턴 자신 5 회복, 받는 피해 30% 감소.","적 1명 20 피해 + 2턴 기절","아군 4턴간 매턴 3 회복. 기 충전은 별도",4,8]
];
const I=[
["폭탄",20,"적 1명 2 피해"],["방패",10,"아군 1명 1턴 무적"],["알약",30,"아군 1명 HP +1"],["엑스레이",5,"상대 플레이어의 전장+덱+예비 공개"],["돋보기",25,"상대의 카드 1장 확인"],["그물망",3,"적 1명 3턴 공격 불가"],["마법의 물약",3,"처치된 캐릭터/지도자 1장 부활(기본 HP)"],["도로늄",1,"모든 적에게 영구 피폭"],["번개",8,"적 1명 5 피해"],["얼음 조각",5,"적 1명의 다음 공격 무효"],["치료제",10,"제거 가능한 디버프 전부 제거"],["반사경",4,"다음 피해 1회 공격자에게 반사"],["순간이동",7,"자신의 전장 카드와 예비/덱 카드를 교체"],["강탈",3,"지정 상대의 카드 2장을 무작위로 가져옴"],["독",3,"모든 적에게 3턴 독 1 + 피격 피해 +1(비중첩)"]
];

const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let S={mode:"pvp",count:2,players:[],charDeck:[],leaderDeck:[],itemDeck:[],initiative:[],turn:1,round:1,active:0,phase:"setup",compositionIndex:0,selected:[],pending:null,gameOver:false};

const clone=o=>JSON.parse(JSON.stringify(o));
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function id(){return Math.random().toString(36).slice(2)+Date.now().toString(36)}
function stars(n){return "★".repeat(n)}
function cardFrom(x){return{id:id(),name:x[0],attr:x[1],baseHp:x[3],hp:x[3],star:x[4],desc:x[5],cdMax:x[6],cd:0,alive:true,type:"character",status:{}}}
function leaderFrom(x){return{id:id(),name:x[0],attr:x[1],baseHp:x[2],hp:x[2],star:x[3],passive:x[4],s1:x[5],s2:x[6],cd1Max:x[7],cd2Max:x[8],cd1:0,cd2:0,alive:true,type:"leader",status:{},uses:2,heat:0,qi:0}}
function buildCharDeck(){let d=[];C.forEach(x=>{for(let n=0;n<x[2];n++)d.push(cardFrom(x))});return shuffle(d)}
function buildLeaderDeck(){return shuffle(L.map(leaderFrom))}
function buildItemDeck(){let d=[];I.forEach(x=>{for(let n=0;n<x[1];n++)d.push({id:id(),name:x[0],desc:x[2]})});return shuffle(d)}
function go(id){
  document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));
  const next=$(id); if(!next)return;
  next.classList.add("active");
  document.body.classList.remove("screenTransition");
  void document.body.offsetWidth;
  document.body.classList.add("screenTransition");
  setTimeout(()=>document.body.classList.remove("screenTransition"),650);
  if(id==="home"){document.body.classList.add("homeMode")}else{document.body.classList.remove("homeMode")}
}
function toast(t){let e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),1500)}
function log(t){let e=$("log");e.innerHTML="<div>› "+t+"</div>"+e.innerHTML}
function showModal(title,body,closable=true){$("modalTitle").textContent=title;$("modalBody").innerHTML=body;$("modal").classList.add("show");$("modalClose").style.display=closable?"":"none"}
function closeModal(){$("modal").classList.remove("show")}
function all(p){return [...p.field,p.leader].filter(Boolean)}
function alive(p){return all(p).filter(c=>c.alive&&c.hp>0)}
function enemies(pi){return S.players.flatMap((p,i)=>i===pi?[]:alive(p).map(c=>({p,i,c})))}
function topDeck(p){return p.deck.filter(c=>c.alive)}
function owned(p,c){return p.field.includes(c)||p.leader===c||p.deck.includes(c)||p.reserve.includes(c)||p.discard.includes(c)}
function allCardPool(p){return [...p.field,p.leader,...p.deck,...p.reserve,...p.discard].filter(Boolean)}
function allElement(p,a){return all(p).filter(c=>c.alive&&c.attr===a)}
function uniformField(p,a){let aCards=p.field.filter(c=>c.alive);return aCards.length===5&&aCards.every(c=>c.attr===a)}
function uniformTopDeck(p,a){let cards=topDeck(p).slice(0,5);return cards.length===5&&cards.every(c=>c.attr===a)}
function dmgAmount(attacker,target,base,opts={}){let v=base;if(attacker.status.attackBonus){v+=attacker.status.attackBonus;delete attacker.status.attackBonus}if(attacker.status.doubleNext){v*=2;delete attacker.status.doubleNext}if(attacker.name==="불도마뱀"&&attacker.hp<=attacker.baseHp/2)v+=2;if(attacker.status.attackDown)v-=attacker.status.attackDown;if(attacker.status.nextDouble){v*=2;delete attacker.status.nextDouble}if(attacker.status.pierce)opts.pierce=true;let owner=S.players.find(p=>owned(p,attacker));if(attacker.status.radiation)v*=.7;if(attacker.type==="leader"&&attacker.name==="모래")v+=owner?.items.length||0;if(owner?.leader?.name==="돌이")v+=topDeck(owner).filter(x=>x.attr==="땅").length*2;if(owner?.leader?.name==="복돌이"){let low=enemies(owner.id).sort((x,y)=>x.c.hp-y.c.hp)[0]?.c;if(low===target)v+=target.status.bleed?7:5}return Math.max(0,Math.floor(v))}
function receiveDamage(target,raw,source=null,opts={}){if(!target.alive)return 0;let amount=Math.max(0,Math.floor(raw));if(target.status.nullifyNext&&!opts.pierce){delete target.status.nullifyNext;log(target.name+"의 다음 피해 무효");return 0}if(target.status.invuln)return 0;if(target.status.shield){target.status.shield=false;return 0}if(target.status.snowShield&&amount>=10){delete target.status.snowShield;return 0}if(target.status.firstImmune){delete target.status.firstImmune;return 0}if(!opts.pierce){if(target.status.guard){amount=Math.max(0,amount-target.status.guard);delete target.status.guard}if(target.status.halfTurns>0)amount=Math.floor(amount*.5);if(target.status.teamReduce>0)amount=Math.floor(amount*(1-target.status.teamReduce))}if(target.status.dmgDown)amount=Math.floor(amount*(1-target.status.dmgDown));let owner=S.players.find(p=>owned(p,target));if(target.type==="leader"&&target.name==="식빵이")amount=Math.floor(amount*.75);if(owner?.leader?.name==="대파"&&target!==owner.leader)amount=Math.floor(amount*.7);if(source&&target.status.reflectOnce){target.status.reflectOnce=false;receiveDamage(source,amount,target,{pierce:true})}if(source&&target.status.reflect3)receiveDamage(source,3,target,{pierce:true});if(source&&target.name==="돌이"){let r=Math.random()*100;if(r<1){log("돌이의 1% 완전 반사!");receiveDamage(source,amount,target,{pierce:true});return 0}else receiveDamage(source,Math.floor(amount*.1),target,{pierce:true})}if(target.status.poisoned)amount+=1;if(owner?.leader?.name==="식빵이"&&source&&target!==owner.leader&&owner.leader.alive){let share=Math.floor(amount*.5);if(share>0){amount-=share;receiveDamage(owner.leader,share,source,{pierce:true})}}target.hp-=amount;if(amount>0)log(target.name+"에게 "+amount+" 피해");if(target.hp<=0){fxDeath(target);setTimeout(()=>render(),420);defeat(target,source)}return amount}
function defeat(c,source){if(!c.alive)return;c.hp=0;c.alive=false;let owner=S.players.find(p=>owned(p,c));if(c.name==="스노우"&&c.type==="leader"){c.alive=true;c.hp=c.baseHp;log("스노우가 즉시 부활했습니다.");return}if(owner&&c.type==="character"){owner.field=owner.field.filter(x=>x!==c);owner.deck=owner.deck.filter(x=>x!==c);owner.reserve=owner.reserve.filter(x=>x!==c);if(!owner.discard.includes(c))owner.discard.push(c)}if(c.name==="버섯"&&c.type==="character")enemies(owner.id).forEach(x=>receiveDamage(x.c,2,c));if(c.type==="character"&&source){let killer=S.players.find(p=>owned(p,source));if(killer)killer.coins+=c.star}if(owner?.leader?.name==="앙버터"&&uniformTopDeck(owner,"음식")){let other=alive(owner).find(x=>x!==c);if(other){other.status.invulnTurns=3;other.status.invuln=true;other.hp=Math.min(other.baseHp,other.hp+2);log("앙버터의 음식 조건 발동: "+other.name+" 무적 3턴")}}log(c.name+" 처치!")}
function moveToDeck(c,owner,mode="bottom"){if(!c)return;c.alive=true;c.hp=c.baseHp;c.status={};owner.field=owner.field.filter(x=>x!==c);if(owner.leader===c)owner.leader=null;if(mode==="top")owner.deck.unshift(c);else owner.deck.push(c)}
function chooseTarget(title,arr,cb){if(isAI(S.active)){if(!arr.length)return;let pick=typeof aiBestTarget==="function"?aiBestTarget(S.active):arr.slice().sort((a,b)=>(a.c||a).hp-(b.c||b).hp)[0];if(pick){const match=arr.find(x=>(x.c||x)===pick.c);cb(match||pick)}return}S.pending={type:"target",arr,cb};render();toast(title+" — 대상을 선택하세요.")}
function chooseOwn(title,arr,cb){if(isAI(S.active)){if(!arr.length)return;let pick=typeof aiBestOwn==="function"?aiBestOwn(S.active):arr.slice().sort((a,b)=>(a.c||a).hp-(b.c||b).hp)[0];cb(arr.includes(pick)?pick:arr[0]);return}S.pending={type:"own",arr,cb};render();toast(title+" — 아군을 선택하세요.")}
function selectableCards(){if(!S.pending)return new Set();return new Set(S.pending.arr.map(x=>x.c||x))}
function clearPending(){S.pending=null}
function performAttack(attacker,target,base,opts={}){if(!attacker.alive)return false;if(attacker.status.stunned)return false;let owner=S.players.find(p=>owned(p,attacker));if(attacker.status.randomTarget&&owner){let pool=enemies(owner.id);if(pool.length){target=pool[Math.floor(Math.random()*pool.length)].c;delete attacker.status.randomTarget}}let amount=dmgAmount(attacker,target,base,opts);fxAttack(attacker,target,amount);receiveDamage(target,amount,attacker,opts);return true}

function useCharacter(c,pi){let p=S.players[pi];if(c.cd>0){toast("쿨타임 "+c.cd+"턴");return}if(c.status.stunned){toast(c.name+"은(는) 행동 불가 상태입니다.");return}
const n=c.name;const foe=enemies(pi);const own=alive(p);
const hit=(base)=>chooseTarget(n+" — 적 대상",foe,x=>{performAttack(c,x.c,base,{pierce:c.status.pierce});finishAction(c,pi)});
const finish=()=>{c.cd=c.cdMax||0;finishAction(c,pi)};
if(n==="새싹")chooseOwn("새싹",own,x=>{let before=x.hp;x.hp=Math.min(x.baseHp,x.hp+2);fxHeal(x,x.hp-before);log(x.name+" HP +2");finish()});
else if(n==="풀잎")chooseOwn("풀잎",own,x=>{let before=x.hp;x.hp=Math.min(x.baseHp,x.hp+1);fxHeal(x,x.hp-before);finish()});
else if(n==="꽃"){own.forEach(x=>{let before=x.hp;x.hp=Math.min(x.baseHp,x.hp+1);fxHeal(x,x.hp-before)});finish()}
else if(n==="민들레")chooseOwn("민들레",own,x=>{x.status.attackBonus=(x.status.attackBonus||0)+5;fxStatus(x,"attackUp","⚔ 공격력 +5");finish()});
else if(n==="덩굴")chooseTarget(n,foe,x=>{x.c.status.dmgDown=.5;fxStatus(x.c,"dmgDown","🛡 피해감소");x.c.status.dmgDownTurns=1;finish()});
else if(["네잎클로버","바위","나무","돌벽"].includes(n)){chooseOwn(n,[c],x=>{x.status.guard=n==="네잎클로버"?3:n==="바위"?5:n==="나무"?7:8;fxStatus(x,"guard","🧱 피해감소");finish()})}
else if(n==="선인장"){c.status.reflect3=3;finish()}
else if(n==="버섯"){c.status.deathBlast=true;finish()}
else if(n==="거대한 나무"){own.forEach(x=>{x.status.teamReduce=Math.max(x.status.teamReduce||0,2/100);fxStatus(x,"dmgDown","🛡 피해감소")});own.forEach(x=>x.status.teamReduceTurns=3);finish()}
else if(n==="얼음벽"||n==="보석")chooseOwn(n,own,x=>{x.status.shield=true;fxStatus(x,"shield","🔰 보호막");finish()});
else if(n==="얼음골렘")chooseTarget(n,foe,x=>{x.c.attackDown=3;x.c.attackDownTurns=2;finish()});
else if(n==="눈사람"){foe.forEach(x=>{performAttack(c,x.c,1);x.c.status.dmgDown=.2;fxStatus(x.c,"dmgDown","🛡 피해감소");x.c.status.dmgDownTurns=1});finish()}
else if(n==="눈폭풍"){foe.forEach(x=>performAttack(c,x.c,2));finish()}
else if(n==="빙결정")chooseTarget(n,foe,x=>{x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=1;finish()});
else if(n==="얼음결정")chooseTarget(n,foe,x=>{x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=1;finish()});
else if(n==="눈덩이")hit(3);
else if(n==="펭귄")chooseTarget(n,foe,x=>{x.c.status.attackDown=5;fxStatus(x.c,"attackDown","↘ 공격력 감소");x.c.status.attackDownTurns=1;finish()});
else if(n==="빙하"){foe.forEach(x=>{x.c.status.attackDown=3;fxStatus(x.c,"attackDown","↘ 공격력 감소");x.c.status.attackDownTurns=1});finish()}
else if(n==="서리")chooseTarget(n,foe,x=>{x.c.status.dmgDown=.2;fxStatus(x.c,"dmgDown","🛡 피해감소");x.c.status.dmgDownTurns=2;finish()});
else if(n==="不")finish();
else if(n==="불씨"||n==="횃불"||n==="용암")chooseTarget(n,foe,x=>{let base=n==="불씨"?2:n==="횃불"?2:5;performAttack(c,x.c,base);x.c.status.burn=(n==="용암"?2:1);fxStatus(x.c,"burn","🔥 화상");x.c.status.burnTurns=n==="횃불"?3:2;finish()});
else if(n==="화산석")chooseTarget(n,foe,x=>{if(c.hp<=3){toast("HP가 부족합니다.");return}c.hp-=3;performAttack(c,x.c,7);finish()});
else if(n==="불꽃")hit(3);
else if(n==="화염구")hit(8);
else if(n==="불도마뱀")hit(3);
else if(n==="태양"){own.forEach(x=>{x.status.attackBonus=(x.status.attackBonus||0)+5;fxStatus(x,"attackUp","⚔ 공격력 +5")});finish()}
else if(n==="운석"){foe.forEach(x=>performAttack(c,x.c,5));finish()}
else if(n==="골렘"){c.status.doubleNext=true;c.status.stunned=true;c.status.stunTurns=2;finish()}
else if(n==="자갈")hit(2);
else if(n==="석상"){c.status.halfTurns=2;fxStatus(c,"guard","🛡 피해 50% 감소");finish()}
else if(n==="바위산"){c.status.firstImmune=true;fxStatus(c,"invuln","🛡 첫 피해 무효");finish()}
else if(n==="광부"){p.items.push(drawItem());finish()}
else if(n==="땅곰")hit(6);
else if(n==="깃털"){c.status.extraAction=true;c.cd=c.cdMax;finishAction(c,pi)}
else if(n==="회오리")chooseTarget(n,foe,x=>{receiveDamage(x.c,2,c);if(x.c.alive)moveToDeck(x.c,x.p);finish()});
else if(n==="바람")chooseTarget(n,foe,x=>{x.c.status.randomTarget=true;x.c.status.randomTargetTurns=1;finish()});
else if(n==="돌풍")chooseTarget(n,foe,x=>{moveToDeck(x.c,x.p);finish()});
else if(n==="회오리바람")chooseTarget(n,foe,x=>{performAttack(c,x.c,4);if(x.c.alive)moveToDeck(x.c,x.p,"top");finish()});
else if(n==="독수리"){c.status.pierce=true;finish()}
else if(n==="매")hit(7);
else if(n==="태풍"){foe.forEach(x=>moveToDeck(x.c,x.p));finish()}
else if(n==="바람새")chooseOwn(n,own.filter(x=>x!==c),x=>{x.status.extraAttack=true;finish()});
else hit(2);
}
function useLeader(c,pi){let p=S.players[pi],foes=enemies(pi),own=alive(p);if(c.status.stunned){toast("지도자가 행동 불가입니다.");return}
const defs={돌이:[["스킬 1","적 1명 10 피해 + 1턴 기절",c.cd1<=0],["스킬 2","모든 적 1 피해 + 추가 공격",c.cd2<=0]],식빵이:[["스킬","2턴 무적",c.cd1<=0]],윈터:[["스킬 1","적 1명 40 피해 + 4턴 기절",c.cd1<=0],["스킬 2","상대 덱 카드 20 피해 + 2턴 기절",c.cd2<=0]],모래:[["스킬 1","모든 적 1 피해",c.cd1<=0],["스킬 2","적 1명 전장에서 제거",c.uses>0]],복돌이:[["스킬 1","15 피해 + 영구 출혈 3",c.cd1<=0],["스킬 2","다음 공격 2배",c.cd2<=0],["스킬 4","연쇄 공격",c.cd1<=0]],스노우:[["스킬 1","아군 5회 공격",c.cd1<=0],["스킬 2","아군 디버프 해제",c.cd2<=0]],앙버터:[["스킬 1","열기 전부를 영구 화상으로 소비",c.heat>0],["스킬 2","적 3명의 평균 HP/5만큼 열기 저장",foes.length>=3],["스킬 3","열기×2를 모든 적에게 피해",c.heat>0]],대파:[["스킬 1","20 피해 + 2턴 기절",c.cd1<=0],["스킬 2","아군 4턴 매턴 3 회복",c.cd2<=0],["스킬 3","기를 20턴 충전/완충 시 HP 1",c.qi<20||!c.status.qiFinished]]};
const options=(defs[c.name]||[]).filter(x=>x[2]);if(!options.length){toast("사용 가능한 지도자 스킬이 없습니다.");return}
if(options.length>1&&!(isAI(pi))){showModal(c.name+" · 스킬 선택",options.map((x,i)=>'<button class="itemBtn" data-s="'+i+'"><b>'+x[0]+"</b><br>"+x[1]+"</button>").join(""));$("modalBody").querySelectorAll("button").forEach(btn=>btn.onclick=()=>{let skill=options[+btn.dataset.s];closeModal();leaderAction(c,pi,skill[0])});return}
leaderAction(c,pi,options[0][0])}
function leaderAction(c,pi,skill){let p=S.players[pi],foes=enemies(pi),own=alive(p);
if(c.name==="돌이"&&skill==="스킬 1")chooseTarget("돌이 스킬 1",foes,x=>{performAttack(c,x.c,10);x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=1;c.cd1=c.cd1Max;finishAction(c,pi)});
else if(c.name==="돌이"&&skill==="스킬 2"){foes.forEach(x=>performAttack(c,x.c,1));c.cd2=c.cd2Max;p.status.extraTeamAttack=true;finishAction(c,pi)}
else if(c.name==="식빵이"){c.status.invuln=true;c.status.invulnTurns=2;c.cd1=c.cd1Max;finishAction(c,pi)}
else if(c.name==="윈터"&&skill==="스킬 1")chooseTarget("윈터 스킬 1",foes,x=>{performAttack(c,x.c,40);x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=4;c.cd1=c.cd1Max;finishAction(c,pi)});
else if(c.name==="윈터"&&skill==="스킬 2"){let pool=S.players.filter((_,i)=>i!==pi).flatMap(q=>q.deck.filter(x=>x.alive).map(x=>({p:q,c:x})));if(!pool.length){toast("상대 덱에 카드가 없습니다.");return}chooseTarget("윈터 스킬 2",pool,x=>{performAttack(c,x.c,20);x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=2;c.cd2=c.cd2Max;finishAction(c,pi)})}
else if(c.name==="모래"&&skill==="스킬 1"){foes.forEach(x=>performAttack(c,x.c,1));c.cd1=3;finishAction(c,pi)}
else if(c.name==="모래"&&skill==="스킬 2")chooseTarget("모래 제거",foes,x=>{x.c.alive=true;x.c.hp=x.c.baseHp;x.c.status={};x.p.field=x.p.field.filter(card=>card!==x.c);x.p.removedUntilEmpty=(x.p.removedUntilEmpty||[]).concat(x.c);c.uses--;finishAction(c,pi)});
else if(c.name==="복돌이"&&skill==="스킬 1")chooseTarget("복돌이 출혈",foes,x=>{performAttack(c,x.c,15);x.c.status.bleed=3;x.c.status.bleedPermanent=true;c.cd1=c.cd1Max;finishAction(c,pi)});
else if(c.name==="복돌이"&&skill==="스킬 2"){c.status.nextDouble=true;c.cd2=c.cd2Max;finishAction(c,pi)}
else if(c.name==="복돌이"&&skill==="스킬 4")chooseTarget("복돌이 연쇄 공격",foes,x=>{let chance=100,bonus=5;const chain=()=>{if(Math.random()*100<chance){performAttack(c,x.c,bonus);chance-=10;bonus+=3;if(x.c.alive)setTimeout(chain,140)}else{c.cd1=15;finishAction(c,pi)}};chain()});
else if(c.name==="스노우"&&skill==="스킬 1"){p.status.multiAttack=5;p.status.multiAttackStarted=true;c.cd1=c.cd1Max;finishAction(c,pi)}
else if(c.name==="스노우"&&skill==="스킬 2"){own.forEach(clearRemovable);c.cd2=c.cd2Max;finishAction(c,pi)}
else if(c.name==="앙버터"&&skill==="스킬 1")chooseTarget("앙버터 영구 화상",foes,x=>{x.c.status.permaBurn=c.heat;x.c.status.permaBurnStep=c.heat;x.c.status.burnPermanent=true;c.heat=0;finishAction(c,pi)});
else if(c.name==="앙버터"&&skill==="스킬 2"){let pool=foes.map(x=>x.c);if(isAI(pi)){let picked=pool.slice().sort((a,b)=>b.hp-a.hp).slice(0,3);c.heat=Math.floor(picked.reduce((sum,x)=>sum+x.hp,0)/3/5);finishAction(c,pi)}else{showModal("앙버터 · 열기 대상 3장 선택",pool.map((x,i)=>'<button class="itemBtn" data-i="'+i+'">'+x.name+" · HP "+x.hp+"</button>").join(""));let picked=[];$("modalBody").querySelectorAll("button").forEach(btn=>btn.onclick=()=>{let i=+btn.dataset.i;if(picked.includes(i))return;picked.push(i);btn.disabled=true;if(picked.length===3){c.heat=Math.floor(picked.reduce((sum,k)=>sum+pool[k].hp,0)/3/5);closeModal();finishAction(c,pi)}})}}else if(c.name==="앙버터"&&skill==="스킬 3"){let heat=c.heat;c.heat=0;foes.forEach(x=>performAttack(c,x.c,heat*2));finishAction(c,pi)}
else if(c.name==="대파"&&skill==="스킬 1")chooseTarget("대파 스킬 1",foes,x=>{performAttack(c,x.c,20);x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=2;c.cd1=c.cd1Max;finishAction(c,pi)});
else if(c.name==="대파"&&skill==="스킬 2"){own.forEach(x=>x.status.healTurns=4);c.cd2=c.cd2Max;finishAction(c,pi)}
else if(c.name==="대파"&&skill==="스킬 3"){if(c.qi>=20){foes.forEach(x=>{x.c.hp=x.c.hp<=5?0:1;if(x.c.hp===0)defeat(x.c,c)});c.status.qiFinished=true;finishAction(c,pi)}else{c.qi++;own.forEach(x=>x.status.teamReduce=Math.min(1,.4+c.qi*.05));log("대파 기 충전 "+c.qi+"/20");finishAction(c,pi)}}}
function clearRemovable(c){for(const k of ["stunned","stunTurns","burn","burnTurns","bleed","poisoned","poisonTurns","attackDown","attackDownTurns","dmgDown","dmgDownTurns","randomTarget","randomTargetTurns","guard"])delete c.status[k]}
function drawItem(){return S.itemDeck.pop()||{id:id(),name:I[Math.floor(Math.random()*I.length)][0],desc:""}}
function useItem(p,item){let idx=p.items.indexOf(item);if(idx<0)return;const name=item.name;const foes=enemies(p.id),own=alive(p);
const done=()=>{p.items.splice(idx,1);if(!checkEnd())render();};
if(name==="폭탄")chooseTarget("폭탄",foes,x=>{receiveDamage(x.c,2,null);done()});
else if(name==="방패")chooseOwn("방패",own,x=>{x.status.invuln=true;fxStatus(x,"invuln","🛡 무적");x.status.invulnTurns=1;done()});
else if(name==="알약")chooseOwn("알약",own,x=>{x.hp=Math.min(x.baseHp,x.hp+1);done()});
else if(name==="엑스레이"){let q=S.players.find(x=>x!==p);showModal("엑스레이",q?cardList(q):"없음");done()}
else if(name==="돋보기"){let q=S.players.find(x=>x!==p);let pool=q?[...q.field,...q.deck,...q.reserve].filter(x=>x.alive):[];if(!pool.length){toast("확인할 카드가 없습니다.");return}showModal("돋보기 · 확인할 카드 선택",pool.map((c,i)=>'<button class="itemBtn" data-i="'+i+'">'+c.name+" · "+c.attr+" · "+stars(c.star)+"</button>").join(""));$("modalBody").querySelectorAll("button").forEach(b=>b.onclick=()=>{let c=pool[+b.dataset.i];showModal("돋보기 결과",cardHTML(c));done()})}
else if(name==="그물망")chooseTarget("그물망",foes,x=>{x.c.status.stunned=true;fxStatus(x.c,"stunned","💫 기절");x.c.status.stunTurns=3;done()});
else if(name==="마법의 물약"){let deadCharacters=(p.discard||[]).filter(c=>c.type==="character"&&!c.alive);let deadLeader=p.leader&&!p.leader.alive?p.leader:null;let list=(deadLeader?[deadLeader]:[]).concat(deadCharacters);if(!list.length){toast("부활시킬 카드가 없습니다.");return}showModal("마법의 물약 · 부활할 카드 선택",list.map((c,i)=>'<button class="itemBtn" data-i="'+i+'">'+c.name+" · 기본 HP "+c.baseHp+"</button>").join(""));$("modalBody").querySelectorAll("button").forEach(b=>b.onclick=()=>{let c=list[+b.dataset.i];c.alive=true;c.hp=c.baseHp;c.status={};if(c.type==="character"){p.discard=p.discard.filter(x=>x!==c);p.field.push(c)}closeModal();done()})}
else if(name==="도로늄"){foes.forEach(x=>x.c.status.radiation=true);done()}
else if(name==="번개")chooseTarget("번개",foes,x=>{receiveDamage(x.c,5,null);done()});
else if(name==="얼음 조각")chooseTarget("얼음 조각",foes,x=>{x.c.status.nullifyNext=true;done()});
else if(name==="치료제"){own.forEach(clearRemovable);done()}
else if(name==="반사경")chooseOwn("반사경",own,x=>{x.status.reflectOnce=true;done()});
else if(name==="순간이동"){let candidates=p.field.filter(x=>x.alive),b=p.reserve[0]||p.deck[0];if(!candidates.length||!b){toast("교체할 카드가 없습니다.");return}chooseOwn("순간이동 · 교체할 전장 카드",candidates,a=>{let i=p.field.indexOf(a);if(p.reserve[0]){p.reserve[0]=a;p.field[i]=b}else{p.deck[0]=a;p.field[i]=b}done()})}
else if(name==="강탈"){let q=S.players.find(x=>x!==p);let pool=q?allCardPool(q).filter(x=>x.alive):[];if(!pool.length){toast("강탈 대상이 없습니다.");return}shuffle(pool);pool.slice(0,2).forEach(c=>{let oi=allCardPool(q).indexOf(c);if(oi>=0){if(q.deck.includes(c))q.deck.splice(q.deck.indexOf(c),1);else if(q.field.includes(c))q.field.splice(q.field.indexOf(c),1);else if(q.reserve.includes(c))q.reserve.splice(q.reserve.indexOf(c),1);p.reserve.push(c)}});done()}
else if(name==="독"){foes.forEach(x=>{x.c.status.poisoned=true;fxStatus(x.c,"poisoned","☠ 독");x.c.status.poisonTurns=3});done()}
}
function cardList(p){return allCardPool(p).map(c=>cardHTML(c)).join("")}
function fxCard(c,kind){const el=document.querySelector('#arena .card[data-card="'+c.id+'"]');if(!el)return;el.classList.remove("attacker","hit","dead");void el.offsetWidth;el.classList.add(kind);setTimeout(()=>el.classList.remove(kind),700)}
function fxPoint(c,text,cls=""){const el=document.querySelector('#arena .card[data-card="'+c.id+'"]');if(!el)return;const r=el.getBoundingClientRect(),n=document.createElement("div");n.className="fxText "+cls;n.textContent=text;n.style.left=(r.left+r.width/2)+"px";n.style.top=(r.top+r.height*.25)+"px";$("fxLayer").appendChild(n);setTimeout(()=>n.remove(),1000)}
function attackFxType(a){
  const n=a?.name||"", attr=a?.attr||"";
  const map={
    "화염구":"fireball","운석":"meteor","화산석":"lava","용암":"lava","불씨":"fire","횃불":"fire","불꽃":"fire","불도마뱀":"fire","태양":"sun",
    "눈덩이":"ice","눈사람":"ice","눈폭풍":"blizzard","빙하":"glacier","빙결정":"freeze","얼음결정":"freeze","얼음골렘":"ice",
    "회오리":"wind","돌풍":"wind","회오리바람":"tornado","매":"wind","태풍":"tornado","바람새":"wind",
    "바위":"earth","자갈":"earth","땅곰":"earth","골렘":"earth","돌벽":"earth","석상":"earth","바위산":"earth",
    "새싹":"nature","덩굴":"nature","민들레":"nature","나무":"nature","꽃":"nature","선인장":"nature","버섯":"nature","거대한 나무":"nature",
    "돌이":"leader","윈터":"ice","모래":"sand","복돌이":"wind","앙버터":"fire","대파":"nature"
  };
  return map[n]||({불:"fire",얼음:"ice",바람:"wind",땅:"earth",풀:"nature"}[attr]||"physical");
}
function spawnAttackFx(type,r){
  const layer=$("fxLayer"); if(!layer||!r)return;
  const x=r.left+r.width/2,y=r.top+r.height/2;
  const mk=(cls,text="")=>{const e=document.createElement("span");e.className="fxSkill "+cls;e.textContent=text;e.style.left=x+"px";e.style.top=y+"px";layer.appendChild(e);setTimeout(()=>e.remove(),900);return e};
  if(type==="fire"||type==="fireball"){mk("fxFire","🔥");if(type==="fireball")mk("fxFireCore","●");}
  else if(type==="lava"){mk("fxLava","◆");mk("fxFire","🔥");}
  else if(type==="meteor"){mk("fxMeteor","☄");}
  else if(type==="ice"||type==="freeze"){mk("fxIce","❄");mk("fxIceShard","✦");}
  else if(type==="blizzard"){for(let i=0;i<7;i++){const e=mk("fxSnow","❄");e.style.setProperty("--i",i);e.style.setProperty("--drift",(i-3)*22+"px");}}
  else if(type==="glacier"){mk("fxGlacier","❄");}
  else if(type==="wind"){mk("fxWind","〰");}
  else if(type==="tornado"){mk("fxTornado","🌀");}
  else if(type==="nature"){mk("fxNature","✦");mk("fxLeaf","🍃");}
  else if(type==="earth"){mk("fxEarth","◆");}
  else if(type==="sand"){mk("fxSand","·");}
  else if(type==="sun"){mk("fxSun","☀");}
  else if(type==="leader"){mk("fxLeader","✦");}
  else mk("fxPhysical","✦");
}
function fxAttack(a,t,amount,opts={}){
  fxCard(a,"attacker");fxCard(t,"hit");
  const el=document.querySelector('#arena .card[data-card="'+t.id+'"]');
  const type=opts.fxType||attackFxType(a);
  if(el){
    const r=el.getBoundingClientRect();
    spawnAttackFx(type,r);
    const ring=document.createElement("div");
    ring.className="fxImpact fxImpact-"+type;
    ring.style.left=(r.left+r.width/2)+"px";ring.style.top=(r.top+r.height/2)+"px";
    $("fxLayer").appendChild(ring);setTimeout(()=>ring.remove(),500);
  }
  if(amount>0)fxPoint(t,"-"+amount,amount>=10?"crit":"");
  const ov=document.createElement("div");ov.className="fxOverlay fxOverlay-"+type;$("fxLayer").appendChild(ov);setTimeout(()=>ov.remove(),380);
}
function fxStatus(c,type,label){
  const el=document.querySelector('#arena .card[data-card="'+c.id+'"]');if(!el)return;
  const r=el.getBoundingClientRect(),layer=$("fxLayer");if(!layer)return;
  const e=document.createElement("div");e.className="fxStatus fxStatus-"+type;e.textContent=label;
  e.style.left=(r.left+r.width/2)+"px";e.style.top=(r.top+r.height*.18)+"px";
  layer.appendChild(e);setTimeout(()=>e.remove(),1050);
  const ring=document.createElement("div");ring.className="fxStatusRing fxStatusRing-"+type;
  ring.style.left=(r.left+r.width/2)+"px";ring.style.top=(r.top+r.height/2)+"px";
  layer.appendChild(ring);setTimeout(()=>ring.remove(),700);
  fxCard(c,"statusPulse");
}
function fxHeal(c,amount){fxPoint(c,"+"+amount,"heal");fxCard(c,"statusPulse");if(amount>0)fxStatus(c,"heal","✚ 회복")}
function fxDeath(c){fxCard(c,"dead");fxPoint(c,"💀 처치!","crit")}
/* 상태 부여 연출: 실제 게임 수치/판정에는 관여하지 않음 */
const _statusSet=(c,key,value,label)=>{
  const before=c.status[key];
  c.status[key]=value;
  if(value&&!before)fxStatus(c,key,label);
};

function fxBuy(){const n=document.createElement("div");n.className="fxOverlay";$("fxLayer").appendChild(n);setTimeout(()=>n.remove(),380);toast("✨ 구매 완료")}
function fxReveal(){const cards=[...document.querySelectorAll("#arena .card")];cards.forEach(el=>el.classList.add("faceDown"));cards.forEach((el,i)=>setTimeout(()=>{el.classList.remove("faceDown");el.classList.add("reveal");setTimeout(()=>el.classList.remove("reveal"),750)},i*70))}
function fxTurn(){const el=$(".turn");if(!el)return;el.classList.remove("turnPulse");void el.offsetWidth;el.classList.add("turnPulse");setTimeout(()=>el.classList.remove("turnPulse"),600)}

function skillCooldownHTML(c){
  if(c.type==="leader"){
    const skills=[];
    if(c.s1)skills.push('<div class="skillCd"><span>⚔ 스킬 1</span><b>'+(c.cd1>0?c.cd1+"턴":c.cd1Max===0?"즉시":"사용 가능")+"</b></div>");
    if(c.s2)skills.push('<div class="skillCd"><span>✦ 스킬 2</span><b>'+(c.cd2>0?c.cd2+"턴":c.cd2Max===0?"즉시":"사용 가능")+"</b></div>");
    return skills.length?'<div class="skillCds">'+skills.join("")+"</div>":"";
  }
  return '<div class="skillCds"><div class="skillCd"><span>⚔ 스킬</span><b>'+(c.cd>0?c.cd+"턴":c.cdMax===0?"즉시":"사용 가능")+"</b></div></div>";
}
function cardHTML(c,click=false){
  let tags=[];
  if(c.status.stunned)tags.push("기절");
  if(c.status.burn)tags.push("화상");
  if(c.status.bleed)tags.push("출혈");
  if(c.status.poisoned)tags.push("독");
  if(c.status.radiation)tags.push("피폭");
  if(c.status.invuln)tags.push("🛡 무적");
  if(c.status.shield||c.status.snowShield)tags.push("🔰 보호막");
  if(c.status.guard)tags.push("🧱 피해감소");
  if(c.status.reflectOnce||c.status.reflect3)tags.push("↩ 반사");
  if(c.status.pierce)tags.push("⚡ 관통");
  if(c.status.nullifyNext)tags.push("❄ 다음 피해 무효");
  const dori3dPreview=c.type==="leader"&&c.name==="돌이"
    ?'<div class="dori3d-card-preview"><canvas class="dori3d-card-model" width="96" height="96" aria-hidden="true"></canvas></div>'
    :"";
  return '<div class="card '+(c.type==="leader"?"leader ":"")+(c.alive?"":"dead")+(click?" clickable":"")+'" data-card="'+c.id+'">'+dori3dPreview+
    '<div class="head"><span>'+c.name+'</span><span class="stars">'+stars(c.star)+'</span></div>'+
    '<div class="attr">'+c.attr+(c.type==="leader"?" · LEADER":"")+'</div>'+
    '<div class="bar"><i style="width:'+clamp(c.hp/c.baseHp*100,0,100)+'%"></i></div>'+
    '<div class="hp">HP '+Math.max(0,c.hp)+' / '+c.baseHp+(c.cd>0?" · CD "+c.cd:"")+'</div>'+
    '<div class="desc">'+(c.type==="leader"?c.passive:c.desc)+'</div>'+
    skillCooldownHTML(c)+
    '<div class="tags">'+tags.map(x=>'<span class="tag bad">'+x+"</span>").join("")+'</div></div>';
}
function isAI(pi){return S.mode==="pve"&&pi>0}
function aiTargetScore(x){
  const c=x.c||x;
  if(!c||!c.alive)return -999999;
  const owner=S.players.find(p=>owned(p,c));
  const missing=Math.max(0,c.baseHp-c.hp);
  const danger=(c.star||0)*24+(c.hp<=8?420:0)+(c.hp/c.baseHp<.35?150:0);
  const statuses=(c.status.stunned?180:0)+(c.status.bleed?45:0)+(c.status.poisoned?35:0)+(c.status.burn?25:0);
  const leader=(c.type==="leader"?260:0);
  return danger+statuses+leader+missing*.35;
}
function aiBestTarget(pi){
  const foes=enemies(pi);
  return foes.slice().sort((a,b)=>aiTargetScore(b)-aiTargetScore(a))[0]||null;
}
function aiBestOwn(pi){
  return alive(S.players[pi]).slice().sort((a,b)=>{
    const ar=(a.baseHp-a.hp)/Math.max(1,a.baseHp), br=(b.baseHp-b.hp)/Math.max(1,b.baseHp);
    const as=(a.status.stunned?90:0)+(a.status.burn?30:0)+(a.status.poisoned?30:0);
    const bs=(b.status.stunned?90:0)+(b.status.burn?30:0)+(b.status.poisoned?30:0);
    return (br*100+bs)-(ar*100+as);
  })[0]||null;
}
function aiCardScore(c,pi){
  if(!c||!c.alive||c.cd>0||c.status.stunned)return -999999;
  const p=S.players[pi],foes=enemies(pi),own=alive(p);
  const lowEnemy=foes.filter(x=>x.c.hp<=10).length;
  const lowOwn=own.filter(x=>x.hp/x.baseHp<.45).length;
  let v=c.star*22+c.hp*.12;
  const n=c.name;
  if(["화염구","매","땅곰","눈덩이","불꽃","자갈","불씨","횃불","용암","화산석"].includes(n))v+=70+lowEnemy*95;
  if(["눈사람","눈폭풍","운석","빙하","태풍"].includes(n))v+=55+foes.length*32;
  if(["빙결정","얼음결정","펭귄","덩굴","서리","얼음골렘"].includes(n))v+=45+foes.filter(x=>x.c.star>=4).length*35;
  if(["새싹","풀잎","꽃","민들레","태양","얼음벽","보석","네잎클로버","바위","나무","돌벽"].includes(n))v+=lowOwn*70;
  if(["회오리","돌풍","회오리바람","바람","강탈"].includes(n))v+=foes.length*24;
  if(n==="광부")v+=p.items.length<2?45:10;
  if(n==="깃털"||n==="바람새")v+=75;
  if(n==="不")v=-500;
  return v;
}
function aiLeaderSkillScore(name,skill,pi){
  const p=S.players[pi],foes=enemies(pi),own=alive(p);
  const low=foes.filter(x=>x.c.hp/x.c.baseHp<.4).length, ownLow=own.filter(x=>x.hp/x.baseHp<.5).length;
  const high=foes.filter(x=>x.c.star>=4).length;
  if(name==="돌이")return skill==="스킬 1"?160+low*100:120+foes.length*35;
  if(name==="식빵이")return ownLow>0?180:80;
  if(name==="윈터")return skill==="스킬 1"?220+low*120:150+high*50;
  if(name==="모래")return skill==="스킬 2"?180+low*100:100+foes.length*30;
  if(name==="복돌이")return skill==="스킬 1"?170+low*100:skill==="스킬 4"?140+foes.length*40:110;
  if(name==="스노우")return skill==="스킬 2"&&own.some(x=>Object.keys(x.status).some(k=>/stun|burn|bleed|poison|radiation|dmgDown|attackDown/.test(k)))?210:130;
  if(name==="앙버터")return skill==="스킬 3"?170+foes.length*30:skill==="스킬 1"?150+low*80:110;
  if(name==="대파")return skill==="스킬 1"?180+low*110:skill==="스킬 2"?150+ownLow*80:100;
  return 50;
}
function aiChooseLeaderSkill(c,pi,options){
  return options.slice().sort((a,b)=>aiLeaderSkillScore(c.name,b[0],pi)-aiLeaderSkillScore(c.name,a[0],pi))[0];
}
function aiPassTurn(pi){
  if(S.phase!=="battle"||S.active!==pi)return;
  toast("🤖 AI · 사용할 수 있는 카드가 없어 턴을 넘깁니다.");
  const idx=S.initiative.indexOf(pi),next=S.initiative[(idx+1)%S.initiative.length];
  if(next===S.initiative[0]){S.turn++;endRound();}
  S.active=next;checkEnd();render();setTimeout(()=>aiTurnIfNeeded(),420);
}
function aiChooseField(p){
  const pool=p.hand.filter(c=>c&&c.type==="character"&&c.alive);
  return pool.slice().sort((a,b)=>
    (b.star*18+b.baseHp*.45+(b.attr==="얼음"||b.attr==="땅"?5:0))-
    (a.star*18+a.baseHp*.45+(a.attr==="얼음"||a.attr==="땅"?5:0))
  ).slice(0,5);
}
function aiChooseLeader(p){
  return (p.leaderStock||[]).slice().sort((a,b)=>{
    const av=p.field.filter(c=>c.attr===a.attr).length;
    const bv=p.field.filter(c=>c.attr===b.attr).length;
    return (b.star*10+b.baseHp*.1+bv*8)-(a.star*10+a.baseHp*.1+av*8);
  })[0]||null;
}
function aiFinishComposition(pi){const p=S.players[pi],chosen=aiChooseField(p),set=new Set(chosen);const rest=p.hand.filter(c=>!set.has(c));p.field=chosen;p.deck=rest.slice(0,20);p.reserve=rest.slice(20,21);p.hand=[];const candidates=[p.leader,...(p.leaderStock||[])].filter(Boolean);if(candidates.length){const best=candidates.slice().sort((a,b)=>(b.baseHp*.35+b.star*12)-(a.baseHp*.35+a.star*12))[0];const useLeader=best&&(best.baseHp>=45||p.field.filter(c=>c.attr===best.attr).length>=2);if(useLeader){if(best!==p.leader&&p.leader){p.leaderStock=p.leaderStock.filter(x=>x!==best);p.leaderStock.push(p.leader)}else p.leaderStock=p.leaderStock.filter(x=>x!==best);p.leader=best}else if(p.leader){p.leaderStock.push(p.leader);p.leader=null}}S.selected=[];S.compositionIndex++;if(S.compositionIndex<S.players.length)renderComposition();else beginBattle()}
let dori3dRefreshQueued=false;
function scheduleDori3DCardPreviews(){
  if(dori3dRefreshQueued)return;
  dori3dRefreshQueued=true;
  requestAnimationFrame(()=>{
    dori3dRefreshQueued=false;
    const renderer=window.Dori3D;
    if(!renderer?.drawTo2D)return;
    document.querySelectorAll(".dori3d-card-model").forEach(canvas=>{
      const ctx=canvas.getContext("2d");
      if(!ctx)return;
      const ok=renderer.drawTo2D(ctx,"dori",0,0,canvas.width,canvas.height,{time:performance.now()/1000,lowQuality:true})===true;
      canvas.dataset.dori3dReady=ok?"true":"false";
    });
  });
}
window.addEventListener("dori-3d-ready",scheduleDori3DCardPreviews);
function render(){if(S.phase==="composition")renderComposition();else if(S.phase==="battle")renderBattle();else if(S.phase==="shop")renderShop();scheduleDori3DCardPreviews()}

function cardPreviewHTML(c){
  if(!c)return '<div class="fieldPreviewCard"><span class="previewName">빈 슬롯</span></div>';
  const leader=c.type==="leader";
  return '<div class="fieldPreviewCard">'+
    (leader?'<span class="previewBadge">👑 LEADER</span>':'')+
    '<span class="previewName">'+c.name+'</span>'+
    '<span class="previewAttr">'+c.attr+'</span>'+
    '<span class="previewStars">'+stars(c.star)+'</span>'+
    '<span class="previewHp">HP '+c.hp+'/'+c.baseHp+'</span>'+
  '</div>';
}
function renderComposition(){
  go("composition");
  const current=S.players[S.compositionIndex];
  if(current&&isAI(S.compositionIndex)&&!current.dealing&&current.initialDealAnimated){
    aiFinishComposition(S.compositionIndex);
    return;
  }
  const p=S.players[S.compositionIndex];
  $("compInfo").textContent=p.dealing?p.name+" · 카드 지급 중…":p.name+" · 비공개 구성 · 5장 전장 선택"+((p.leaderStock||[]).length||p.leader?" · 지도자도 선택 가능":"");
  const leaderOptions=[p.leader,...(p.leaderStock||[])].filter(Boolean);
  const leaderWrap=$("compLeaderWrap");
  leaderWrap.hidden=leaderOptions.length===0;
  if(leaderOptions.length){
    if(p.selectedLeaderId===undefined)p.selectedLeaderId=null;
    $("compLeaderStatus").textContent=p.selectedLeaderId?"선택됨":"이번 전투는 지도자 없이";
    $("compLeaders").innerHTML='<button type="button" class="leaderNoneBtn" id="leaderNoneBtn">🚫 이번 전투에는 지도자 배치 안 함</button>'+leaderOptions.map((l,i)=>{let h=cardHTML(l,true);h=h.replace("data-card=\""+l.id+"\"","data-card=\""+l.id+"\" data-leader-index=\""+i+"\"");return h}).join("");
    const noneBtn=$("leaderNoneBtn");if(noneBtn)noneBtn.onclick=()=>{if(p.dealing)return;p.selectedLeaderId=null;toast("🚫 이번 전투에는 지도자를 배치하지 않습니다.");renderComposition()};document.querySelectorAll("#compLeaders .card").forEach(e=>{
      const l=leaderOptions[+e.dataset.leaderIndex];
      if(l&&l.id===p.selectedLeaderId)e.classList.add("selected");
      e.onclick=()=>{if(p.dealing)return;p.selectedLeaderId=l.id;toast("👑 "+l.name+" · 전장 지도자로 선택");renderComposition()};
    });
  }else{
    p.selectedLeaderId=null;
    $("compLeaders").innerHTML="";
  }
  $("compProgress").textContent=(S.compositionIndex+1)+"/"+S.players.length+" 플레이어";
  const previewSlots=S.selected.map(i=>p.hand[i]).filter(Boolean);
  const previewLeader=leaderOptions.find(l=>l.id===p.selectedLeaderId)||null;
  $("compPreviewStatus").textContent=previewSlots.length+" / 5 · "+(previewLeader?"👑 "+previewLeader.name:"지도자 없음");
  $("compFieldPreview").innerHTML=previewSlots.map(c=>'<div class="fieldPreviewSlot filled">'+cardPreviewHTML(c)+'</div>').join("")
    +Array.from({length:5-previewSlots.length},()=>'<div class="fieldPreviewSlot empty"><span>빈 슬롯</span></div>').join("")
    +(previewLeader?'<div class="fieldPreviewLeader">'+cardPreviewHTML(previewLeader)+'</div>':'<div class="fieldPreviewLeader empty"><span>지도자<br>빈 슬롯</span></div>');

  const selectedNames=S.selected.map(i=>p.hand[i]?.name).filter(Boolean);
  $("compSelectionStatus").innerHTML="<span class=\"selectionCount\">"+selectedNames.length+" / 5</span><span id=\"compSelectionNames\">"+(selectedNames.length?selectedNames.map((n,i)=>(i+1)+". "+n).join(" · "):"전장에 배치할 캐릭터를 선택하세요.")+"</span>";
  const locked=!!p.dealing;
  const dealtClass=p.initialDealAnimated?"":" deal-in";
  $("compCards").innerHTML=p.hand.map((c,i)=>{
    let html=cardHTML(c,!locked);
    html=html.replace('data-card="'+c.id+'"','data-card="'+c.id+'" data-index="'+i+'" style="--deal-index:'+i+'"');
    html=html.replace('class="card ','class="card'+dealtClass+' ');
    return html;
  }).join("");
  document.querySelectorAll("#compCards .card").forEach(e=>{
    if(S.selected.includes(+e.dataset.index)){e.classList.add("selected");e.setAttribute("aria-selected","true")}else e.setAttribute("aria-selected","false");
    e.onclick=()=>{
      if(p.dealing)return;
      const i=+e.dataset.index;
      if(S.selected.includes(i))S.selected=S.selected.filter(x=>x!==i);
      else if(S.selected.length<5)S.selected.push(i);
      const card=p.hand[i];
      const msg=S.selected.includes(i)?"🃏 전장에 배치":"↩️ 예비로 되돌림";
      toast(card.name+" · "+msg);
      renderComposition();
    };
  });
  if(!p.initialDealAnimated&&!p.dealing){
    p.dealing=true;
    renderComposition();
    renderDealOverlay(p);
    setTimeout(()=>{
      p.dealing=false;
      p.initialDealAnimated=true;
      renderComposition();
      toast("🃏 카드 26장 지급 완료 · 이제 전장을 구성하세요.");
    },1650);
  }
}
function renderDealOverlay(p){$("compInfo").textContent=p.name+" · 카드 지급 중…";const overlay=document.createElement("div");overlay.className="dealOverlay";overlay.innerHTML='<div class="dealStack"><div class="dealCardBack"></div><div class="dealCardBack"></div><div class="dealCardBack"></div></div><strong>카드 26장 지급 중</strong><span>카드가 손패로 자연스럽게 들어옵니다…</span>';const host=$("compCards");host.parentElement.classList.add("dealingPanel");host.parentElement.appendChild(overlay);setTimeout(()=>{overlay.remove();host.parentElement.classList.remove("dealingPanel")},1600)}
function chooseLeader(pi){let p=S.players[pi];if(!S.leaderDeck.length){toast("지도자 더미가 비었습니다.");finishComposition(pi);return}showModal(p.name+" · 지도자 선택",'<div class="selectGrid">'+S.leaderDeck.map((l,i)=>cardHTML(l,true).replace('data-card="'+l.id+'"','data-card="'+l.id+'" data-li="'+i+'"')).join("")+'</div>');$("modalBody").querySelectorAll(".card").forEach(e=>e.onclick=()=>{let l=S.leaderDeck.splice(+e.dataset.li,1)[0];p.leader=l;closeModal();finishComposition(pi)})}
function chooseLeaderPlacement(pi){let p=S.players[pi],opts=[p.leader,...p.leaderStock].filter(Boolean);if(!opts.length){finishComposition(pi);return}showModal(p.name+" · 지도자 배치",'<div class="selectGrid">'+opts.map((l,i)=>cardHTML(l,true).replace('data-card="'+l.id+'"','data-card="'+l.id+'" data-li="'+i+'"')).join("")+'</div>');$("modalBody").querySelectorAll(".card").forEach(e=>e.onclick=()=>{let chosen=opts[+e.dataset.li];if(chosen!==p.leader){if(p.leader)S.leaderDeck.push(p.leader);p.leaderStock=p.leaderStock.filter(x=>x!==chosen);p.leader=chosen}else{p.leaderStock=p.leaderStock.filter(x=>x!==chosen)}shuffle(S.leaderDeck);closeModal();S.compositionIndex++;if(S.compositionIndex<S.players.length)renderComposition();else beginBattle()})}
function finishComposition(pi){let p=S.players[pi];let chosen=S.selected.map(i=>p.hand[i]);let rest=p.hand.filter((_,i)=>!S.selected.includes(i));p.field=chosen;p.deck=rest.slice(0,20);p.reserve=rest.slice(20);S.selected=[];const opts=[p.leader,...(p.leaderStock||[])].filter(Boolean);if(opts.length){const selected=p.selectedLeaderId?opts.find(l=>l.id===p.selectedLeaderId):null;if(selected){if(selected!==p.leader){if(p.leader){p.leaderStock=p.leaderStock.filter(x=>x!==selected);p.leaderStock.push(p.leader)}else{p.leaderStock=p.leaderStock.filter(x=>x!==selected)}p.leader=selected}else{p.leaderStock=p.leaderStock.filter(x=>x!==selected)}}else if(p.leader){p.leaderStock.push(p.leader);p.leader=null}p.selectedLeaderId=null}S.compositionIndex++;if(S.compositionIndex<S.players.length)renderComposition();else beginBattle()}
function beginComposition(){S.phase="composition";S.compositionIndex=0;S.selected=[];S.players.forEach(p=>{const hasBuiltPool=p.field.length||p.deck.length||p.reserve.length;const source=hasBuiltPool?[...p.field,...p.deck,...p.reserve]:(p.hand||[]);if(hasBuiltPool){source.forEach(c=>{if(c&&c.type==="character"&&c.alive&&c.hp>0)c.hp=clamp(c.hp,1,c.baseHp)});if(p.leader&&p.leader.alive&&p.leader.hp>0)p.leader.hp=clamp(p.leader.hp,1,p.leader.baseHp)}p.hand=source.filter(c=>c&&c.type==="character"&&c.alive&&c.hp>0);});renderComposition()}
function beginBattle(){S.phase="battle";S.turn=1;S.round=1;S.active=S.initiative[0];S.players.forEach(applyStartRound);go("battle");render();requestAnimationFrame(()=>{fxReveal();fxTurn();setTimeout(()=>toast("⚔ 전장 공개! 캐릭터 5장이 배치되었습니다."),420)});log("모든 구성이 완료되었습니다. 전투 시작!");if(aiTurnIfNeeded())return}
function applyStartRound(p){if(!p.leader)return;let l=p.leader;if(l.name==="윈터"&&!uniformTopDeck(p,"얼음"))receiveDamage(l,5,null);if(l.name==="앙버터")alive(p).forEach(c=>c.hp=Math.min(c.baseHp,c.hp+3));if(l.name==="대파")l.hp=Math.min(l.baseHp,l.hp+5);if(l.name==="식빵이"&&uniformTopDeck(p,"음식"))l.hp=Math.min(l.baseHp,l.hp+5);if(l.name==="모래")p.items.push(drawItem());if(l.name==="스노우"&&S.round%3===0&&uniformTopDeck(p,"얼음"))p.deck.filter(c=>c.alive).forEach(c=>c.status.snowShield=true);alive(p).forEach(c=>{if(c.status.burn){receiveDamage(c,c.status.burn,null);if(c.status.burnTurns>0)c.status.burnTurns--}if(c.status.bleed)receiveDamage(c,c.status.bleed,null);if(c.status.poisoned){receiveDamage(c,1,null);c.status.poisonTurns--;if(c.status.poisonTurns<=0)c.status.poisoned=false}if(c.status.radiation){c.status.radiationTurns=(c.status.radiationTurns||0)+1;if(c.status.radiationTurns%3===0)receiveDamage(c,6,null)}if(c.status.permaBurn){receiveDamage(c,c.status.permaBurn,null);c.status.permaBurn+=c.status.permaBurnStep||0}if(c.status.healTurns){c.hp=Math.min(c.baseHp,c.hp+3);c.status.healTurns--}})}
function endRound(){S.round++;fxTurn();S.players.forEach(p=>{all(p).forEach(c=>{delete c.status.sandExtraUsed;tick(c)});applyStartRound(p)});S.players.forEach(p=>{if(p.leader?.name==="앙버터"){} });}
function tick(c){if(c.cd>0)c.cd--;if(c.cd1>0)c.cd1--;if(c.cd2>0)c.cd2--;for(const k of ["stunTurns","dmgDownTurns","attackDownTurns","randomTargetTurns","invulnTurns","halfTurns","teamReduceTurns"])if(c.status[k]>0)c.status[k]--;if(c.status.stunTurns<=0)delete c.status.stunned;if(c.status.dmgDownTurns<=0)delete c.status.dmgDown;if(c.status.attackDownTurns<=0)delete c.status.attackDown;if(c.status.randomTargetTurns<=0)delete c.status.randomTarget;if(c.status.invulnTurns<=0){delete c.status.invulnTurns;delete c.status.invuln}if(c.status.halfTurns<=0)delete c.status.halfTurns;if(c.status.teamReduceTurns<=0)delete c.status.teamReduce}
function finishAction(c,pi){clearPending();let p=S.players[pi];if(!c){if(isAI(pi)){aiPassTurn(pi);return}return}if(p.status.extraTeamAttack){delete p.status.extraTeamAttack;render();toast("돌이의 추가 공격 기회!");if(isAI(pi))setTimeout(()=>aiTurnIfNeeded(),350);return}if(c.type==="leader"&&c.name==="모래"&&S.round%3===0&&uniformTopDeck(p,"땅")&&!c.status.sandExtraUsed){c.status.sandExtraUsed=true;c.status.extraAction=true}if(c.status.extraAction){delete c.status.extraAction;render();toast(c.name+" 추가 행동!");if(isAI(pi))setTimeout(()=>aiTurnIfNeeded(),350);return}if(p.status.multiAttackStarted){delete p.status.multiAttackStarted;render();toast("스노우: 5회 연속 공격 시작");if(isAI(pi))setTimeout(()=>aiTurnIfNeeded(),350);return}if(p.status.multiAttack>0){p.status.multiAttack--;if(p.status.multiAttack>0){render();toast("스노우 추가 공격 "+p.status.multiAttack+"회 남음");if(isAI(pi))setTimeout(()=>aiTurnIfNeeded(),350);return}}if(c.status.extraAttack){delete c.status.extraAttack;render();toast(c.name+" 추가 공격 가능");if(isAI(pi))setTimeout(()=>aiTurnIfNeeded(),350);return}let idx=S.initiative.indexOf(pi),next=S.initiative[(idx+1)%S.initiative.length];if(next===S.initiative[0]){S.turn++;endRound()}S.active=next;checkEnd();render();aiTurnIfNeeded()}
function checkEnd(){let alivePlayers=S.players.filter(p=>alive(p).length>0);if(alivePlayers.length<=1){let w=alivePlayers[0];if(!w)return true;w.score++;w.coins+=5;log(w.name+" 전투 승리 · 승점 +1 · 코인 +5");if(w.score>=5){S.gameOver=true;S.phase="end";if(window.doriCompleteDailyMission)window.doriCompleteDailyMission("play_card_war");$("winner").innerHTML="🏆 <b>"+w.name+"</b> 승리!";go("end");return true}S.phase="shop";S.active=S.initiative[0];renderShop();return true}return false}
function aiTurnIfNeeded(){
  if(S.phase!=="battle"||!isAI(S.active))return false;
  const pi=S.active;
  setTimeout(()=>{
    if(S.phase!=="battle"||S.active!==pi)return;
    const p=S.players[pi];
    const usable=alive(p).filter(c=>c.cd<=0&&!c.status.stunned);
    if(!usable.length){aiPassTurn(pi);return}
    const leaders=usable.filter(c=>c.type==="leader");
    const chars=usable.filter(c=>c.type==="character");
    const scored=[...usable].map(c=>({c,score:aiCardScore(c,pi)})).sort((a,b)=>b.score-a.score);
    const best=scored[0];
    if(!best||best.score<0){aiPassTurn(pi);return}
    toast("🤖 AI 판단 · "+best.c.name);
    if(best.c.type==="leader")useLeader(best.c,pi);
    else useCharacter(best.c,pi);
  },650);
  return true
}
function renderBattle(){
  go("battle");
  $("status").textContent="TURN "+S.turn+" · ROUND "+S.round;
  $("turn").textContent=S.turn+"턴";
  $("active").textContent=S.players[S.active].name+"의 행동";

  $("arena").innerHTML=S.players.map((p,pi)=>{
    const cards=all(p).map(c=>{
      const isPendingTarget=!!(S.pending&&selectableCards().has(c));
      const isActiveCard=pi===S.active&&c.alive;
      let h=cardHTML(c,isActiveCard||isPendingTarget);
      if(isPendingTarget)h=h.replace('class="card','class="card targetSelectable targetPending');
      else if(isActiveCard)h=h.replace('class="card','class="card battlefieldActive');
      return h.replace('data-card="'+c.id+'"','data-card="'+c.id+'" data-pi="'+pi+'"');
    }).join("");

    return '<div class="player '+(pi===S.active?"active":"")+'">'+
      '<div class="playerHead"><b>'+p.name+(pi===S.active?" · 행동 중":"")+
      '</b><span>◆ '+p.coins+" · 승점 "+p.score+
      '</span></div><div class="cards">'+cards+
      '</div><div class="mini" style="margin-top:7px">덱 '+p.deck.length+
      ' · 예비 '+p.reserve.length+' · 버린 카드 '+p.discard.length+
      '</div></div>';
  }).join("");

  document.querySelectorAll("#arena .card.clickable").forEach(e=>{
    e.onclick=()=>{
      if(S.pending){
        const pi=+e.dataset.pi;
        const c=all(S.players[pi]).find(x=>x.id===e.dataset.card);
        if(c&&selectableCards().has(c)){
          const pending=S.pending;
          clearPending();
          const callbackValue=pending.type==="target"?(pending.arr.find(x=>x&&x.c===c)||{p:S.players[pi],i:pi,c}):c;
          pending.cb(callbackValue);
          render();
        }
        return;
      }

      const c=all(S.players[S.active]).find(x=>x.id===e.dataset.card);
      if(c?.alive){
        if(c.type==="leader") useLeader(c,S.active);
        else useCharacter(c,S.active);
      }
    };
  });

  renderInventory();

  $("actions").innerHTML=
    '<button class="btn" id="detailBtn">📋 전투 상태</button>'+
    '<button class="btn" id="endBtn">행동 종료</button>';

  $("endBtn").onclick=()=>{
    finishAction(
      alive(S.players[S.active])[0]||S.players[S.active].leader,
      S.active
    );
  };

  $("detailBtn").onclick=()=>{
    showModal(
      "현재 전투 상태",
      S.players.map(p=>"<h3>"+p.name+"</h3>"+cardList(p)).join("")
    );
  };
}
function renderInventory(){let p=S.players[S.active];$("inventory").innerHTML=p.items.length?p.items.map((it,i)=>'<button class="itemBtn" data-i="'+i+'">🎴 '+it.name+'</button>').join(""):"<span class=\"mini\">보유 아이템 없음";$("inventory").querySelectorAll("button").forEach(b=>b.onclick=()=>useItem(p,p.items[+b.dataset.i]))}
function drawChar(){return S.charDeck.pop()||cardFrom(C[Math.floor(Math.random()*C.length)])}
function drawLeader(){return S.leaderDeck.pop()||null}
function buyItem(p){let it=drawItem();if(!it){toast("아이템 더미가 비었습니다.");return}p.items.push(it);p.coins--;fxBuy();setTimeout(()=>renderShop(),280)}
function buyPotion(p){if(p.coins<5){toast("코인 부족");return}const targets=alive(p);if(!targets.length){toast("회복할 카드가 없습니다.");return}p.coins-=5;fxBuy();showModal("물약 · 회복할 카드 선택",targets.map((x,i)=>'<button class="itemBtn" data-i="'+i+'">'+x.name+" · HP "+x.hp+"/"+x.baseHp+"</button>").join(""));$("modalBody").querySelectorAll("button").forEach(b=>b.onclick=()=>{let t=targets[+b.dataset.i],before=t.hp;t.hp=t.baseHp;fxHeal(t,t.hp-before);closeModal();setTimeout(()=>renderShop(),300)})}
function buyCharacter(p){if(p.coins<3){toast("코인 부족");return}p.coins-=3;let c=drawChar();p.reserve.push(c);fxBuy();toast(c.name+" 획득 · 예비 카드에 보관");setTimeout(()=>renderShop(),280)}
function buyRandomLeader(p){if(p.coins<7||!S.leaderDeck.length){toast("구매 불가");return}p.coins-=7;p.leaderStock.push(drawLeader());fxBuy();toast("랜덤 지도자 획득");setTimeout(()=>renderShop(),280)}
function buyChosenLeader(p){if(p.coins<12||!S.leaderDeck.length){toast("구매 불가");return}p.coins-=12;showModal("지도자 선택",'<div class="selectGrid">'+S.leaderDeck.map((l,i)=>cardHTML(l,true).replace('data-card="'+l.id+'"','data-card="'+l.id+'" data-li="'+i+'"')).join("")+'</div>');$("modalBody").querySelectorAll(".card").forEach(e=>e.onclick=()=>{let l=S.leaderDeck.splice(+e.dataset.li,1)[0];p.leaderStock.push(l);shuffle(S.leaderDeck);closeModal();fxBuy();setTimeout(()=>renderShop(),280)})}
function aiShopTurn(p){
  if(!isAI(p.id)||S.phase!=="shop")return;
  let purchases=0;
  const spend=()=>{
    if(S.phase!=="shop"||S.active!==p.id)return;
    // AI는 생존 안정성 → 지도자 → 전투력 순으로 구매한다.
    if(p.coins>=7&&!p.leader&&!p.leaderStock.length&&S.leaderDeck.length){
      const candidates=S.leaderDeck.slice().sort((a,b)=>{
        const aa=p.field.filter(c=>c.attr===a.attr).length,bb=p.field.filter(c=>c.attr===b.attr).length;
        return (b.star*6+bb*9+b.baseHp*.08)-(a.star*6+aa*9+a.baseHp*.08);
      });
      const l=candidates[0];
      S.leaderDeck=S.leaderDeck.filter(x=>x!==l);
      p.leaderStock.push(l);
      p.coins-=7;fxBuy();log("🤖 AI 구매 · 랜덤 지도자: "+l.name);p.aiPurchased=true;
      return setTimeout(spend,360);
    }
    if(p.coins>=1&&(p.shopItems||0)<3){
      const it=drawItem();
      if(it){p.items.push(it);p.coins--;p.shopItems=(p.shopItems||0)+1;fxBuy();log("🤖 AI 구매 · 아이템: "+it.name);return setTimeout(spend,300)}
    }
    if(p.coins>=3&&p.reserve.length<2){
      p.coins-=3;p.reserve.push(drawChar());fxBuy();log("🤖 AI 구매 · 캐릭터");return setTimeout(spend,300);
    }
    p.shopItems=0;
    nextShop();
  };
  setTimeout(spend,520);
}
function shopHasPurchase(p){const itemAvailable=(p.shopItems||0)<3&&p.coins>=1&&S.itemDeck.length>0;const potionAvailable=p.coins>=5&&alive(p).length>0;const charAvailable=p.coins>=3&&S.charDeck.length>0;const leaderAvailable=S.leaderDeck.length>0&&(p.coins>=7||p.coins>=12);return itemAvailable||potionAvailable||charAvailable||leaderAvailable}
function renderShop(){go("shop");let p=S.players[S.active];if(!shopHasPurchase(p)){toast("🛒 구매할 수 있는 상품이 없어 자동으로 다음 단계로 넘어갑니다.");setTimeout(()=>nextShop(),550);return}if(isAI(S.active)){aiShopTurn(p);return}$("shopInfo").textContent=p.name+"의 구매 차례 · 구매 후 다음 플레이어로 진행";$("shopCoins").textContent="◆ "+p.coins+" 코인";let arr=[["아이템",1,"아이템 더미 맨 위 1장. 한 구매 단계에서 최대 3회.",()=>buyItem(p)],["물약",5,"아군 캐릭터/지도자 1장의 기본 HP로 회복.",()=>buyPotion(p)],["캐릭터",3,"캐릭터 더미 맨 위 1장. 예비 카드로 보관.",()=>buyCharacter(p)],["랜덤 지도자",7,"지도자 더미 맨 위 1장.",()=>buyRandomLeader(p)],["지도자",12,"지도자 더미에서 원하는 지도자를 확인해 선택하고 나머지는 셔플.",()=>buyChosenLeader(p)]];$("shopGrid").innerHTML=arr.map((x,i)=>'<div class="shop"><h3>'+x[0]+'</h3><div class="price">'+x[1]+' 코인</div><p>'+x[2]+'</p><button class="btn primary" data-buy="'+i+'">구매</button></div>').join("");$("shopGrid").querySelectorAll("button").forEach(b=>b.onclick=()=>{let i=+b.dataset.buy;if(i===0){if((p.shopItems||0)>=3){toast("아이템은 구매 단계당 최대 3개");return}if(p.coins<1){toast("코인 부족");return}p.shopItems=(p.shopItems||0)+1;buyItem(p)}else if(i===1)buyPotion(p);else if(i===2)buyCharacter(p);else if(i===3)buyRandomLeader(p);else buyChosenLeader(p)})}
function nextShop(){let p=S.players[S.active];document.body.classList.add("phaseTransition");setTimeout(()=>document.body.classList.remove("phaseTransition"),650);p.shopItems=0;let idx=S.initiative.indexOf(S.active),next=S.initiative[(idx+1)%S.initiative.length];if(next===S.initiative[0]){S.players.forEach(x=>{x.field=x.field.filter(c=>c.alive);if(!x.deck.length&&x.removedUntilEmpty?.length){x.deck.push(...x.removedUntilEmpty.splice(0));shuffle(x.deck)}while(x.field.length<5&&x.deck.length)x.field.push(x.deck.shift());});S.active=next;beginComposition()}else{S.active=next;renderShop()}}
function start(){S={...S,players:[],charDeck:buildCharDeck(),leaderDeck:buildLeaderDeck(),itemDeck:buildItemDeck(),initiative:[],turn:1,round:1,active:0,phase:"setup",compositionIndex:0,selected:[],pending:null,gameOver:false};for(let i=0;i<S.count;i++){let hand=[];for(let j=0;j<26;j++)hand.push(S.charDeck.pop());S.players.push({id:i,name:S.mode==="pve"?(i===0?"플레이어 1":"AI "+(i+1)):"플레이어 "+(i+1),hand,field:[],deck:[],reserve:[],discard:[],leader:null,leaderStock:[],removedUntilEmpty:[],items:[],coins:0,score:0,status:{},dealing:false,initialDealAnimated:false,selectedLeaderId:null})}let scores=S.players.map(p=>Math.max(...p.hand.map(c=>c.star)));let guard=0;while(new Set(scores).size<S.players.length&&guard++<10000){const groups=new Map();scores.forEach((v,i)=>{if(!groups.has(v))groups.set(v,[]);groups.get(v).push(i)});for(const ids of groups.values())if(ids.length>1)ids.forEach(i=>{scores[i]=S.players[i].hand[Math.floor(Math.random()*S.players[i].hand.length)].star})}if(new Set(scores).size<S.players.length){let used=new Set();for(let i=0;i<scores.length;i++){while(used.has(scores[i]))scores[i]=1+Math.floor(Math.random()*5);used.add(scores[i])}}let order=scores.map((star,i)=>({i,star})).sort((a,b)=>b.star-a.star).map(x=>x.i);S.initiative=order;log("선공 순서: "+order.map(i=>S.players[i].name).join(" → "));beginComposition()}
function init(){document.querySelectorAll("#modes .choice").forEach(e=>e.onclick=()=>{document.querySelectorAll("#modes .choice").forEach(x=>x.classList.remove("selected"));e.classList.add("selected");S.mode=e.dataset.v;updatePreview()});document.querySelectorAll("#counts .choice").forEach(e=>e.onclick=()=>{document.querySelectorAll("#counts .choice").forEach(x=>x.classList.remove("selected"));e.classList.add("selected");S.count=+e.dataset.v;updatePreview()});$("startBtn").onclick=()=>{go("setup");updatePreview();toast("⚔ 전쟁 준비를 시작합니다.");};$("begin").onclick=start;$("again").onclick=()=>{go("setup");updatePreview()};$("homeBtn").onclick=()=>go("home");$("modalClose").onclick=closeModal;$("rulesBtn").onclick=()=>showModal("전체 규칙",rules());$("compReset").onclick=()=>{S.selected=[];renderComposition()};$("compDone").onclick=()=>{let p=S.players[S.compositionIndex];if(S.selected.length!==Math.min(5,p.hand.length)){toast("전장에 배치할 카드 수를 확인하세요.");return}finishComposition(S.compositionIndex)};$("shopDone").onclick=nextShop;updatePreview()}
function updatePreview(){$("preview").textContent=S.count+"인 "+(S.mode==="pvp"?"PvP":"PvE")+" · 26장 캐릭터 비공개 배분 · 전장 5 · 덱 20 · 예비 1 · 지도자는 첫 시작에 지급하지 않음"}
function rules(){return '<ol><li>캐릭터 더미에서 각 플레이어에게 26장을 비공개로 배분합니다.</li><li>각자 가장 높은 별 카드를 공개해 선공 순서를 정합니다. 동률은 재추첨으로 해소합니다.</li><li>26장의 캐릭터 카드 중 전장 5장, 덱 20장, 예비 1장을 구성합니다. <b>첫 게임 시작 시 지도자는 지급하지 않습니다.</b> 이후 구매로 얻은 지도자만 전장에 추가됩니다.</li><li>전투는 초기 선공 순서를 유지합니다. 한 플레이어는 자신의 차례에 살아있는 카드 1장으로 1회 행동합니다. 스킬은 그 카드의 행동입니다.</li><li>카드가 0 HP가 되면 제거되고, 처치자는 해당 카드의 별 수만큼 코인을 얻습니다. 패배자는 대체 카드를 뽑지 않습니다.</li><li>한 플레이어만 전장에 살아남으면 승점 1과 코인 5를 받고 전투를 종료합니다.</li><li>구매 단계는 초기 선공 순서대로 진행합니다. 아이템 1코인, 물약 5코인, 캐릭터 3코인, 랜덤 지도자 7코인, 원하는 지도자 12코인입니다. 아이템은 한 구매 단계에 최대 3회 구매합니다.</li><li>구매가 끝나면 다음 플레이어의 구매 차례입니다. 모두 구매하면 다음 캐릭터 구성으로 돌아갑니다.</li><li>승점 5점에 먼저 도달하면 즉시 게임이 종료됩니다.</li><li>피폭은 영구적이며 일반 디버프 제거로 지워지지 않습니다. 독의 추가 피해 +1은 중첩되지 않습니다. 부활은 기본 HP로 돌아옵니다.</li></ol>'}
if(new URLSearchParams(location.search).get("test")==="1"){window.__DORI_TEST__={grantLeader(playerIndex){const p=S.players[playerIndex];if(!p.leader)p.leader=S.leaderDeck.pop();render();return !!p.leader},forceGameOver(winnerIndex){if(S.phase!=="battle")throw new Error("battle phase required");const winner=S.players[winnerIndex],losers=S.players.filter((_,i)=>i!==winnerIndex);winner.score=4;winner.leader=null;winner.field=winner.field.filter(c=>c.alive);if(!winner.field.length&&winner.deck.length)winner.field.push(winner.deck.shift());if(!winner.field.length)throw new Error("winner has no field card");losers.forEach(p=>{p.score=0;p.leader=null;p.field.forEach(c=>{c.alive=false;c.hp=0});});checkEnd();return {phase:S.phase,gameOver:S.gameOver,winner:winner.name,score:winner.score}},runCoreSmoke(){const original={...S};const results={characters:[],leaders:[],items:[]};const realTimeout=window.setTimeout;window.setTimeout=()=>0;try{S={players:[],initiative:[0,1],active:0,turn:1,round:1,phase:"battle",pending:null,itemDeck:[],charDeck:[],leaderDeck:[],gameOver:false};const mkChar=(def,owner)=>{const c=cardFrom(def);c.cd=0;c.alive=true;c.hp=c.baseHp;c.status={};return c};const mkPlayers=()=>{const p0={id:0,name:"테스트",field:[],deck:[],reserve:[],discard:[],leader:null,leaderStock:[],removedUntilEmpty:[],items:[],coins:0,score:0,status:{}};const p1={id:1,name:"적",field:[],deck:[],reserve:[],discard:[],leader:null,leaderStock:[],removedUntilEmpty:[],items:[],coins:0,score:0,status:{}};S.players=[p0,p1];S.active=0;S.pending=null;return [p0,p1]};for(const def of C){const [p0,p1]=mkPlayers();const actor=mkChar(def,0),ally=mkChar(C.find(x=>x[0]!==def[0]),0),enemy=mkChar(C.find(x=>x[0]!==def[0]),1);p0.field=[actor,ally];p1.field=[enemy];if(def[0]==="광부")S.itemDeck=[{id:"smoke-item",name:"폭탄",desc:""}];try{useCharacter(actor,0);if(S.pending)S.pending.cb(S.pending.arr[0]);clearPending();results.characters.push({name:def[0],ok:true})}catch(e){results.characters.push({name:def[0],ok:false,error:e.message});}}for(const def of L){const [p0,p1]=mkPlayers();const leader=leaderFrom(def);leader.cd1=0;leader.cd2=0;leader.uses=1;leader.heat=5;leader.qi=0;leader.status={};p0.leader=leader;p0.field=[mkChar(C[0],0)];p1.field=[mkChar(C[1],1),mkChar(C[2],1),mkChar(C[3],1)];S.mode="pve";try{useLeader(leader,0);if(S.pending)S.pending.cb(S.pending.arr[0]);clearPending();closeModal();results.leaders.push({name:def.name,ok:true})}catch(e){results.leaders.push({name:def.name,ok:false,error:e.message})}}S.mode="pvp";for(const itemDef of I){const [p0,p1]=mkPlayers();const item={id:"item-"+itemDef[0],name:itemDef[0],desc:itemDef[1]||""};p0.items=[item];if(item.name==="마법의 물약"){const dead=mkChar(C[0],0);dead.alive=false;dead.hp=0;p0.discard=[dead]}try{useItem(p0,item);if(S.pending){const target=S.pending.type==="target"?(S.pending.arr.find(x=>x&&x.c)?.c||S.pending.arr[0]):S.pending.arr[0];if(target!=null)S.pending.cb(target)}clearPending();closeModal();results.items.push({name:item.name,ok:true})}catch(e){results.items.push({name:item.name,ok:false,error:e.message})}}results.counts={characters:C.length,leaders:L.length,items:I.length};return results}finally{window.setTimeout=realTimeout;S=original;render()}}};}
window.addEventListener("load",init);
})();