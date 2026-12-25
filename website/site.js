const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const activeAnimations = new Map();
const motionAllowed = () => !document.hidden;

function animateIn(element, { delay = 0, distance = 0, duration = 420 } = {}) {
  if (!motionAllowed() || !element?.animate) return;
  activeAnimations.get(element)?.cancel();
  // Reduced motion keeps a short fade, without movement or stagger.
  const reduced = reducedMotion.matches;
  const animation = element.animate(
    [
      { opacity: 0, transform: `translateY(${reduced ? 0 : distance}px)` },
      { opacity: 1, transform: "translateY(0)" },
    ],
    {
      duration: reduced ? 160 : duration,
      delay: reduced ? 0 : delay,
      easing: "cubic-bezier(.16,1,.3,1)",
      fill: "backwards",
    },
  );
  activeAnimations.set(element, animation);
  const clear = () => {
    if (activeAnimations.get(element) === animation)
      activeAnimations.delete(element);
  };
  animation.onfinish = clear;
  animation.oncancel = clear;
}
function syncMotion() {
  document.documentElement.dataset.motion = motionAllowed() ? "on" : "off";
  if (!motionAllowed() || reducedMotion.matches) {
    activeAnimations.forEach((animation) => animation.cancel());
    activeAnimations.clear();
  }
}
reducedMotion.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
window.addEventListener("focus", syncMotion);
window.addEventListener("pageshow", syncMotion);
document.addEventListener("animationcancel", () => {
  if (reducedMotion.matches) syncMotion();
});
syncMotion();

// Content stays visible without JS or an observer. Nothing waits for animation to become usable.
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        animateIn(entry.target, {
          delay: Number(entry.target.dataset.revealDelay || 0),
        });
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      ".section-heading, .product-copy, .workspace, .steps > li, .cost-note, .download-copy, .download-box, .faq > div, .footer-top",
    )
    .forEach((element) => {
      if (element.matches(".steps > li"))
        element.dataset.revealDelay = String(
          [...element.parentElement.children].indexOf(element) * 90,
        );
      revealObserver.observe(element);
    });
  const ambientObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) =>
      entry.target.classList.toggle("ambient-visible", entry.isIntersecting),
    );
  });
  document
    .querySelectorAll(".hero, .download-section")
    .forEach((element) => ambientObserver.observe(element));
}
// Keep controls stationary between pointerdown, focus and pointerup.
animateIn(document.querySelector(".captions"));
document.addEventListener("focusin", (event) => {
  // A keyboard user should never land on a faded or moving control.
  activeAnimations.forEach((animation, element) => {
    if (element.contains(event.target)) animation.cancel();
  });
});
document.querySelectorAll(".faq details").forEach((detail) =>
  detail.addEventListener("toggle", () => {
    if (detail.open)
      animateIn(detail.querySelector("p"), { distance: 6, duration: 280 });
  }),
);

// The demo uses a prerecorded clip and timed captions. No speech leaves the browser.
const audio = document.querySelector(".soundtrack audio");
const play = document.querySelector(".play");
const playLabel = play.querySelector(".play-label");
const volume = document.querySelector(".volume");
const slider = document.querySelector(".seek input");
const source = document.querySelector(".source");
const translation = document.querySelector(".translated");
const elapsed = document.getElementById("elapsed");
const audioError = document.getElementById("audio-error");
const phrases = [
  [0, source.textContent, translation.textContent],
  [
    4,
    "I pulled over and rolled the window down.",
    "Я остановилась у обочины и опустила стекло.",
  ],
  [8.1, "And for the first time in three days,", "И впервые за три дня…"],
  [11.4, "I turned off the radio.", "…я выключила радио."],
];
function showTime(seconds) {
  slider.value = seconds;
  slider.parentElement.style.setProperty(
    "--progress",
    (seconds / slider.max) * 100 + "%",
  );
  elapsed.textContent = "0:" + String(Math.floor(seconds)).padStart(2, "0");
  const [, english, russian] = phrases.findLast(([start]) => start <= seconds);
  if (source.textContent !== english) {
    source.textContent = english;
    translation.textContent = russian;
  }
}
function syncPlayback() {
  play.classList.toggle("playing", !audio.paused);
  playLabel.textContent = !audio.paused
    ? "Пауза"
    : audio.ended
      ? "Ещё раз"
      : audio.currentTime > 0
        ? "Продолжить"
        : "Слушать демо";
}
play.addEventListener("click", async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  audioError.textContent = "";
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== "AbortError")
      audioError.textContent =
        "Не удалось воспроизвести демо. Попробуйте ещё раз.";
  }
});
audio.addEventListener("timeupdate", () => showTime(audio.currentTime));
for (const event of ["play", "pause", "ended", "seeked"])
  audio.addEventListener(event, syncPlayback);
slider.addEventListener("input", () => {
  const position = slider.valueAsNumber;
  showTime(position);
  audio.currentTime = position;
});
volume.addEventListener("click", () => {
  audio.muted = !audio.muted;
  volume.classList.toggle("muted", audio.muted);
  volume.title = audio.muted ? "Включить звук" : "Выключить звук";
  volume.setAttribute("aria-label", volume.title);
});
document.querySelector(".original").addEventListener("click", (event) => {
  source.hidden = !source.hidden;
  event.currentTarget.setAttribute("aria-pressed", String(!source.hidden));
});
document.querySelector(".font-size").addEventListener("click", (event) => {
  const large = document.querySelector(".captions").classList.toggle("large");
  event.currentTarget.setAttribute("aria-pressed", String(large));
});

const releaseBase =
  "https://github.com/mr-lexus/BabelFlow/releases/download/v0.8.0/BabelFlow-0.8.0-";
const platformTabs = [...document.querySelectorAll("[data-platform]")];
function selectPlatform(platform, focus = false) {
  platformTabs.forEach((tab) => {
    const selected = tab.dataset.platform === platform;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    const wasHidden = panel.hidden;
    panel.hidden = !selected;
    if (selected && wasHidden) animateIn(panel, { duration: 300 });
    if (selected && focus) tab.focus();
  });
}
platformTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectPlatform(tab.dataset.platform));
  tab.addEventListener("keydown", (event) => {
    let target;
    if (event.key === "ArrowRight") target = (index + 1) % platformTabs.length;
    if (event.key === "ArrowLeft")
      target = (index + platformTabs.length - 1) % platformTabs.length;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = platformTabs.length - 1;
    if (target !== undefined) {
      event.preventDefault();
      selectPlatform(platformTabs[target].dataset.platform, true);
    }
  });
});
// Detect only the OS family, never guess CPU architecture from the browser.
const userAgent = navigator.userAgent;
const mobile =
  /Android|iPhone|iPad|iPod/.test(userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
selectPlatform(
  !mobile && /Macintosh|Mac OS X/.test(userAgent)
    ? "macos"
    : !mobile && /Linux/.test(userAgent)
      ? "linux"
      : "windows",
);
function setDownload(id, asset, label) {
  const link = document.getElementById(id);
  link.href = releaseBase + asset;
  link.dataset.asset = asset;
  if (label) {
    link.replaceChildren(document.createTextNode(label + " "));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↓";
    link.append(arrow);
  }
}
document.getElementById("mac-arch").addEventListener("change", (event) => {
  const arch = event.target.value;
  setDownload(
    "mac-download",
    `macos-${arch}.dmg`,
    `Скачать .dmg · ${arch === "arm64" ? "Apple Silicon" : "Intel"}`,
  );
  setDownload("mac-zip", `macos-${arch}.app.zip`);
});
function updateLinux() {
  const arch = document.getElementById("linux-arch").value;
  const format = document.getElementById("linux-format").value;
  setDownload(
    "linux-download",
    `linux-${arch}.${format}`,
    `Скачать .${format} · ${arch === "arm64" ? "ARM64" : "x64"}`,
  );
}
document.getElementById("linux-arch").addEventListener("change", updateLinux);
document.getElementById("linux-format").addEventListener("change", updateLinux);

const gallery = {
  session: {
    image: "assets/app-session.png",
    alt: "В окне приложения видны оригинал, перевод и лента разговора.",
  },
  overlay: {
    image: "assets/app-overlay.png",
    alt: "Окно субтитров с переводом и оригиналом на английском.",
  },
  settings: {
    image: "assets/app-settings.png",
    alt: "Настройки подключения, языков и оформления окна субтитров.",
  },
};
let galleryRevision = 0;
document.querySelectorAll("[data-gallery]").forEach((button) =>
  button.addEventListener("click", () => {
    const item = gallery[button.dataset.gallery];
    const image = document.getElementById("workspace-image");
    if (image.getAttribute("src") === item.image) return;
    const revision = ++galleryRevision;
    activeAnimations.get(image)?.cancel();
    image.src = item.image;
    image.alt = item.alt;
    image.parentElement.dataset.lightbox = item.image;
    const title = button.textContent.trim();
    image.parentElement.dataset.caption = title + " · Демо · версия 0.8.0";
    document.getElementById("gallery-description").textContent = title;
    document.querySelectorAll("[data-gallery]").forEach((other) => {
      const active = button === other;
      other.setAttribute("aria-pressed", String(active));
    });
    // Ignore late image decodes after another tab was selected.
    image
      .decode()
      .then(() => {
        if (revision === galleryRevision)
          animateIn(image, { distance: 10, duration: 400 });
      })
      .catch(() => {});
  }),
);
const dialog = document.getElementById("screenshot-dialog");
let lightboxTrigger;
document.querySelectorAll("[data-lightbox]").forEach((button) =>
  button.addEventListener("click", () => {
    lightboxTrigger = button;
    const image = document.getElementById("screenshot-full");
    image.src = button.dataset.lightbox;
    image.alt = button.querySelector("img").alt;
    document.getElementById("screenshot-caption").textContent =
      button.dataset.caption;
    dialog.showModal();
    animateIn(dialog, { duration: 260 });
  }),
);
document
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () =>
  lightboxTrigger?.focus({ preventScroll: true }),
);
