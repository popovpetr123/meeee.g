const GENRES = [
  {
    name: "Фэнтези",
    icon: "🐉",
    description: "Магические миры, драконы, волшебство и легенды.",
    tags: [
      ["Драконы", "dragons"],
      ["Магия и волшебники", "magic"],
      ["Эпическое фэнтези", "epic fantasy"],
      ["Тёмное фэнтези", "dark fantasy"],
      ["Городское фэнтези", "urban fantasy"],
      ["Мифология", "mythology"],
      ["Волшебные существа", "fairy tales"],
      ["Фэнтези-приключения", "fantasy adventure"]
    ]
  },
  {
    name: "Детектив",
    icon: "🔎",
    description: "Тайны, расследования, загадки и преступления.",
    tags: [
      ["Классический детектив", "detective fiction"],
      ["Психологический детектив", "psychological thriller"],
      ["Полицейский детектив", "police procedural"],
      ["Исторический детектив", "historical mystery"],
      ["Шпионский детектив", "spy fiction"],
      ["Судебный детектив", "legal thriller"],
      ["Загадочные убийства", "murder mystery"],
      ["Приключенческий детектив", "detective adventure"]
    ]
  },
  {
    name: "Романтика",
    icon: "🌹",
    description: "Любовь, отношения, чувства и жизненные истории.",
    tags: [
      ["Историческая романтика", "historical romance"],
      ["Современная романтика", "contemporary romance"],
      ["Подростковая романтика", "young adult romance"],
      ["Романтическая драма", "romantic drama"],
      ["Романтическая комедия", "romantic comedy"],
      ["Любовные письма", "love stories"],
      ["Классическая романтика", "classic romance"],
      ["Романтическое фэнтези", "fantasy romance"]
    ]
  },
  {
    name: "Классика",
    icon: "📜",
    description: "Знаменитые произведения мировой литературы.",
    tags: [
      ["Русская классика", "russian literature"],
      ["Европейская классика", "european literature"],
      ["Английская классика", "english literature"],
      ["Французская классика", "french literature"],
      ["Американская классика", "american literature"],
      ["Античная литература", "ancient literature"],
      ["Классическая драма", "classic drama"],
      ["Классические рассказы", "classic short stories"]
    ]
  },
  {
    name: "Мистика",
    icon: "🌙",
    description: "Необъяснимые явления, загадки и сверхъестественное.",
    tags: [
      ["Готика", "gothic fiction"],
      ["Призраки", "ghost stories"],
      ["Вампиры", "vampires"],
      ["Мистические тайны", "supernatural fiction"],
      ["Паранормальное", "paranormal"],
      ["Мифические существа", "mythical creatures"],
      ["Мрачные истории", "dark fiction"],
      ["Мистические рассказы", "mystery stories"]
    ]
  },
  {
    name: "Приключения",
    icon: "🧭",
    description: "Путешествия, открытия и невероятные испытания.",
    tags: [
      ["Морские приключения", "sea adventure"],
      ["Путешествия", "travel adventure"],
      ["Выживание", "survival fiction"],
      ["Исторические приключения", "historical adventure"],
      ["Поиски сокровищ", "treasure hunt"],
      ["Экспедиции", "exploration"],
      ["Приключения в джунглях", "jungle adventure"],
      ["Приключенческая классика", "adventure classics"]
    ]
  },
  {
    name: "Фантастика",
    icon: "🚀",
    description: "Космос, технологии, будущее и другие миры.",
    tags: [
      ["Космическая фантастика", "space science fiction"],
      ["Киберпанк", "cyberpunk"],
      ["Постапокалипсис", "post apocalyptic fiction"],
      ["Антиутопия", "dystopian fiction"],
      ["Путешествия во времени", "time travel"],
      ["Роботы и ИИ", "robots artificial intelligence"],
      ["Научная фантастика", "science fiction"],
      ["Первый контакт", "first contact science fiction"]
    ]
  },
  {
    name: "Философия",
    icon: "💭",
    description: "Размышления о жизни, обществе и человеческой природе.",
    tags: [
      ["Смысл жизни", "meaning of life"],
      ["Философия человека", "philosophy of human nature"],
      ["Этика и мораль", "ethics"],
      ["Стоицизм", "stoicism"],
      ["Восточная философия", "eastern philosophy"],
      ["Политическая философия", "political philosophy"],
      ["Самопознание", "self knowledge"],
      ["Философская классика", "philosophy classics"]
    ]
  }
];

const FAVORITES_KEY = "bookverse_favorites";
const THEME_KEY = "bookverse_theme";

let currentBooks = [];
let currentOffset = 0;
let currentQuery = "";
let currentLimit = 20;
let currentGenre = "";
let currentTag = "";
let loading = false;

function getParam(name) {
  return new URLSearchParams(location.search).get(name) || "";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFavorites(items) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
  updateFavoriteCount();
}

function isFavorite(id) {
  return getFavorites().some(book => String(book.id) === String(id));
}

function updateFavoriteCount() {
  const count = document.getElementById("favoriteCount");
  if (count) count.textContent = getFavorites().length;
}

function toggleFavorite(book) {
  let favorites = getFavorites();

  if (favorites.some(item => String(item.id) === String(book.id))) {
    favorites = favorites.filter(item => String(item.id) !== String(book.id));
  } else {
    favorites.push(book);
  }

  saveFavorites(favorites);
  renderFavorites();
  renderCurrentCards();
}

function getBookUrl(book) {
  const params = new URLSearchParams({
    id: book.id || "",
    title: book.title || "",
    author: book.author || "",
    year: book.year || "",
    cover: book.cover || "",
    description: book.description || ""
  });

  return `book.html?${params.toString()}`;
}

function getReaderUrl(book) {
  const params = new URLSearchParams({
    title: book.title || "",
    author: book.author || "",
    id: book.id || ""
  });

  return `reader.html?${params.toString()}`;
}

function normalizeBook(item) {
  const author = item.author_name?.[0] || "Автор неизвестен";
  const year = item.first_publish_year || "";
  const cover = item.cover_i
    ? `https://covers.openlibrary.org/b/id/${item.cover_i}-L.jpg`
    : "";

  return {
    id: item.key || `${item.title}-${author}`,
    title: item.title || "Без названия",
    author,
    year,
    cover,
    description: "Откройте страницу произведения, чтобы узнать больше о книге.",
    subjects: item.subject || []
  };
}

function bookCard(book) {
  const saved = isFavorite(book.id);
  const cover = book.cover
    ? `<img class="book-cover" src="${escapeHTML(book.cover)}" alt="${escapeHTML(book.title)}" onerror="this.style.display='none'">`
    : "";

  return `
    <article class="book-card">
      <div class="cover-wrap">
        <a href="${getBookUrl(book)}">
          <div class="cover-placeholder">${escapeHTML(book.title)}</div>
          ${cover}
        </a>
        <button class="favorite-button ${saved ? "saved" : ""}"
          data-favorite="${escapeHTML(book.id)}"
          aria-label="Добавить в избранное">
          ${saved ? "♥" : "♡"}
        </button>
      </div>
      <a href="${getBookUrl(book)}">
        <h3>${escapeHTML(book.title)}</h3>
      </a>
      <div class="author">${escapeHTML(book.author)}</div>
      ${book.year ? `<div class="book-year">${escapeHTML(book.year)}</div>` : ""}
    </article>
  `;
}

function renderBooks(element, books) {
  if (!element) return;

  if (!books.length) {
    element.innerHTML = `<p class="empty-message">Книги не найдены. Попробуй другой подраздел.</p>`;
    return;
  }

  element.innerHTML = books.map(bookCard).join("");
}

function renderCurrentCards() {
  const grid = document.getElementById("bookGrid");
  if (grid) renderBooks(grid, currentBooks);
}

async function searchBooks(query, offset = 0) {
  if (loading) return [];
  loading = true;

  const info = document.getElementById("resultInfo");
  if (info) info.textContent = "Загружаем книги...";

  try {
    const url = new URL("https://openlibrary.org/search.json");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "20");
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("fields", "key,title,author_name,first_publish_year,cover_i,subject");

    const response = await fetch(url);
    if (!response.ok) throw new Error("Не удалось загрузить каталог");

    const data = await response.json();
    const books = (data.docs || []).map(normalizeBook);

    if (info) {
      info.textContent = `Найдено книг: ${data.numFound || books.length}. Показано: ${books.length}.`;
    }

    return books;
  } catch (error) {
    console.error(error);
    if (info) info.textContent = "Не удалось загрузить книги. Проверь подключение к интернету.";
    return [];
  } finally {
    loading = false;
  }
}

async function loadCatalog(query, append = false) {
  const books = await searchBooks(query, append ? currentOffset : 0);

  if (!append) {
    currentBooks = books;
    currentOffset = 20;
  } else {
    currentBooks = [...currentBooks, ...books];
    currentOffset += 20;
  }

  renderCurrentCards();

  const more = document.getElementById("loadMore");
  if (more) more.style.display = books.length ? "block" : "none";
}

function renderGenres() {
  const grid = document.getElementById("genreGrid");
  if (!grid) return;

  grid.innerHTML = GENRES.map((genre, index) => `
    <a class="genre-card" href="genre.html?genre=${encodeURIComponent(genre.name)}">
      <div class="genre-icon">${genre.icon}</div>
      <h3>${escapeHTML(genre.name)}</h3>
      <p>${escapeHTML(genre.description)}</p>
      <p>${genre.tags.length} подразделов →</p>
    </a>
  `).join("");
}

function setupCatalogFilters() {
  const genreSelect = document.getElementById("genreSelect");
  const subSelect = document.getElementById("subgenreSelect");
  const search = document.getElementById("searchInput");

  if (!genreSelect || !subSelect) return;

  genreSelect.innerHTML += GENRES.map(genre =>
    `<option value="${escapeHTML(genre.name)}">${escapeHTML(genre.name)}</option>`
  ).join("");

  function updateSubgenres() {
    const genre = GENRES.find(item => item.name === genreSelect.value);

    subSelect.innerHTML = `<option value="">Все подразделы</option>`;

    if (genre) {
      subSelect.innerHTML += genre.tags.map(tag =>
        `<option value="${escapeHTML(tag[1])}">${escapeHTML(tag[0])}</option>`
      ).join("");
    }
  }

  genreSelect.addEventListener("change", () => {
    updateSubgenres();
    runCatalogSearch();
  });

  subSelect.addEventListener("change", runCatalogSearch);

  let searchTimer;
  search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runCatalogSearch, 450);
  });

  function runCatalogSearch() {
    const genre = GENRES.find(item => item.name === genreSelect.value);
    const tag = subSelect.value;
    const text = search.value.trim();

    let query = "";

    if (tag) {
      query = `subject:${tag}`;
    } else if (genre) {
      query = `subject:${genre.name.toLowerCase()}`;
    } else {
      query = text || "popular fiction books";
    }

    if (text) query += ` ${text}`;

    currentQuery = query;
    loadCatalog(query);
  }

  runCatalogSearch();
}

function setupGenrePage() {
  const name = getParam("genre");
  const genre = GENRES.find(item => item.name === name);

  const title = document.getElementById("genreTitle");
  const description = document.getElementById("genreDescription");
  const tagsBox = document.getElementById("subgenreTags");

  if (!genre) {
    if (title) title.textContent = "Жанр не найден";
    return;
  }

  document.title = `${genre.name} — BookVerse`;
  if (title) title.textContent = `${genre.icon} ${genre.name}`;
  if (description) description.textContent = genre.description;

  if (tagsBox) {
    tagsBox.innerHTML = genre.tags.map((tag, index) => `
      <button class="tag ${index === 0 ? "active" : ""}"
        data-tag="${escapeHTML(tag[1])}">
        ${escapeHTML(tag[0])}
      </button>
    `).join("");
  }

  const firstTag = genre.tags[0];
  currentQuery = `subject:${firstTag[1]}`;
  loadCatalog(currentQuery);

  tagsBox?.addEventListener("click", event => {
    const button = event.target.closest("[data-tag]");
    if (!button) return;

    tagsBox.querySelectorAll(".tag").forEach(tag => tag.classList.remove("active"));
    button.classList.add("active");

    currentQuery = `subject:${button.dataset.tag}`;
    loadCatalog(currentQuery);
  });
}

function getBookFromUrl() {
  return {
    id: getParam("id"),
    title: getParam("title") || "Книга",
    author: getParam("author") || "Автор неизвестен",
    year: getParam("year"),
    cover: getParam("cover"),
    description: getParam("description") || "Информация о произведении."
  };
}

function renderBookDetails() {
  const box = document.getElementById("bookDetails");
  if (!box) return;

  const book = getBookFromUrl();
  const cover = book.cover
    ? `<img class="detail-cover" src="${escapeHTML(book.cover)}" alt="${escapeHTML(book.title)}">`
    : `<div class="detail-placeholder">${escapeHTML(book.title)}</div>`;

  box.innerHTML = `
    <div>${cover}</div>
    <div class="detail-info">
      <span class="eyebrow">КНИГА BOOKVERSE</span>
      <h1>${escapeHTML(book.title)}</h1>
      <p class="detail-author">${escapeHTML(book.author)} ${book.year ? "· " + escapeHTML(book.year) : ""}</p>
      <p class="detail-description">${escapeHTML(book.description)}</p>
      <p>Найди доступную электронную версию произведения через библиотечные каталоги.</p>
      <div class="detail-actions">
        <a class="main-btn" href="${getReaderUrl(book)}">Читать книгу →</a>
        <button class="secondary-btn" id="detailFavorite">
          ${isFavorite(book.id) ? "♥ В избранном" : "♡ В избранное"}
        </button>
      </div>
    </div>
  `;

  document.getElementById("detailFavorite")?.addEventListener("click", () => {
    toggleFavorite(book);
    renderBookDetails();
  });
}

function renderReader() {
  const box = document.getElementById("readerContent");
  if (!box) return;

  const title = getParam("title") || "Книга";
  const author = getParam("author") || "";
  const id = getParam("id") || "";

  const searchText = `${title} ${author}`.trim();
  const encoded = encodeURIComponent(searchText);

  const openLibrarySearch = `https://openlibrary.org/search?q=${encoded}`;
  const googleBooksSearch = `https://books.google.com/books?q=${encoded}`;
  const gutenbergSearch = `https://www.gutenberg.org/ebooks/search/?query=${encoded}`;
  const archiveSearch = `https://archive.org/search?query=${encoded}`;

  box.innerHTML = `
    <span class="eyebrow">СТРАНИЦА ЧТЕНИЯ</span>
    <h1>${escapeHTML(title)}</h1>
    <p>${escapeHTML(author)}</p>
    <p>
      Выбери библиотеку, чтобы найти доступную электронную версию.
      Наличие полного текста зависит от конкретного издания и прав на произведение.
    </p>

    <div class="read-links">
      <a class="read-link" href="${openLibrarySearch}" target="_blank" rel="noopener">
        <strong>Open Library →</strong>
        <span>Поиск книги и доступных электронных изданий</span>
      </a>

      <a class="read-link" href="${gutenbergSearch}" target="_blank" rel="noopener">
        <strong>Project Gutenberg →</strong>
        <span>Бесплатные электронные книги, преимущественно общественное достояние</span>
      </a>

      <a class="read-link" href="${googleBooksSearch}" target="_blank" rel="noopener">
        <strong>Google Books →</strong>
        <span>Поиск изданий и доступных фрагментов</span>
      </a>

      <a class="read-link" href="${archiveSearch}" target="_blank" rel="noopener">
        <strong>Internet Archive →</strong>
        <span>Поиск цифровых копий и доступных для чтения изданий</span>
      </a>
    </div>
  `;
}

function renderFavorites() {
  const grid = document.getElementById("bookGrid");
  if (!grid) return;

  const favorites = getFavorites();
  const empty = document.getElementById("emptyFavorites");

  if (empty) {
    empty.textContent = favorites.length
      ? ""
      : "Здесь пока пусто. Добавляй понравившиеся книги в избранное.";
  }

  renderBooks(grid, favorites);
}

function setupHomeSlider() {
  const slider = document.getElementById("heroSlider");
  if (!slider) return;

  const slides = [
    {
      title: "Открой дверь в мир фэнтези",
      text: "Драконы, магия, легенды и целые вселенные ждут тебя.",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600"
    },
    {
      title: "Тайны, которые хочется разгадать",
      text: "Погрузись в детективные истории и попробуй найти ответ раньше героя.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600"
    },
    {
      title: "Путешествуй между страницами",
      text: "Открывай новые страны, эпохи и необычные миры.",
      image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600"
    }
  ];

  let index = 0;

  function showSlide() {
    const slide = slides[index];

    slider.style.backgroundImage =
      `linear-gradient(90deg, rgba(34,48,31,.94), rgba(68,66,43,.55)), url("${slide.image}")`;

    slider.querySelector(".slide-content").innerHTML = `
      <span class="eyebrow">МИР КНИГ ЖДЁТ ТЕБЯ</span>
      <h1>${slide.title}</h1>
      <p>${slide.text}</p>
      <a class="main-btn" href="catalog.html">Открыть каталог →</a>
    `;

    index = (index + 1) % slides.length;
  }

  showSlide();
  setInterval(showSlide, 5500);
}

async function setupFeaturedBooks() {
  const box = document.getElementById("featuredBooks");
  if (!box) return;

  const books = await searchBooks("popular classic fiction fantasy adventure", 0);
  renderBooks(box, books.slice(0, 5));
}

function setupTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }

  const button = document.getElementById("themeToggle");
  if (!button) return;

  button.textContent = document.body.classList.contains("dark") ? "☀" : "☾";

  button.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    button.textContent = dark ? "☀" : "☾";
  });
}

function setupFavoriteButtons() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;

    const id = button.dataset.favorite;
    const book = currentBooks.find(item => String(item.id) === String(id))
      || getFavorites().find(item => String(item.id) === String(id));

    if (book) toggleFavorite(book);
  });
}

function setupLoadMore() {
  const button = document.getElementById("loadMore");
  if (!button) return;

  button.addEventListener("click", () => {
    if (currentQuery) loadCatalog(currentQuery, true);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  updateFavoriteCount();
  setupFavoriteButtons();
  setupLoadMore();

  const page = document.body.dataset.page;

  if (page === "home") {
    renderGenres();
    setupHomeSlider();
    setupFeaturedBooks();
  }

  if (page === "catalog") {
    setupCatalogFilters();
  }

  if (page === "genre") {
    setupGenrePage();
  }

  if (page === "book") {
    renderBookDetails();
  }

  if (page === "reader") {
    renderReader();
  }

  if (page === "favorites") {
    renderFavorites();
  }
});