const mediaURLs = new Map();
function getMediaURL(path) {
  if (!path.startsWith("data:")) return path;
  if (!mediaURLs.has(path)) {
    const encoded = path.indexOf(",");
    const raw = atob(path.slice(encoded + 1));
    const bytes = new Uint8Array(raw.length);
    for (let n = 0; n < raw.length; n++) bytes[n] = raw.charCodeAt(n);
    mediaURLs.set(
      path,
      URL.createObjectURL(
        new Blob([bytes], { type: path.slice(5, path.indexOf(";")) }),
      ),
    );
  }
  return mediaURLs.get(path);
}
const stage = document.querySelector("#stage");
let step = 0,
  locked = false;
const button = (label) => `<button class="pill" id="next">${label}</button>`;
const pages = [
  {
    color: "#ffe0ee",
    kind: "birthday",
    html: `<small>FOR MY LIFELINE  ·  YES IT'S YOU</small><div class="birthday-art" aria-hidden="true"><svg viewBox="0 0 160 116" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path d="M22 105H138M32 104V73Q32 65 40 65H120Q128 65 128 73V104M32 77Q40 90 48 77Q56 90 64 77Q72 90 80 77Q88 90 96 77Q104 90 112 77Q120 90 128 77M46 65V46Q46 40 52 40H108Q114 40 114 46V65M46 50Q54 60 63 50Q71 60 80 50Q89 60 97 50Q106 60 114 50M76 40V23H84V40"/>
<path fill="currentColor" d="M80 18Q72 15 81 4Q88 15 80 18M80 100C60 86 79 84 80 90C83 84 99 86 80 100M23 32L25 40L32 42L25 44L23 52L21 44L14 42L21 40ZM132 16L134 23L141 25L134 27L132 34L130 27L123 25L130 23Z"/></svg></div><h1>Happy Birthday,<br><em>Mitthuu!</em></h1><p>I tried fitting everything I love about you into a birthday card. I ran out of room.</p>${button("Open your birthday surprise  ♡")}`,
  },
  {
    color: "#ffd5e8",
    kind: "envelope",
    html: `<small>BIRTHDAY POST  ·  FOR YOUR EYES ONLY</small><h1>To <em>my lifeline</em></h1><button class="envelope" id="next" aria-label="Break the seal and open your letter"><span class="insert">Muski,</span><span class="seal">♥</span></button><p>I can almost see you smiling already.</p><small>TAP THE HEART TO OPEN</small>`,
  },
  {
    color: "#fff1cf",
    kind: "letter",
    html: `<article class="paper"><small>My Sweetu</small><h2>Happy birthday,<br><em>my love.</em></h2><p>Many Many Happy returns of the day, God Bless you aur tu hamesha khush rahe tujhe har vo happiness mile jo tu deserve karti h, aur aaj ka din tere liye itna special ho ki tune kabhi socha bhi na ho. </p><p>Aaj teri birthday wish kya hai, woh toh mujhe nahi pata. Meri wish hai ki iss saal tujhe itni khushiyaan milein ki tu hamesh yhi bole, “Sun, ek aur achhi news hai!” aur itna sunte hi mai toh double khush ho jaunga</p><p class="signature">Love you, birthday girl. ♡</p></article>${button("Turn the page →")}`,
  },
  {
    color: "#e6d9ff",
    kind: "story",
    html: `<small>THREE STARS  ·  THREE LITTLE CONFESSIONS</small><h2>Of all the stars,<br><em>you are my favorite.</em></h2><div class="stars">${[1, 2, 3].map((i) => `<button data-star="${i - 1}" aria-label="Read confession ${i}">✦</button>`).join("")}</div><p id="secret" aria-live="polite">Ab in Stars pe click kar, Kuch h tere liye</p>${button("Keep reading →")}`,
  },
  {
    color: "#ffdfeb",
    kind: "letter",
    html: `<article class="paper"><small>THINGS I LOVE ABOUT YOU</small><h2>Your little <em>magic.</em></h2><p>Tera Meri har baat pe na bolna (vaise to ye meri galti h). Ab to itna badh gya h ki Haa sunne ki toh aadat hi nhi rhi😂, Vaise mujhe teri ye aadat achii lagne lag gyi ab toh, Par har baar nhi😑</p><p>I hope you know you can call me on the days you have no words, too. I’ll stay on the line with you. Aur Call krna hai🤨</p><p class="signature">With all my love, Aadi ♡</p></article>${button("There is more ♡")}`,
  },
  {
    color: "#d9f4ff",
    kind: "memory",
    html: `<small>FROM MY CAMERA ROLL  ·  FOR YOUR BIRTHDAY</small><div class="prints"></div><h2>My favourite <em>gift.</em></h2><p>ye hamare kuch moments, October-December-October, Teeno pics mein tera ek alag look. Sach mein yarr mai kitna lucky hu jo tu meri life mein aayi, jo tu mili.</p>${button("Open our birthday album  ♡")}`,
  },
  {
    color: "#ffe4ed",
    kind: "gallery",
    html: `<small>YOUR BIRTHDAY ALBUM  ·  23 PHOTOS</small><h2>Little moments <em>with you.</em></h2><div class="albumNav"><button id="earlier" aria-label="Previous chapter">←</button><span id="chapter" aria-live="polite"></span><button id="later" aria-label="Next chapter">→</button></div><div class="memory-grid"></div><div class="albumActions"><button id="watch">▷ Play all 23</button>${button("Time for cake  →")}</div>`,
  },
  {
    color: "#fff0b9",
    kind: "wish",
    html: `<small>IT’S CAKE TIME, SWEETU</small><h2>Make a <em>wish.</em></h2><div class="cake" role="button" tabindex="0" aria-label="Blow out the candles"><svg viewBox="0 0 300 236" aria-hidden="true">
<defs>
<linearGradient id="berry"><stop stop-color="#b9466d"/><stop offset=".26" stop-color="#f78aa0"/><stop offset=".55" stop-color="#ffa8b5"/><stop offset="1" stop-color="#c45172"/></linearGradient>
<linearGradient id="cream" x2="0" y2="1"><stop stop-color="#ffffef"/><stop offset="1" stop-color="#ffdfca"/></linearGradient>
<g id="stick"><rect x="-6" y="0" width="12" height="51" rx="3" fill="#fff0d5"/><path d="M-6 7L6 1M-6 19L6 13M-6 31L6 25M-6 43L6 37" stroke="#f47392" stroke-width="5"/><path d="M0 0V-6" stroke="#69314a" stroke-width="2"/></g>
</defs>
<ellipse cx="150" cy="211" rx="142" ry="22" fill="#eaac82"/><ellipse cx="150" cy="206" rx="142" ry="22" fill="#fff1d9"/>
<path d="M36 108H264V199C264 227 36 227 36 199Z" fill="url(#berry)"/>
<path d="M36 176C76 194 224 194 264 176" fill="none" stroke="#ffedd1" stroke-width="12"/>
<path d="M36 108Q36 96 150 96Q264 96 264 108V135C264 153 244 153 244 139C244 129 228 129 228 143C228 170 207 170 207 142C207 130 189 130 189 142C189 155 171 155 171 142C171 132 154 132 154 142C154 155 133 155 133 142C133 132 116 132 116 142C116 160 96 160 96 142C96 130 79 130 79 142C79 170 58 170 58 139C58 129 47 129 47 138C47 149 36 147 36 135Z" fill="url(#cream)"/>
<ellipse cx="150" cy="107" rx="114" ry="20" fill="#fff8e6"/>
${[100, 150, 200].map((x, i) => `<g transform="translate(${x} ${i === 1 ? 39 : 56})"><use href="#stick"/><path class="fire" d="M0 -4Q-17 -7 2 -32Q17 -7 0 -4" fill="#ffca55"/><path class="fire" d="M0 -4Q-8 -6 1 -20Q8 -5 0 -4" fill="#fffde2"/></g>`).join("")}
<g fill="#ff6991">${Array.from({ length: 20 }, (_, i) => `<circle cx="${50 + i * 10}" cy="${107 + Math.sin(i * 35) * 6}" r="2"/>`).join("")}</g>
<text x="150" y="180" fill="#8b2143" text-anchor="middle" font-family="Ink" font-size="28">Muskan</text></svg></div><p>Close your eyes, make a wish, then tap the cake. First slice teri, Arrey! Tu toh cake khati hi nhi, Mtlb mujhe hi khilana padega tujhe</p>${button("Blow out the candles ✦")}`,
  },
  {
    color: "#ffe0f0",
    kind: "wish",
    html: `<small>THREE WISHES FOR YOUR YEAR AHEAD</small><h2>Happy birthday, <em>Muskan!</em></h2><div class="balloons">${["rose", "gold", "lilac"].map((c, i) => `<button class="${c}" data-balloon="${i}" aria-label="Open birthday wish ${i + 1}"><span>♡</span></button>`).join("")}</div><p id="birthdayWish" aria-live="polite">Pop a balloon to read a wish I made for you.</p>${button("One little question  →")}`,
  },
  {
    color: "#ffd9ed",
    kind: "question",
    html: `<div class="scene-art">♡</div><small>ONE LITTLE QUESTION</small><h2>Do you <em>love me?</em></h2><p id="love-hint" aria-live="polite">Choose your answer, my love.</p><div class="love-actions"><button class="pill" id="yes-love">Yes ♡</button><button class="pill no-love" id="no-love">No</button></div>`,
  },
  {
    color: "#ffe3f2",
    kind: "answer",
    html: `<div class="heroheart">♥</div><h2>Yes, I know!</h2><p>And yes, I still get butterflies hearing you say it.</p>${button("One more surprise ♡")}`,
  },
  {
    color: "#e1d5ff",
    kind: "gift",
    html: `<small>A BIRTHDAY GIFT TO KEEP</small><h2>Open <em>when…</em></h2><div class="keepsakes">${["you miss me", "you doubt yourself", "you can’t sleep"].map((label, i) => `<button data-note="${i}"><span>♥</span>${label}</button>`).join("")}</div><p id="secret" aria-live="polite">Three tiny letters for the days between birthdays.</p>${button("One last birthday wish  ♡")}`,
  },
  {
    color: "#ffd3e7",
    kind: "final",
    html: `<div class="prints lastPrint"></div><small>ONE MORE CANDLE  ·  ONE MORE YEAR OF YOU</small><h2>Happy birthday,<br><em>Mere Mitthuu!</em></h2><p>In every universe, I’d choose you. In this one, I’m so glad you were born.</p><p class="signature">Forever yours, Aadi ♡</p>${button("Start again  ↻")}`,
  },
];

// Add the clips between the existing pages without changing their order.
const moments = [
  {
    after: 0,
    src: "videos/Message.mp4",
    title: "For you, Mitthuu",
    line: "Letter kholne se pehle, kuch kehna hai tujhe. ♡",
  },
  {
    after: 2,
    src: "videos/hearts.mp4",
    title: "Us, under a sky of hearts",
    line: "Itne saare hearts the, phir bhi meri nazar bas tujh pe thi.",
  },
  {
    after: 4,
    src: "videos/smile.mp4",
    title: "There’s that smile",
    line: "Bas yahi waali smile chahiye mujhe, jab tu ye birthday letter padhe.",
    wide: true,
    silent: true,
  },
  {
    after: 6,
    src: "videos/snacks.mp4",
    title: "A little snack break",
    line: "Dono haath full hain, birthday girl. Cake ke liye jagah bachayi hai na?",
  },
  {
    after: 11,
    src: "videos/screen.mp4",
    title: "My favourite replay",
    line: "Aaj ye video phir se dekha. Aur phir ek baar aur. Happy birthday, meri jaan.",
  },
];
for (let j = moments.length - 1; j >= 0; j--) {
  const m = moments[j];
  pages.splice(m.after + 1, 0, {
    ...m,
    kind: "moment",
    html: `
 <div class="reel ${m.wide ? "wide" : ""}">
 <div class="movie"><video playsinline preload="auto" aria-label="${m.title}"></video><div class="seekRow"><span class="elapsed">0:00</span><input class="seek" type="range" aria-label="Seek video" min="0" max="1" step="0.01" value="0" disabled><span class="length">0:00</span></div></div>
 <div class="reelText"><small>A BIRTHDAY FILM  ·  0${j + 1} / 0${moments.length}</small>
 <h2><em>${m.title}</em></h2><p>${m.line}</p>
 <div class="controls"><button class="toggle">Play</button>${m.silent ? "" : '<button class="volume">Mute</button>'}<button class="replay">↻ Replay</button></div>
 <button class="pill" id="next">Skip to next page →</button>
 </div></div>`,
  });
}
function setupMovie() {
  const clip = stage.querySelector("video"),
    toggle = stage.querySelector(".toggle"),
    volume = stage.querySelector(".volume"),
    bar = stage.querySelector(".seek"),
    elapsed = stage.querySelector(".elapsed"),
    length = stage.querySelector(".length");
  const next = stage.querySelector("#next");
  let advance;
  function cancel() {
    clearTimeout(advance);
  }
  function playClip() {
    cancel();
    clip.play().catch(() => {
      if (clip.isConnected && !clip.error) toggle.textContent = volume && !clip.muted ? "Play with sound" : "Play";
    });
  }
  clip.muted = false;
  clip.onplay = () => {
    cancel();
    toggle.textContent = "Pause";
    next.textContent = "Skip to next page →";
  };
  clip.onpause = () => {
    toggle.textContent = "Play";
  };
  const clock = seconds => Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
  let dragging = false;
  function display(time) {
    elapsed.textContent = clock(time);
    bar.setAttribute("aria-valuetext",clock(time)+" of "+length.textContent);
  }
  function sync() {
    if (!dragging) {
      bar.value = clip.currentTime;
      display(clip.currentTime);
    }
  }
  clip.ondurationchange = clip.onloadedmetadata = () => {
    if (!Number.isFinite(clip.duration) || clip.duration <= 0) return;
    bar.max = clip.duration;
    bar.disabled = false;
    length.textContent = clock(clip.duration);
    sync();
  };
  bar.onpointerdown = event => {
    cancel();
    dragging = true;
    bar.setPointerCapture(event.pointerId);
  };
  bar.onlostpointercapture = () => { dragging = false; sync(); };
  bar.oninput = () => {
    cancel();
    clip.currentTime = bar.valueAsNumber;
    display(clip.currentTime);
    next.textContent = "Skip to next page →";
  };
  clip.ontimeupdate = clip.onseeked = sync;
  clip.onended = () => {
    next.textContent = "Continue →";
    toggle.textContent = "Play";
    advance = setTimeout(() => {
      if (!dragging && clip.isConnected && clip.ended) move(1);
    }, 1400);
  };
  clip.onerror = () => {
    cancel();
    next.textContent = "Continue →";
    toggle.textContent = "Retry";
  };
  toggle.onclick = () => {
    if (clip.error) clip.load();
    if (clip.paused) playClip();
    else clip.pause();
  };
  clip.onclick = toggle.onclick;
  stage.querySelector(".replay").onclick = () => {
    clip.currentTime = 0;
    playClip();
  };
  if (volume)
    volume.onclick = () => {
      clip.muted = !clip.muted;
      volume.textContent = clip.muted ? "Unmute" : "Mute";
      if (clip.paused) playClip();
    };
  clip.src = getMediaURL(pages[step].src);
  if (!reduced.matches) playClip();
}
function render() {
  const p = pages[step];
  document.body.dataset.scene = p.kind;
  clearTimeout(typing);
  stage.innerHTML = `<section class="screen" data-kind="${p.kind}">${p.html}</section>`;
  document.querySelector("#back").disabled = step === 0;
  document.querySelector("#progress").textContent =
    `PAGE ${String(step + 1).padStart(2, "0")}`;
  window.scrollTo(0, 0);
  prepare(p.kind);
}
function burst(el, n = 30) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "particle";
    s.textContent = ["♥", "✦", "♡", "✧"][i % 4];
    s.style.left = r.left + r.width / 2 + "px";
    s.style.top = r.top + r.height / 2 + "px";
    s.style.setProperty("--x", (Math.random() - 0.5) * innerWidth + "px");
    s.style.setProperty("--y", (Math.random() - 0.65) * innerHeight + "px");
    s.style.fontSize = 12 + Math.random() * 22 + "px";
    document.body.append(s);
    setTimeout(() => s.remove(), 1300);
  }
}
function move(delta) {
  if (locked) return;
  locked = true;
  const film = stage.querySelector("video");
  if (film) {
    film.onended = null;
    film.pause();
  }
  const b =
    document.querySelector("#next") ||
    document.querySelector("#yes-love") ||
    stage.firstElementChild;
  const opening = pages[step].kind === "envelope" && delta === 1;
  if (opening) b.classList.add("open");
  if (delta === 1)
    burst(b, ["birthday", "wish", "gift"].includes(pages[step].kind) ? 75 : 18);
  const candle = delta === 1 && stage.querySelector(".cake");
  if (candle) candle.classList.add("out");
  const delay = reduced.matches ? 0 : opening ? 950 : candle ? 820 : 320;
  if (!opening && !candle) stage.firstElementChild.classList.add("exit");
  const destination = (step + delta + pages.length) % pages.length;
  function enterPage() {
    step = destination;
    try {
      render();
    } finally {
      locked = false;
    }
    (
      document.querySelector("#next") || document.querySelector("#yes-love")
    )?.focus({ preventScroll: true });
  }
  // Start playback within the navigation tap for browsers requiring user activation.
  if (pages[destination].kind === "moment") enterPage();
  else setTimeout(enterPage, delay);
}
stage.addEventListener("click", (e) => {
  if (locked) return;
  const balloon = e.target.closest("[data-balloon]");
  if (balloon) {
    const wishes = [
      "Hamesha Meri Raho ♡, Tathastu",
      "I wish you the kind of birthday laughter that makes everyone put their phones down and forget to take a picture.",
      "Meri last wish? Agle birthday tak tere paas itni achhi memories ho ki iss gallery mein jagah kam pad jaaye. ♡",
    ];
    document.querySelector("#birthdayWish").textContent =
      wishes[balloon.dataset.balloon];
    if (!balloon.classList.contains("popped")) {
      burst(balloon, 20);
      balloon.classList.add("popped");
      balloon.setAttribute(
        "aria-label",
        "Reread wish " + (+balloon.dataset.balloon + 1),
      );
    }
    return;
  }
  const surprise = e.target.closest("[data-star],[data-note]");
  if (surprise) {
    const star = surprise.hasAttribute("data-star");
    const messages = star
      ? [
        "Sometimes I save the funniest part of my day just so I can hear you laugh when I tell you.",
        "When you’re telling me a story, sometimes I lose track because I’m watching your eyes light up.",
        "I still smile at my phone when your name appears. Yes, even after all this time.",
      ]
      : [
        "Call me. Talk to me. Close your eyes. Imagine me pulling you into a hug and holding on just a little longer than usual. That last bit is for me.",
        "You don’t have to do anything impressive today. I’m proud of the girl who keeps trying, even on the days nobody sees it.",
        "Sidha Call kar na mujhe, Isme kya sochna. Main hoon na, meri jaan. ♡",
      ];
    const message = stage.querySelector("#secret");
    message.textContent =
      messages[star ? surprise.dataset.star : surprise.dataset.note];
    surprise.classList.add("read");
    burst(surprise, 12);
    if (!reduced.matches)
      message.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 550 },
      );
    return;
  }
  if (e.target.closest(".cake")) {
    move(1);
    return;
  }
  const card = e.target.closest("[data-photo]");
  if (card) {
    showPhoto(+card.dataset.photo);
    return;
  }
  const no = e.target.closest("#no-love");
  const yes = e.target.closest("#yes-love");
  if (no) {
    const y = document.querySelector("#yes-love");
    const n = Number(y.dataset.clicks || 0) + 1;
    y.dataset.clicks = n;
    y.style.setProperty("--grow", Math.min(1 + n * 0.5, 3));
    y.animate?.([{ opacity: 0.75 }, { opacity: 1 }], { duration: 300 });
    document.querySelector("#love-hint").textContent = [
      "Are you sure?",
      "Dubara socho, Sweetu…",
      "Sachii?",
      "Lo ab batao ♡",
    ][Math.min(n - 1, 3)];
    if (n >= 4) {
      no.disabled = true;
      setTimeout(
        () => {
          no.remove();
          y.focus({ preventScroll: true });
        },
        reduced.matches ? 0 : 370,
      );
    }
    burst(y, 8);
    return;
  }
  if (yes) {
    burst(yes, 85);
    move(1);
    return;
  }
  if (e.target.closest("#next")) move(1);
});
document.querySelector("#back").onclick = () => {
  if (step > 0) move(-1);
};
let audio,
  timer,
  melodyBeat = 0;
const birthdayTune = [
  67,
  67,
  69,
  null,
  67,
  null,
  72,
  null,
  71,
  null,
  null,
  null,
  67,
  67,
  69,
  null,
  67,
  null,
  74,
  null,
  72,
  null,
  null,
  null,
  67,
  67,
  79,
  null,
  76,
  null,
  72,
  null,
  71,
  null,
  69,
  null,
  77,
  77,
  76,
  null,
  72,
  null,
  74,
  null,
  72,
  null,
  null,
  null,
];
const sound = document.querySelector("#sound");
if (sound)
  sound.onclick = async () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      await audio.suspend();
      sound.textContent = "♫";
      sound.setAttribute("aria-pressed", "false");
      return;
    }
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      await audio.resume(); // A slow music-box waltz. Each beat is scheduled against the audio clock.
      const bars = [
        [48, 55, 64, 72, 76, 79],
        [43, 55, 62, 74, 71, 67],
        [45, 52, 60, 69, 72, 76],
        [41, 48, 60, 77, 76, 72],
        [38, 50, 57, 74, 77, 81],
        [43, 50, 59, 79, 74, 71],
        [41, 48, 57, 72, 69, 65],
        [43, 50, 59, 67, 71, 74],
      ];
      let i = 0;
      function bell(note, time, level) {
        const o = audio.createOscillator(),
          g = audio.createGain();
        o.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
        g.gain.setValueAtTime(0, time);
        g.gain.linearRampToValueAtTime(level, time + 0.032);
        g.gain.exponentialRampToValueAtTime(0.0001, time + 2.18);
        o.connect(g).connect(audio.destination);
        o.start(time);
        o.stop(time + 2.2);
      }
      function tone() {
        const movie = stage.querySelector("video");
        if (movie && !pages[step].silent && !movie.muted && !movie.paused) return;
        if (document.body.dataset.scene === "wish") {
          const note = birthdayTune[melodyBeat++ % birthdayTune.length];
          if (note) {
            bell(note, audio.currentTime + 0.02, 0.052);
            bell(note + 12, audio.currentTime + 0.02, 0.007);
          }
          return;
        }
        const bar = bars[Math.floor(i / 6) % bars.length],
          beat = i % 6,
          t = audio.currentTime + 0.02;
        bell(bar[[0, 1, 2, 1, 2, 1][beat]], t, 0.028);
        if (beat % 2 === 0) {
          bell(bar[3 + beat / 2], t, 0.043);
          bell(bar[3 + beat / 2] + 12, t, 0.005);
        }
        i++;
      }
      tone();
      timer = setInterval(tone, 385);
      sound.textContent = "II";
      sound.setAttribute("aria-pressed", "true");
    } catch {
      sound.textContent = "×";
      sound.title = "Audio unavailable";
    }
  };

let typing;
function prepare(kind) {
  if (kind === "moment") setupMovie();
  if (stage.querySelector(".cake")) melodyBeat = 0;
  if (stage.querySelector(".balloons") || kind === "final") {
    if (!reduced.matches)
      for (let i = 0; i < 78; i++) {
        const bit = document.createElement("i");
        bit.className = "confetti";
        bit.setAttribute("aria-hidden", "true");
        bit.style.cssText =
          "left:" +
          Math.random() * 98 +
          "%;background:" +
          ["#ffe290", "#ff82a6", "#fff3ea", "#97e4ef", "#cfadff"][i % 5] +
          ";animation-delay:" +
          Math.random() * 1.25 +
          "s;animation-duration:" +
          (2 + Math.random() * 2) +
          "s";
        document.body.append(bit);
        setTimeout(() => bit.remove(), 5500);
      }
  }
  if (kind === "letter" && !reduced.matches) writeLetter();
  const candle = stage.querySelector(".cake");
  if (candle)
    candle.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        candle.click();
      }
    };

  if (kind === "memory" || kind === "final") {
    const strip = stage.querySelector(".prints");
    for (const i of kind === "memory" ? [0, 4, 9] : [6]) {
      const btn = document.createElement("button");
      btn.dataset.photo = i;
      btn.setAttribute("aria-label", "Enlarge " + memories[i].title);
      btn.append(media(i));
      strip.append(btn);
    }
    if (kind === "final") burst(strip, 48);
  }
  if (kind === "gallery") {
    const chapters = [...new Set(memories.map((m) => m.chapter))];
    let selected = 0;
    const grid = stage.querySelector(".memory-grid");
    function drawChapter(delta) {
      selected = (selected + delta + chapters.length) % chapters.length;
      stage.querySelector("#chapter").textContent =
        selected + 1 + " / " + chapters.length + "   ·   " + chapters[selected];
      grid.replaceChildren();
      memories.forEach((m, i) => {
        if (m.chapter !== chapters[selected]) return;
        const card = document.createElement("button");
        card.className = "memory-card";
        card.dataset.photo = i;
        card.style.setProperty("--tilt", (i % 2 ? 1.6 : -1.6) + "deg");
        card.innerHTML =
          '<span class="memory-image"></span><strong></strong><span class="caption"></span>';
        card.firstChild.append(media(i));
        card.querySelector("strong").textContent = m.title;
        card.lastChild.textContent = "♡";
        grid.append(card);
      });
    }
    stage.querySelector("#earlier").onclick = () => drawChapter(-1);
    stage.querySelector("#later").onclick = () => drawChapter(1);
    stage.querySelector("#watch").onclick = () => {
      showPhoto(0);
      play.click();
    };
    drawChapter(0);
  }
}
function writeLetter() {
  const paper = stage.querySelector(".paper");
  const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
  // Collect the original nodes before inserting spans. A live walker would visit its own new text forever.
  const parts = [],
    nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const chars = Array.from(node.data);
    const rest = document.createElement("span");
    rest.className = "pending";
    rest.textContent = node.data;
    node.data = "";
    node.after(rest);
    parts.push({ node, chars, rest });
  }
  const skip = document.createElement("button");
  skip.className = "skip";
  skip.textContent = "Read full letter";
  paper.after(skip);
  const cursor = document.createElement("i");
  cursor.className = "cursor";
  paper.setAttribute("aria-live", "off");
  let line = 0,
    index = 0;
  function finish() {
    clearTimeout(typing);
    cursor.remove();
    skip.textContent = "Replay typing";
    skip.onclick = () => {
      skip.remove();
      writeLetter();
    };
    parts.forEach(({ node, chars, rest }) => {
      node.data = chars.join("");
      rest.remove();
    });
  }
  skip.onclick = finish;
  function type() {
    if (line === parts.length) return finish();
    const { node, chars, rest } = parts[line];
    if (!index) rest.before(cursor);
    const ch = chars[index++];
    node.appendData(ch);
    rest.textContent = chars.slice(index).join("");
    let delay = /[.!?]/.test(ch)
      ? 230
      : ch === ","
        ? 125
        : 21 + Math.random() * 11;
    if (index === chars.length) {
      line++;
      index = 0;
      delay = 300;
    }
    typing = setTimeout(type, delay);
  }
  typing = setTimeout(type, 500);
}
function media(i) {
  if (!memories[i].photo) return illustration(i);
  const img = new Image();
  img.alt = memories[i].title;
  if (memories[i].portrait) {
    const holder = document.createElement("span");
    holder.className = "upright";
    const box = document.createElement("span");
    box.append(img);
    holder.append(box);
    img.src = getMediaURL(memories[i].photo);
    return holder;
  }
  img.onerror = () => img.replaceWith(illustration(i));
  img.src = getMediaURL(memories[i].photo);
  return img;
}
const viewer = document.querySelector("#viewer"),
  frame = document.querySelector("#frame"),
  play = document.querySelector("#play");
let current = 0,
  slideTimer,
  start;
function showPhoto(i) {
  current = (i + memories.length) % memories.length;
  frame.replaceChildren(media(current));
  const m = memories[current];
  viewer.querySelector("h3").textContent = m.title;
  viewer.querySelector("p").textContent = memories[current].note;
  viewer.querySelector("#count").textContent =
    current + 1 + " / " + memories.length;
  if (!viewer.open) viewer.showModal();
}
function stopSlides() {
  clearInterval(slideTimer);
  slideTimer = null;
  play.textContent = "▷ Play";
  viewer.classList.remove("playing");
}
play.onclick = () => {
  if (slideTimer) return stopSlides();
  viewer.classList.add("playing");
  play.textContent = "II Pause";
  slideTimer = setInterval(() => showPhoto(current + 1), 4600);
};
function browse(n) {
  stopSlides();
  showPhoto(current + n);
}
viewer.querySelector("#close").onclick = () => viewer.close();
viewer.onclose = () => {
  stopSlides();
  frame.replaceChildren();
};
viewer.onclick = (e) => {
  if (e.target === viewer) viewer.close();
};
viewer.querySelector("#prevPhoto").onclick = () => browse(-1);
viewer.querySelector("#nextPhoto").onclick = () => browse(1);
viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft") browse(-1);
  if (e.key === "ArrowRight") browse(1);
};
frame.ontouchstart = (e) => (start = e.touches[0]);
frame.ontouchend = (e) => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  if (
    Math.abs(dx) > 45 &&
    Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)
  )
    browse(dx < 0 ? 1 : -1);
  start = null;
};
render();
