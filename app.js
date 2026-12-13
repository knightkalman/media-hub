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
      id: "vilnius-miss-lithuania",
      title: "Miss Lithuania — Vilnius",
      subtitle: "16:9 Still · JPG",
      src: "media/pictures/miss_lithuania_vilnius_v3_1797146458356.jpg",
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

let activeCategory = "videos";
let activeItemId = MEDIA.videos[0].id;
let hideTimer = null;
let hoveringOverlay = false;

countVideos.textContent = String(MEDIA.videos.length);
countPictures.textContent = String(MEDIA.pictures.length);

function hideOverlay() {
  overlay.classList.remove("visible");
  overlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("ui-active");
}

function showOverlay() {
  overlay.classList.add("visible");
  overlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("ui-active");
  clearTimeout(hideTimer);
  if (!hoveringOverlay) {
    hideTimer = setTimeout(hideOverlay, 2000);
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
        ? `<video class="thumb-media" src="${item.src}#t=0.5" muted preload="metadata" playsinline></video>`
        : `<img class="thumb-media" src="${item.src}" alt="${item.title}" loading="lazy" />`;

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

    card.addEventListener("click", () => selectMedia(activeCategory, item));
    mediaGrid.appendChild(card);
  });
}

function selectMedia(category, item) {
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

  renderGrid();
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    tabButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-selected", String(isSelected));
    });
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

document.addEventListener("mousemove", showOverlay);
document.addEventListener("touchstart", showOverlay, { passive: true });
document.documentElement.addEventListener("mouseleave", () => {
  hoveringOverlay = false;
  clearTimeout(hideTimer);
  hideOverlay();
});

renderGrid();
