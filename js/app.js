// Builds the card from config.js. You normally don't need to edit this file.
(function () {
  const W = window.WEDDING;
  const $ = (id) => document.getElementById(id);
  const ICONS = { haldi: "🌼", mehndi: "🌿", sangeet: "🎶", cocktail: "🥂", wedding: "🪔", reception: "✨", puja: "🙏" };
  const fmtDate = (s, opts) => new Date(s).toLocaleString("en-IN", opts);
  const initials = (W.groom[0] + W.bride[0]).toLowerCase();

  document.body.classList.add("theme-" + (W.theme || "maroon"), "locked");
  document.title = `${W.groom} & ${W.bride} · Wedding Invitation`;

  // ---------- text ----------
  $("seal-initials").textContent = initials;
  $("cover-names").textContent = `${W.groom} & ${W.bride}`;
  $("groom").textContent = W.groom;
  $("bride").textContent = W.bride;
  $("invite").textContent = W.invite;
  $("groom-parents").textContent = W.groomParents || "";
  $("bride-parents").textContent = W.brideParents || "";
  $("footer-names").textContent = `${W.groom[0]} & ${W.bride[0]}`;
  $("hashtag").textContent = W.hashtag || "";
  $("venue").textContent = W.venue;
  $("city").textContent = W.city;
  $("maps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(W.mapsQuery || W.venue);
  $("monogram").innerHTML = W.coverPhoto
    ? `<img src="${W.coverPhoto}" alt="${W.groom} and ${W.bride}">`
    : `<div class="mono"><span class="mono-l">${initials[0]}</span><span class="mono-amp">&amp;</span><span class="mono-l">${initials[1]}</span></div>`;

  // ---------- story ----------
  if (!W.story || !W.story.length) $("story-section").remove();
  else $("story").innerHTML = W.story.map((s) => `<li><div class="yr">${s.year}</div><h3>${s.title}</h3><p>${s.text}</p></li>`).join("");

  // ---------- events ----------
  const gcal = (e) => {
    const d = new Date(e.date), end = new Date(d.getTime() + 3 * 3600e3);
    const z = (x) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(`${e.name}: ${W.groom} & ${W.bride}`) +
      `&dates=${z(d)}/${z(end)}&location=` + encodeURIComponent(e.place);
  };
  $("events").innerHTML = W.events.map((e) => `
    <div class="event">
      <div class="ico">${ICONS[e.icon] || "💫"}</div>
      <div>
        <h3>${e.name}</h3>
        <p class="when">${fmtDate(e.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · <span style="white-space:nowrap">${fmtDate(e.date, { hour: "numeric", minute: "2-digit" })}</span></p>
        <p class="where">${e.place}</p>${e.note ? `<p class="note">${e.note}</p>` : ""}
      </div>
      <a class="cal" href="${gcal(e)}" target="_blank" rel="noopener" title="Add to calendar" aria-label="Add ${e.name} to calendar">📅</a>
    </div>`).join("");

  // ---------- gallery ----------
  if (!W.photos || !W.photos.length) $("gallery-section").remove();
  else {
    $("gallery").innerHTML = W.photos.map((p) => `<img src="${p}" loading="lazy" alt="">`).join("");
    $("gallery").addEventListener("click", (ev) => {
      if (ev.target.tagName !== "IMG") return;
      const lb = document.createElement("div");
      lb.className = "lightbox";
      lb.innerHTML = `<img src="${ev.target.src}" alt="">`;
      lb.onclick = () => lb.remove();
      document.body.appendChild(lb);
    });
  }

  // ---------- RSVP → WhatsApp ----------
  $("rsvp-events").insertAdjacentHTML("beforeend", (W.rsvpEvents || []).map((n) => `<label><input type="checkbox" name="ev" value="${n}" checked> ${n}</label>`).join(""));
  $("rsvp").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const evs = f.getAll("ev").join(", ") || "—";
    const msg = `Namaste! 🙏 RSVP for ${W.groom} & ${W.bride}'s wedding\nName: ${f.get("name")}\nGuests: ${f.get("guests")}\nAttending: ${evs}`;
    window.open(`https://wa.me/${W.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`, "_blank");
  });

  // ---------- scratch card ----------
  const wd = new Date(W.weddingDate);
  $("scratch-date").innerHTML = `<div class="dow">${fmtDate(wd, { weekday: "long" }).toUpperCase()}</div><div class="day">${fmtDate(wd, { day: "numeric", month: "short" })}</div><div class="rest">${wd.getFullYear()} · ${fmtDate(wd, { hour: "numeric", minute: "2-digit" })}</div>`;
  const cv = $("scratch-canvas"), ctx = cv.getContext("2d");
  let revealed = false;
  function paintFoil() {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "#8A6226"); g.addColorStop(0.5, "#E6C98A"); g.addColorStop(1, "#A9803C");
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 6;
    for (let x = -r.height; x < r.width; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + r.height, r.height); ctx.stroke(); }
    ctx.strokeStyle = "rgba(74,14,30,.35)"; ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, r.width - 20, r.height - 20);
    ctx.fillStyle = "#4E0E1E"; ctx.font = "600 15px Montserrat, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SCRATCH HERE", r.width / 2, r.height / 2 + 6);
    ctx.globalCompositeOperation = "destination-out";
  }
  function scratchAt(e) {
    if (revealed) return;
    const r = cv.getBoundingClientRect();
    ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 26, 0, Math.PI * 2); ctx.fill();
  }
  function checkDone() {
    if (revealed) return;
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let clear = 0; for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
    if (clear / (d.length / 64) > 0.45) { revealed = true; cv.style.opacity = 0; setTimeout(() => cv.remove(), 700); startCountdown(); burst(40); }
  }
  let down = false;
  cv.addEventListener("pointerdown", (e) => { down = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
  cv.addEventListener("pointermove", (e) => down && scratchAt(e));
  cv.addEventListener("pointerup", () => { down = false; checkDone(); });

  function startCountdown() {
    $("countdown").hidden = false;
    const tick = () => {
      let s = Math.max(0, Math.floor((wd - Date.now()) / 1000));
      $("cd-d").textContent = Math.floor(s / 86400); s %= 86400;
      $("cd-h").textContent = Math.floor(s / 3600); s %= 3600;
      $("cd-m").textContent = Math.floor(s / 60);
      $("cd-s").textContent = s % 60;
    };
    tick(); setInterval(tick, 1000);
  }

  // ---------- petals (marigold petals falling) ----------
  const petals = document.querySelector(".petals");
  function petal() {
    const p = document.createElement("div");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    p.style.animationDuration = 6 + Math.random() * 6 + "s";
    p.style.transform = `scale(${0.6 + Math.random() * 0.7})`;
    petals.appendChild(p); setTimeout(() => p.remove(), 13000);
  }
  function burst(n) { for (let i = 0; i < n; i++) setTimeout(petal, i * 40); }

  // ---------- music ----------
  const audio = $("music"), btn = $("music-btn");
  if (W.music) { audio.src = W.music; btn.hidden = false; }
  btn.onclick = () => (audio.paused ? audio.play() : audio.pause());
  audio.onplay = () => btn.classList.add("playing");
  audio.onpause = () => btn.classList.remove("playing");

  // ---------- open the cover ----------
  let petalTimer = null;
  const cover = $("cover");
  function openCover() {
    if (cover.classList.contains("open")) return;
    cover.classList.add("open");
    document.body.classList.remove("locked");
    if (W.music) audio.play().catch(() => {});
    paintFoil(); burst(60);
    petalTimer = setInterval(petal, 900);
    setTimeout(() => clearInterval(petalTimer), 20000);
  }
  cover.addEventListener("click", openCover);
  cover.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCover(); } });

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
