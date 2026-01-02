const BASE = "https://api.sansekai.my.id/api";

const provider = "dramabox"; // FIX
const categories = [
  { key: "latest", label: "Terbaru" },
  { key: "trending", label: "Trending" }
];

let currentCategory = "latest";

const catDiv = document.getElementById("categories");
const list = document.getElementById("list");

categories.forEach(cat => {
  const btn = document.createElement("button");
  btn.innerText = cat.label;
  btn.onclick = () => {
    currentCategory = cat.key;
    loadData();
  };
  catDiv.appendChild(btn);
});

function normalize(item) {
  return {
    id: item.bookId,
    title: item.bookName,
    poster: item.coverWap
  };
}

function extractList(res) {
  if (Array.isArray(res)) return res;

  if (res.columnVoList) {
    let all = [];
    res.columnVoList.forEach(col => {
      if (Array.isArray(col.bookList)) {
        all = all.concat(col.bookList);
      }
    });
    return all;
  }

  return [];
}

function loadData() {
  list.innerHTML = "Loading...";

  fetch(`${BASE}/dramabox/${currentCategory}`)
    .then(r => r.json())
    .then(res => {
      list.innerHTML = "";

      const rawList = extractList(res);

      rawList.forEach(raw => {
        const item = normalize(raw);
        if (!item.id) return;

        const card = document.createElement("div");
        card.className = "v-card";
        card.innerHTML = `
          <img src="${item.poster}">
          <div class="v-card-info">
          <h3 class="title">${item.title}</h3>
          <a href="detail.html?bookId=${item.id}" class="btn">
            Lihat Episode
          </a>
          </div>
        `;
        list.appendChild(card);

        console.log(item);
      });
    });
}

function renderCard(item) {

  return `
    <div class="v-card">
      <img src="${item.coverWap}" alt="${item.bookName}">
      <div class="v-card-info">
        <h3 class="title">${item.bookName}</h3>
        <a href="detail.html?bookId=${item.id}" class="btn">
          Lihat Episode
        </a>
      </div>
    </div>
  `;
}


loadData();
