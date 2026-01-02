const BASE = "https://api.sansekai.my.id/api";
const params = new URLSearchParams(location.search);

const bookId = params.get("bookId");
const chapterId = params.get("chapterId");

const player = document.getElementById("player");
const qualityBox = document.getElementById("qualityBox");

if (!bookId || !chapterId) {
  document.body.innerHTML = "<p>Parameter URL tidak valid</p>";
  throw new Error("Missing URL params");
}

let episodeList = [];
let currentIndex = -1;
let currentQuality = null;

/* =========================
   LOAD EPISODE LIST
========================= */
fetch(`${BASE}/dramabox/allepisode?bookId=${bookId}`)
  .then(r => r.json())
  .then(res => {

    episodeList =
      res.chapterList ||
      res.data?.chapterList ||
      res.data ||
      res;

    if (!Array.isArray(episodeList)) {
      throw new Error("Episode list invalid");
    }

    currentIndex = episodeList.findIndex(e =>
      String(e.chapterId || e.id) === String(chapterId)
    );

    if (currentIndex === -1) {
      throw new Error("Episode tidak ditemukan");
    }

    const ep = episodeList[currentIndex];

    initPlayer(ep);
    initAutoNext();
    initResumeTime();
  })
  .catch(err => {
    console.error(err);
    document.body.innerHTML = "<p>Gagal memuat video</p>";
  });

/* =========================
   INIT PLAYER + QUALITY
========================= */
function initPlayer(ep) {

  // simpan episode terakhir
  localStorage.setItem(`lastEpisode_${bookId}`, chapterId);

  // ambil CDN default
  const cdn =
    ep.cdnList.find(c => c.isDefault === 1) ||
    ep.cdnList[0];

  if (!cdn || !Array.isArray(cdn.videoPathList)) {
    throw new Error("Video source tidak tersedia");
  }

  const videoList = cdn.videoPathList
    .slice()
    .sort((a, b) => b.quality - a.quality);

  // preferred quality
  const preferred = localStorage.getItem("preferredQuality");

  const defaultVideo =
    videoList.find(v => String(v.quality) === preferred) ||
    videoList.find(v => v.isDefault === 1) ||
    videoList[0];

  currentQuality = defaultVideo.quality;
  player.src = defaultVideo.videoPath;
  player.play();

  renderQuality(videoList);
}

/* =========================
   QUALITY SELECTOR
========================= */
function renderQuality(videoList) {
  qualityBox.innerHTML = "";

  videoList.forEach(v => {
    const btn = document.createElement("button");
    btn.className = "quality-btn";
    btn.textContent = v.quality + "p";

    if (v.quality === currentQuality) {
      btn.classList.add("active");
    }

    btn.onclick = () => {
      if (v.quality === currentQuality) return;

      const t = player.currentTime;
      currentQuality = v.quality;

      localStorage.setItem("preferredQuality", v.quality);

      player.src = v.videoPath;
      player.currentTime = t;
      player.play();

      document
        .querySelectorAll(".quality-btn")
        .forEach(b => b.classList.remove("active"));

      btn.classList.add("active");
    };

    qualityBox.appendChild(btn);
  });
}

/* =========================
   AUTO NEXT EPISODE
========================= */
function initAutoNext() {
  player.addEventListener("ended", () => {
    const next = episodeList[currentIndex + 1];
    if (!next) return;

    const nextChapterId = next.chapterId || next.id;

    location.href =
      `watch.html?bookId=${bookId}&chapterId=${nextChapterId}`;
  });
}

let countdownTimer = null;

player.addEventListener("timeupdate", () => {
  if (!player.duration) return;

  const remaining = player.duration - player.currentTime;

  if (remaining <= 5 && remaining > 0 && currentIndex + 1 < episodeList.length) {
    showNextOverlay();
  }
});

function showNextOverlay() {
  const overlay = document.getElementById("nextOverlay");
  const counter = document.getElementById("countdown");
  const cancelBtn = document.getElementById("cancelNext");

  if (!overlay.classList.contains("hidden")) return;

  overlay.classList.remove("hidden");

  let count = 5;
  counter.innerText = count;

  countdownTimer = setInterval(() => {
    count--;
    counter.innerText = count;

    if (count <= 0) {
      clearInterval(countdownTimer);
      goNextEpisode();
    }
  }, 1000);

  cancelBtn.onclick = () => {
    clearInterval(countdownTimer);
    overlay.classList.add("hidden");
  };
}

function goNextEpisode() {
  const next = episodeList[currentIndex + 1];
  if (!next) return;

  const nextChapterId = next.chapterId || next.id;
  location.href = `watch.html?bookId=${bookId}&chapterId=${nextChapterId}`;
}


/* =========================
   RESUME TIME
========================= */
function initResumeTime() {
  const timeKey = `lastTime_${bookId}_${chapterId}`;

  const savedTime = localStorage.getItem(timeKey);
  if (savedTime) {
    player.currentTime = Number(savedTime);
  }

  player.addEventListener("timeupdate", () => {
    localStorage.setItem(timeKey, player.currentTime);
  });

  player.addEventListener("ended", () => {
    localStorage.removeItem(timeKey);
  });
}
