(() => {
  const css = `#aiBtn{position:fixed;right:16px;bottom:16px;z-index:20;border:0;border-radius:99px;padding:14px 20px;font:inherit;font-weight:800;color:#fff;background:#e8590c;box-shadow:0 5px 0 #a83f06,0 10px 24px rgba(0,0,0,.3);cursor:pointer}
#ai{position:fixed;right:16px;bottom:84px;z-index:20;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100dvh - 110px));background:#fff;border-radius:16px;box-shadow:0 20px 50px rgba(20,33,61,.35);display:flex;flex-direction:column;overflow:hidden}
#ai[hidden]{display:none}
#ai .head{background:#14213d;color:#fff;padding:10px 14px;font-weight:700}
#ai .head small{display:block;font-weight:400;opacity:.8}
#ai .opts{display:flex;gap:8px;padding:8px;border-bottom:1px solid #e9e4d6;font-size:.85rem;align-items:center;flex-wrap:wrap}
#ai select{width:auto;padding:5px}
#ai .log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
#ai .log p{white-space:pre-wrap;overflow-wrap:anywhere;padding:9px 12px;border-radius:12px;background:#f1eee5;max-width:90%}
#ai .log p.men{align-self:flex-end;background:#14213d;color:#fff}
#ai form{display:flex;gap:6px;padding:8px;background:none;box-shadow:none;max-width:none;border-radius:0}
#ai form input{flex:1;min-width:0;font-size:16px}
#ai form button,#ai .opts button{border:2px solid #14213d;background:#fff;color:#14213d;border-radius:10px;padding:6px 10px;font:inherit;cursor:pointer}
#ai .opts button[aria-pressed=true]{background:#14213d;color:#fff}`;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  document.head.append(el("style", {textContent: css}));

  const url = (SAYT.ai || "").trim();
  const log = el("div", {className: "log"}); log.setAttribute("aria-live", "polite");
  const rejim = el("select", {ariaLabel: "Mavzu"}, ...["Markaz haqida", "Ingliz tili", "Matematika"].map(t => el("option", {textContent: t})));
  const til = el("select", {ariaLabel: "Ovoz tili"}, el("option", {value: "uz-UZ", textContent: "Ovoz: o'zbek"}), el("option", {value: "en-US", textContent: "Ovoz: English"}));
  const ovoz = el("button", {type: "button", textContent: "🔊 O'qib berish"}); ovoz.setAttribute("aria-pressed", "false");
  const input = el("input", {placeholder: "Savolingizni yozing...", maxLength: 1500, ariaLabel: "Savol"});
  const mic = el("button", {type: "button", textContent: "🎤", ariaLabel: "Gapirish"});
  const form = el("form", {}, mic, input, el("button", {textContent: "➤", ariaLabel: "Yuborish"}));
  const panel = el("div", {id: "ai", hidden: true},
    el("div", {className: "head"}, "AI yordamchi", el("small", {textContent: url ? "Bu sun'iy intellekt, xato qilishi mumkin. Shaxsiy ma'lumot yozmang." : "Oddiy rejim: faqat markaz haqidagi savollarga javob beradi."})),
    el("div", {className: "opts"}, ...(url ? [rejim] : []), til, ovoz), log, form);
  const btn = el("button", {id: "aiBtn", textContent: "💬 Yordamchi"});
  btn.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) input.focus(); else window.speechSynthesis?.cancel(); };
  document.body.append(panel, btn);

  const yoz = (matn, men) => { const p = el("p", {textContent: matn, className: men ? "men" : ""}); log.append(p); log.scrollTop = log.scrollHeight; return p; };
  yoz("Assalomu alaykum! Kurslar, narxlar, dars kunlari yoki manzil haqida so'rang.");

  // Server ulanmagan paytdagi oddiy javoblar (saytdagi ma'lumotdan)
  function oddiy(savol) {
    const s = savol.toLowerCase(), j = [];
    if (/narx|qancha|pul|to'lov/.test(s)) j.push(SAYT.kurslar.map(k => `${k.nom}: ${k.narx}`).join("\n") + (SAYT.paket ? `\nIkkala kurs: ${SAYT.paket}` : ""));
    if (/kun|vaqt|soat|jadval|qachon/.test(s)) j.push(SAYT.jadval.map(r => `${r.kurs}: ${r.kunlar}, ${r.vaqt}`).join("\n"));
    if (/manzil|qayer|joyla/.test(s)) j.push("Manzil: " + SAYT.manzil);
    if (/telefon|raqam|aloqa|bog'lan/.test(s)) j.push("Telefon: " + SAYT.telefon);
    if (/telegram|nik/.test(s)) j.push("Telegram: " + (SAYT.telegram ? "@" + SAYT.telegram : "hali kiritilmagan"));
    if (/instagram|nik/.test(s)) j.push("Instagram: " + (SAYT.instagram ? "@" + SAYT.instagram : "hali kiritilmagan"));
    if (/ustoz|o'qituvchi|kim o'tadi/.test(s)) j.push(SAYT.ustozlar.map(u => `${u.ism}: ${u.fan}`).join("\n"));
    if (/kurs/.test(s) && !j.length) j.push(SAYT.kurslar.map(k => `${k.nom}: ${k.tavsif}`).join("\n"));
    return j.join("\n\n") || "Bu savolga hozircha javob bera olmayman. Narx, jadval, manzil, telefon yoki ustozlar haqida so'rang.";
  }

  function oqi(matn) {
    if (ovoz.getAttribute("aria-pressed") !== "true" || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const lang = til.value.slice(0, 2);
   const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(lang)) || (lang === "uz" ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("tr")) : null);
    if (!voice) { yoz("Qurilmangizda bu til uchun ovoz yo'q, javob faqat yozma ko'rinadi."); return; }
    const u = new SpeechSynthesisUtterance(matn); u.voice = voice; u.lang = voice.lang;
    speechSynthesis.speak(u);
  }
  ovoz.onclick = () => { const yoniq = ovoz.getAttribute("aria-pressed") !== "true"; ovoz.setAttribute("aria-pressed", yoniq); if (!yoniq) window.speechSynthesis?.cancel(); };

  const tarix = [];
  let band = false;
  form.onsubmit = async e => {
    e.preventDefault();
    const savol = input.value.trim();
    if (!savol || band) return;
    input.value = ""; yoz(savol, true);
    if (!url) { const j = oddiy(savol); yoz(j); oqi(j); return; }
    band = true;
    const kutish = yoz("Yozmoqda...");
    tarix.push({role: "user", content: savol});
    try {
      const r = await fetch(url, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({rejim: rejim.value, messages: tarix.slice(-9)})});
      const d = await r.json();
      if (!r.ok || !d.javob) throw new Error(d.xato);
      kutish.textContent = d.javob; tarix.push({role: "assistant", content: d.javob}); oqi(d.javob);
    } catch (err) {
      tarix.pop(); kutish.textContent = err.message || "Ulanib bo'lmadi. Birozdan keyin urinib ko'ring.";
    }
    band = false; log.scrollTop = log.scrollHeight;
  };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) mic.hidden = true;
  else {
    const rec = new SR(); let tinglayapti = false;
    rec.onresult = e => { input.value = e.results[0][0].transcript; form.requestSubmit(); };
    rec.onerror = () => yoz("Ovozni eshita olmadim. Mikrofonga ruxsat bering yoki yozib yuboring.");
    rec.onend = () => { tinglayapti = false; mic.textContent = "🎤"; };
    mic.onclick = () => {
      if (tinglayapti) return rec.stop();
      window.speechSynthesis?.cancel(); rec.lang = til.value; rec.start(); tinglayapti = true; mic.textContent = "⏹";
    };
  }
})();
