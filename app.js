"use strict";
const stages=["public","compare","restricted","station","shelf","cabinet","complete"];
let unlocked=0;try{unlocked=Math.max(0,Math.min(6,Number(localStorage.getItem("ard-ch1")||0)||0))}catch(e){}let current=0;
const view=document.getElementById("view");const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function digest(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,"0")}
function doc(r){return `<article><small>${esc(r.id)} | ${esc(r.date)} | LEVEL ${esc(r.level)}</small><h3>${esc(r.title)}</h3><pre>${esc(r.body)}</pre><a href="documents/${esc(r.id)}.txt" download>Сохранить копию</a></article>`}
const VOICE_TRANSCRIPTS={"RX07-016": "Field station four. All clocks stopped at six forty. Do not correct the original record.\n\nПеревод: Полевая станция четыре. Все часы остановились в шесть сорок. Не исправляйте исходную запись.", "RX07-024": "This is Reed. The date is not a typing error. Preserve the paper copy. The next transmission uses short and long tones.\n\nПеревод: Это Рид. Дата — не опечатка. Сохраните бумажную копию. В следующей передаче используются короткие и длинные тоны."};
const audio=(id,desc)=>`<article><h3>${id}</h3><p>${desc}</p><audio controls preload="none" src="audio/${id}.wav"></audio><a href="audio/${id}.wav" download>WAV / копия</a>${VOICE_TRANSCRIPTS[id]?`<details><summary>Стенограмма / восстановленная копия</summary><pre>${esc(VOICE_TRANSCRIPTS[id])}</pre></details>`:""}</article>`;
const config=[
  [
    "Публичный каталог",
    "Дело 014. Электронная копия нормализована. Сверка оригинала не завершена.",
    "compare",
    "Год исходной записи",
    ""
  ],
  [
    "Отдел сверки / 014",
    "Регистр допуска / редакция 1962. Замена регламента не зарегистрирована.",
    "restricted",
    "Служебный ключ",
    ""
  ],
  [
    "Закрытая опись / 01",
    "Запрос Рида оставлен без ответа. Источник резервной передачи не подтверждён.",
    "station",
    "Идентификатор источника",
    ""
  ],
  [
    "Резервный канал / станция 04",
    "Контрольная плёнка и резервные передачи. Индекс полки утрачен.",
    "shelf",
    "Маркировка полки",
    ""
  ],
  [
    "Полка / контрольные материалы",
    "Получена резервная лента. Номер описи A не восстановлен.",
    "cabinet",
    "Регистрационный номер A",
    ""
  ],
  [
    "Опись A / цифровая копия",
    "Сопряжение с описью B: запись неполная.",
    "complete",
    "Регистрационный номер B",
    ""
  ],
  [
    "Сверка завершена",
    "Цифровая запись подтверждена. Оригинал описи B хранится отдельно. Дело передано в отдел исчезнувших мест.",
    null,
    null,
    null
  ]
];
function show(i){current=Math.min(unlocked,Math.max(0,i));const [title,desc,next,label,hint]=config[current];let content=`<h2>${title}</h2><p>${desc}</p>`;if(current===0)content+=`<label>Поиск по номеру дела <input id="search" placeholder="ARD-83-014"></label><div id="list"></div>`;else content+=RECORDS.filter(r=>r.gate===stages[current]).map(doc).join("");if(current===2)content+=audio("RX07-016","Полевой отчёт / голосовой канал.");if(current===3)content+=audio("RX07-024","Резервная передача / Д. Рид.")+audio("RX07-030","Резервная лента / тоновый канал.")+`<article><h3>CONTROL-04</h3><video controls preload="metadata" src="video/CONTROL-04.mp4"></video><a href="video/CONTROL-04.mp4" download>Скачать плёнку</a></article>`;if(current===4)content+=`<p><button id="returnStation">Повторить аудио / плёнку</button></p>`;if(next){content+=`<article><h3>Служебная сверка</h3><form id="gate"><label>${label}<br><input id="answer" autocomplete="off" required></label><button type="submit">Проверить</button></form><p id="feedback" role="status"></p>${hint?`<details><summary>Справка оператора</summary>${esc(hint)}</details>`:""}</article>`}if(current===6)content+=`<article><a href="missing/index.html">Отдел исчезнувших мест / NODE 02</a><p>Регистрационная маркировка сохранена в оригинале передаточной описи B.</p></article>`;if(current<unlocked)content+=`<button id="forward">Следующий открытый раздел</button>`;view.innerHTML=content;if(current===0){const update=()=>{const q=document.getElementById("search").value.trim().toLowerCase();document.getElementById("list").innerHTML=RECORDS.filter(r=>r.gate==="public"&&(!q||(r.id+" "+r.title).toLowerCase().includes(q))).map(doc).join("")||"Записей не найдено."};document.getElementById("search").addEventListener("input",update);update()}if(next)document.getElementById("gate").onsubmit=e=>{e.preventDefault();const val=document.getElementById("answer").value.trim().toUpperCase();if(digest(val)!==GATES[next]){document.getElementById("feedback").textContent="Сверка не пройдена. Проверьте оригинал.";return}unlocked=Math.max(unlocked,current+1);try{localStorage.setItem("ard-ch1",String(unlocked))}catch(e){}show(current+1)};if(document.getElementById("forward"))document.getElementById("forward").onclick=()=>show(current+1);if(document.getElementById("returnStation"))document.getElementById("returnStation").onclick=()=>show(3)}
document.getElementById("home").onclick=()=>show(0);document.getElementById("back").onclick=()=>show(current-1);document.getElementById("reset").onclick=()=>{if(confirm("Сбросить только открытые разделы этого браузера?")){unlocked=0;try{localStorage.removeItem("ard-ch1")}catch(e){}show(0)}};show(unlocked);
