"use strict";
const LS = window.localStorage;

// Magic Link: принимаем #t=<jwt>, #token=<jwt> или ?t=<jwt>, сохраняем и очищаем URL
(function absorbMagicToken(){
  const rawHash = (location.hash || "").replace(/^#/, "");
  const hashParams = new URLSearchParams(rawHash);
  const searchParams = new URLSearchParams(location.search || "");
  const magic = (hashParams.get("t") || hashParams.get("token") || searchParams.get("t") || "").trim();
  if(magic){
    LS.setItem("be_token", magic);
    try{ history.replaceState(null, "", location.pathname); }catch(_){}
  }
})();

// адрес API: сохранённый → иначе тот же origin (приложение отдаёт nginx с /app)
function baseUrl(){
  const saved = (LS.getItem("be_base")||"").trim().replace(/\/+$/,"");
  if(saved) return saved;
  // На домене API отдаёт тот же nginx — относительные пути (потом HTTPS).
  // По IP в локальной сети статику отдаёт nginx на :80, а API слушает :8010 —
  // обращаемся туда напрямую.
  const h = location.hostname;
  if(h.endsWith("duckdns.org") || h === "") return "";
  if(h.endsWith("github.io")) return "https://ellen-college-solaris-yellow.trycloudflare.com";
  return location.protocol + "//" + h + ":8010";
}
function token(){ return LS.getItem("be_token") || ""; }

async function api(path, opts={}){
  const headers = opts.headers || {};
  if(token()) headers["Authorization"] = "Bearer "+token();
  if(opts.body) headers["Content-Type"] = "application/json";
  let res;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try{
    res = await fetch(baseUrl()+path, {...opts, headers, signal: ctrl.signal});
  }catch(e){
    throw new Error("Нет связи с сервером");
  }finally{
    clearTimeout(timer);
  }
  if(res.status === 401){ if(headers.Authorization === "Bearer "+token()) logout(); throw new Error("Сессия истекла — войдите заново"); }
  if(!res.ok){
    let d=""; try{ d=(await res.json()).detail||""; }catch(_){}
    throw new Error(d || ("Ошибка сервера ("+res.status+")"));
  }
  try{ return await res.json(); }catch(_){ return {}; }
}

