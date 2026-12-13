const MEDIA = {
  videos: [
    {
      id: "vilnius-kling-5s",
      label: "kling_20261213_VIDEO_5_second_c_3863_0.mp4",
      src: "media/videos/kling_20261213_VIDEO_5_second_c_3863_0.mp4",
      type: "Video",
    },
  ],
  pictures: [
    {
      id: "vilnius-miss-lithuania",
      label: "miss_lithuania_vilnius_v3_1797146458356.jpg",
      src: "media/pictures/miss_lithuania_vilnius_v3_1797146458356.jpg",
      type: "Picture",
    },
  ],
};

const videoPlayer = document.getElementById("video-player");
const imageViewer = document.getElementById("image-viewer");
const overlay = document.getElementById("overlay");
const mediaList = document.getElementById("media-list");
const tabButtons = document.querySelectorAll(".tab-btn");
const muteBtn = document.getElementById("mute-btn");

let activeCategory = "videos";
let activeItemId = MEDIA.videos[0].id;
let hideTimer = null;
let hoveringOverlay = false;

function showOverlay() {
  overlay.classList.add("visible");
  clearTimeout(hideTimer);
  if (!hoveringOverlay) {
    hideTimer = setTimeout(() => {
      overlay.classList.remove("visible");
    }, 2600);
  }
}

function renderList() {
  const items = MEDIA[activeCategory];
  mediaList.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "media-item" + (item.id === activeItemId ? " selected" : "");
    btn.innerHTML = `<span>${item.label}</span><span class="media-badge">${item.type}</span>`;
    btn.addEventListener("click", () => selectMedia(activeCategory, item));
    li.appendChild(btn);
    mediaList.appendChild(li);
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
    imageViewer.alt = item.label;
    imageViewer.classList.remove("hidden");
    muteBtn.classList.add("hidden");
  }

  renderList();
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    tabButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-selected", String(isSelected));
    });
    renderList();
  });
});

muteBtn.addEventListener("click", () => {
  videoPlayer.muted = !videoPlayer.muted;
  muteBtn.textContent = videoPlayer.muted ? "Unmute" : "Mute";
});

overlay.addEventListener("mouseenter", () => {
  hoveringOverlay = true;
  clearTimeout(hideTimer);
});

overlay.addEventListener("mouseleave", () => {
  hoveringOverlay = false;
  showOverlay();
});

window.addEventListener("mousemove", showOverlay);
window.addEventListener("touchstart", showOverlay, { passive: true });

renderList();
