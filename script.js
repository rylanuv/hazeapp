const CONFIG = {
  launchIsoUtc: "2026-12-25T08:30:00Z",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/haze.grade/" },
    { label: "YouTube", href: "https://www.youtube.com/@hazeapp" },
    { label: "rylpix.app@gmail.com", href: "mailto:rylpix.app@gmail.com" },
  ],
  looks: [
    {
      id: "nordic-cool",
      name: "Nordic Cool",
      src: "assets/preview-nordic-cool.webp",
    },
    {
      id: "blue-sight",
      name: "Blue Sight",
      src: "assets/preview-blue-sight.webp",
    },
    {
      id: "wanderlight",
      name: "Wanderlight",
      src: "assets/preview-wanderlight.webp",
    },
    {
      id: "dt",
      name: "DT",
      src: "assets/preview-dt.webp",
    },
  ],
};

const targetTimestamp = Date.parse(CONFIG.launchIsoUtc);

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function initCountdown() {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minutesEl = document.getElementById("cdMinutes");
  const secondsEl = document.getElementById("cdSeconds");
  const gridEl = document.getElementById("countdownGrid");
  const liveBannerEl = document.getElementById("launchLiveBanner");
  const localTimeEl = document.getElementById("localTimeText");

  if (localTimeEl) {
    try {
      const localFormatted = new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(new Date(targetTimestamp));
      localTimeEl.textContent = `Dec 25, 08:30 UTC — ${localFormatted}`;
    } catch {
      localTimeEl.textContent = "Dec 25, 08:30 UTC";
    }
  }

  function tick() {
    const diffMs = targetTimestamp - Date.now();
    if (diffMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      if (gridEl) gridEl.hidden = true;
      if (liveBannerEl) liveBannerEl.hidden = false;
      return false;
    }

    const totalSec = Math.floor(diffMs / 1000);
    daysEl.textContent = pad2(Math.floor(totalSec / 86400));
    hoursEl.textContent = pad2(Math.floor((totalSec % 86400) / 3600));
    minutesEl.textContent = pad2(Math.floor((totalSec % 3600) / 60));
    secondsEl.textContent = pad2(totalSec % 60);
    return true;
  }

  if (tick()) {
    const id = setInterval(() => {
      if (!tick()) clearInterval(id);
    }, 1000);
  }
}

function initGradeMonitor() {
  const viewport = document.getElementById("gradeViewport");
  const gradedWrap = document.getElementById("gradedWrap");
  const gradedImg = document.getElementById("gradedImg");
  const wipeHandle = document.getElementById("wipeHandle");
  const lutStrip = document.getElementById("lutStrip");
  const vpRightLabel = document.getElementById("vpRightLabel");

  if (!viewport || !gradedWrap || !gradedImg || !wipeHandle || !lutStrip) return;

  let splitPct = 58;
  let dragging = false;

  // Preload graded previews for instant switching
  CONFIG.looks.forEach(({ src }) => {
    const pre = new Image();
    pre.src = src;
  });

  const setSplit = (pct) => {
    splitPct = Math.min(95, Math.max(5, pct));
    gradedWrap.style.clipPath = `inset(0 0 0 ${splitPct}%)`;
    wipeHandle.style.left = `${splitPct}%`;
    wipeHandle.setAttribute("aria-valuenow", String(Math.round(splitPct)));
  };

  const applyLook = (look) => {
    gradedImg.src = look.src;
    if (vpRightLabel) vpRightLabel.textContent = look.name.toUpperCase();
    lutStrip.querySelectorAll(".lut-btn").forEach((btn) => {
      const isSelected = btn.dataset.look === look.id;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });
  };

  CONFIG.looks.forEach((look, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lut-btn";
    btn.dataset.look = look.id;
    btn.role = "tab";
    btn.textContent = look.name;
    btn.addEventListener("click", () => applyLook(look));
    lutStrip.appendChild(btn);
    if (idx === 0) applyLook(look);
  });

  const updateFromClientX = (clientX) => {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width) return;
    setSplit(((clientX - rect.left) / rect.width) * 100);
  };

  viewport.addEventListener("pointerdown", (e) => {
    dragging = true;
    viewport.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (dragging) updateFromClientX(e.clientX);
  });

  const stopDrag = () => {
    dragging = false;
  };
  viewport.addEventListener("pointerup", stopDrag);
  viewport.addEventListener("pointercancel", stopDrag);

  wipeHandle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplit(splitPct - 4);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplit(splitPct + 4);
    }
  });

  setSplit(splitPct);
}

function initSocialLinks() {
  const container = document.getElementById("socialLinks");
  if (!container) return;

  CONFIG.socials.forEach(({ label, href }) => {
    const a = document.createElement("a");
    a.className = "footer-link";
    a.href = href;
    if (!href.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.textContent = label;
    container.appendChild(a);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initGradeMonitor();
  initSocialLinks();
});
