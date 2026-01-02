const BASE = "https://api.sansekai.my.id/api";
const params = new URLSearchParams(location.search);
const bookId = params.get("bookId");

if (!bookId) {
  document.body.innerHTML = "<p>BookId tidak valid</p>";
  throw new Error("Missing bookId");
}

/* =========================
   LOAD DETAIL
========================= */
fetch(`${BASE}/dramabox/detail?bookId=${bookId}`)
  .then(r => r.json())
  .then(res => {
    const book = res?.data?.book || res;
    document.getElementById("poster").src = book.cover || book.coverWap;
    document.getElementById("title").innerText = book.bookName;
    document.getElementById("desc").innerText = book.introduction || "";
  });

/* =========================
   LOAD EPISODE LIST
========================= */
fetch(`${BASE}/dramabox/allepisode?bookId=${bookId}`)
  .then(r => r.json())
  .then(res => {
    const list =
      res.chapterList ||
      res.data?.chapterList ||
      res.data ||
      res;

    if (!Array.isArray(list)) return;

    const wrap = document.getElementById("episodes");
    const lastEpisode = localStorage.getItem(`lastEpisode_${bookId}`);

    wrap.innerHTML = "";

    list.forEach((ep, i) => {
      const chapterId = ep.chapterId || ep.id;
      if (!chapterId) return;

      const a = document.createElement("a");
      a.href = `watch.html?bookId=${bookId}&chapterId=${chapterId}`;
      a.className = "episode-item";
      a.textContent = `Episode ${i + 1}`;

      if (String(chapterId) === String(lastEpisode)) {
        a.classList.add("resume");
        a.textContent = `▶ Lanjutkan Episode ${i + 1}`;
      }

      wrap.appendChild(a);
    });
  });
