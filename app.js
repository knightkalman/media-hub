const MEDIA = {
  videos: [
    {
      id: "vilnius-kling-5s",
      title: "Vilnius Sun-Shower",
      subtitle: "5s Video · MP4",
      src: "media/videos/kling_20261213_VIDEO_5_second_c_3863_0.mp4",
      badge: "Video",
    },
  ],
  pictures: [
    {
      id: "vilnius-miss-lithuania-v3",
      title: "Miss Lithuania — Vilnius v3",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v3_1797146458356.jpg",
      badge: "Photo",
    },
    {
      id: "vilnius-miss-lithuania-v4",
      title: "Miss Lithuania — Vilnius v4",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v4_1797147361193.jpg",
      badge: "Photo",
    },
    {
      id: "vilnius-miss-lithuania-v5",
      title: "Miss Lithuania — Vilnius v5",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v5_1797147511690.jpg",
      badge: "Photo",
    },
    {
      id: "vilnius-miss-lithuania-v6",
      title: "Miss Lithuania — Vilnius v6",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v6_1797147787168.jpg",
      badge: "Photo",
    },
    {
      id: "vilnius-miss-lithuania-v7",
      title: "Miss Lithuania — Vilnius v7",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v7_1797147901474.jpg",
      badge: "Photo",
    },
    {
      id: "vilnius-miss-lithuania-v8",
      title: "Miss Lithuania — Vilnius v8",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v8_1797148285828.jpg",
      badge: "Photo",
    },
  ],
};

const videoPlayer = document.getElementById("video-player");
const imageViewer = document.getElementById("image-viewer");
const overlay = document.getElementById("overlay");
const mediaGrid = document.getElementById("media-grid");
const tabButtons = document.querySelectorAll(".tab-btn");
const muteBtn = document.getElementById("mute-btn");
const countVideos = document.getElementById("count-videos");
const countPictures = document.getElementById("count-pictures");

const REVEAL_MOVE_MS = 2000;
const MOVE_IDLE_RESET_MS = 350;
const HIDE_DELAY_MS = 2000;

let activeCategory = "videos";
let currentMediaCategory = "videos";
let activeItemId = MEDIA.videos[0].id;
let hideTimer = null;
let moveResetTimer = null;
let moveStartTime = null;
let hoveringOverlay = false;

function updateCounts() {
  countVideos.textContent = String(MEDIA.videos.length);
  countPictures.textContent = String(MEDIA.pictures.length);
}

updateCounts();

function hideOverlay() {
  overlay.classList.remove("visible");
  overlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("ui-active");
  moveStartTime = null;
  clearTimeout(moveResetTimer);
}

function showOverlay() {
  overlay.classList.add("visible");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("ui-active");
  clearTimeout(hideTimer);
  if (!hoveringOverlay) {
    hideTimer = setTimeout(hideOverlay, HIDE_DELAY_MS);
  }
}

function handleMouseMove() {
  if (overlay.classList.contains("visible")) {
    showOverlay();
    return;
  }

  const now = Date.now();
  if (moveStartTime === null) {
    moveStartTime = now;
  }

  clearTimeout(moveResetTimer);
  moveResetTimer = setTimeout(() => {
    moveStartTime = null;
  }, MOVE_IDLE_RESET_MS);

  if (now - moveStartTime >= REVEAL_MOVE_MS) {
    clearTimeout(moveResetTimer);
    moveStartTime = null;
    showOverlay();
  }
}

function renderGrid() {
  const items = MEDIA[activeCategory];
  mediaGrid.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "media-card" + (item.id === activeItemId ? " selected" : "");

    const thumbEl =
      activeCategory === "videos"
        ? `<video class="thumb-media" src="${item.src}#t=0.5" muted preload="auto" playsinline></video>`
        : `<img class="thumb-media" src="${item.src}" alt="${item.title}" />`;

    card.innerHTML = `
      <div class="thumb-wrap">
        ${thumbEl}
        <span class="thumb-badge">${item.badge}</span>
      </div>
      <div class="card-meta">
        <div class="card-title">${item.title}</div>
        <div class="card-sub">${item.subtitle}</div>
      </div>
    `;

    const thumbVideo = card.querySelector("video.thumb-media");
    if (thumbVideo) {
      thumbVideo.addEventListener(
        "loadeddata",
        () => {
          if (thumbVideo.readyState >= 2) {
            thumbVideo.currentTime = Math.min(0.5, (thumbVideo.duration || 1) * 0.25);
          }
        },
        { once: true }
      );
    }

    card.addEventListener("click", () => selectMedia(activeCategory, item));
    mediaGrid.appendChild(card);
  });
}

function setActiveCategory(category) {
  activeCategory = category;
  tabButtons.forEach((b) => {
    const isSelected = b.dataset.category === category;
    b.classList.toggle("active", isSelected);
    b.setAttribute("aria-selected", String(isSelected));
  });
}

function selectMedia(category, item) {
  currentMediaCategory = category;
  activeItemId = item.id;

  if (category === "videos") {
    imageViewer.classList.add("hidden");
    videoPlayer.classList.remove("hidden");
    if (videoPlayer.getAttribute("src") !== item.src) {
      videoPlayer.src = item.src;
    }
    videoPlayer.play().catch(() => {});
    muteBtn.classList.remove("hidden");
  } else {
    videoPlayer.pause();
    videoPlayer.classList.add("hidden");
    imageViewer.src = item.src;
    imageViewer.alt = item.title;
    imageViewer.classList.remove("hidden");
    muteBtn.classList.add("hidden");
  }

  if (activeCategory !== category) {
    setActiveCategory(category);
  }
  renderGrid();
}

function stepMedia(direction) {
  const items = MEDIA[currentMediaCategory] || [];
  if (items.length === 0) return;

  const currentIndex = items.findIndex((item) => item.id === activeItemId);
  const nextIndex =
    currentIndex === -1
      ? 0
      : (currentIndex + direction + items.length) % items.length;

  selectMedia(currentMediaCategory, items[nextIndex]);
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveCategory(btn.dataset.category);
    renderGrid();
  });
});

muteBtn.addEventListener("click", () => {
  videoPlayer.muted = !videoPlayer.muted;
  muteBtn.textContent = videoPlayer.muted ? "Sound: Off" : "Sound: On";
});

overlay.addEventListener("mouseenter", () => {
  hoveringOverlay = true;
  clearTimeout(hideTimer);
});

overlay.addEventListener("mouseleave", () => {
  hoveringOverlay = false;
  showOverlay();
});

document.addEventListener("mousemove", handleMouseMove);
document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight") {
    event.preventDefault();
    stepMedia(1);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    stepMedia(-1);
  }
});
document.addEventListener("touchstart", showOverlay, { passive: true });
document.documentElement.addEventListener("mouseleave", () => {
  hoveringOverlay = false;
  clearTimeout(hideTimer);
  hideOverlay();
});

async function loadManifest() {
  try {
    const response = await fetch(`media-manifest.json?t=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.videos)) {
      MEDIA.videos = data.videos;
    }
    if (Array.isArray(data.pictures)) {
      MEDIA.pictures = data.pictures;
    }
    const currentList = MEDIA[activeCategory] || [];
    if (currentList.length > 0 && !currentList.some((item) => item.id === activeItemId)) {
      activeItemId = currentList[0].id;
    }
    updateCounts();
    renderGrid();
  } catch {
    // Keep inline MEDIA fallback when running offline or via file://
  }
}

renderGrid();
loadManifest();
