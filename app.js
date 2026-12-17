const $=id=>document.getElementById(id);
const KEY="fortune-birth";

// 문자열 → 32비트 해시, mulberry32 난수
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function todayStr(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function zodiacOf(m,d){
  const k=m*100+d;let res=ZODIAC[0]; // 12/22~1/19 염소자리
  for(const z of ZODIAC.slice(1))if(k>=z[2][0]*100+z[2][1])res=z;
  if(k>=1222)res=ZODIAC[0];
  return res;
}
function animalOf(y){return ANIMALS[y%12]}

function makeFortune(birth,date){
  const r=rng(hash(date+"|"+birth));
  const score=()=>Math.round(40+r()*60);
  const pick=a=>a[Math.floor(r()*a.length)];
  const level=s=>s>=90?3:s>=75?2:s>=60?1:0;
  const cats=[["total","총운","🌈"],["love","애정운","💗"],["money","금전운","💰"],["work","직장/학업운","📚"]].map(([k,n,e])=>{
    const s=score();return{key:k,name:n,emoji:e,score:s,msg:pick(MSG[k][level(s)])}});
  const color=pick(COLORS);
  const nums=new Set();while(nums.size<3)nums.add(1+Math.floor(r()*45));
  return{cats,color,nums:[...nums].sort((a,b)=>a-b),dir:pick(DIRECTIONS),item:pick(ITEMS),tip:pick(TIPS),
    time:`${9+Math.floor(r()*10)}시`};
}
const stars=s=>"★".repeat(Math.round(s/20))+"☆".repeat(5-Math.round(s/20));

let lastText="";
function render(birth){
  const [y,m,d]=birth.split("-").map(Number);
  const date=todayStr(),f=makeFortune(birth,date);
  const z=zodiacOf(m,d),an=animalOf(y);
  $("zodiac").textContent=`${z[1]} ${z[0]}`;
  $("animal").textContent=`${ANIMAL_EMOJI[an]} ${an}띠`;
  const t=f.cats[0];
  $("total-score").innerHTML=`${t.score}<small>점</small><div class="stars">${stars(t.score)}</div>`;
  $("total-msg").textContent=t.msg;
  $("categories").innerHTML=f.cats.slice(1).map(c=>`<div class="card"><div class="cat-title">${c.emoji} ${c.name}</div><div class="cat-score">${c.score}점 ${stars(c.score)}</div><div class="bar"><i data-w="${c.score}"></i></div><p class="cat-msg">${c.msg}</p></div>`).join("");
  $("lucky").innerHTML=`<li>행운의 색<b><span class="dot" style="background:${f.color[1]}"></span>${f.color[0]}</b></li><li>행운의 숫자<b>${f.nums.join(" · ")}</b></li><li>행운의 방향<b>🧭 ${f.dir}</b></li><li>행운의 아이템<b>${f.item}</b></li><li>행운의 시간<b>⏰ ${f.time}</b></li>`;
  $("tip").textContent=f.tip;
  lastText=[`🔮 ${date} 오늘의 운세`,`${z[1]} ${z[0]} / ${an}띠`,"",
    ...f.cats.map(c=>`${c.emoji} ${c.name} ${c.score}점 - ${c.msg}`),"",
    `🍀 행운의 색 ${f.color[0]} · 숫자 ${f.nums.join(", ")} · 방향 ${f.dir} · 아이템 ${f.item}`,`💬 ${f.tip}`].join("\n");
  $("form-card").classList.add("hidden");$("result").classList.remove("hidden");
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll(".bar i").forEach(i=>i.style.width=i.dataset.w+"%")));
  window.scrollTo(0,0);
}
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),1800)}

const now=new Date();
$("today").textContent=`${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일 ${"일월화수목금토"[now.getDay()]}요일`;
$("birth").max=todayStr();
const saved=localStorage.getItem(KEY);if(saved)$("birth").value=saved;
$("form").addEventListener("submit",e=>{e.preventDefault();const b=$("birth").value;if(!b)return;localStorage.setItem(KEY,b);render(b)});
$("back").onclick=()=>{$("result").classList.add("hidden");$("form-card").classList.remove("hidden")};
$("copy").onclick=async()=>{
  try{await navigator.clipboard.writeText(lastText)}catch{
    const t=document.createElement("textarea");t.value=lastText;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove()}
  toast("복사했어요! 친구에게 붙여넣기 해보세요 💌");
};
