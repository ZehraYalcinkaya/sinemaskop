const menutoggle = document.getElementById("menu-toggle");
const mainMenu = document.getElementById("main-menu");

menutoggle.addEventListener("click", function () {
  const isOpen = mainMenu.classList.toggle("is-open");
  menutoggle.setAttribute("aria-expanded", isOpen);
});

const themeToggle = document.getElementById("theme-toggle");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.setAttribute("aria-pressed", "true");
}

themeToggle.addEventListener("click", function () {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.setAttribute("aria-pressed", isDark);
});

/* verileri çekecek olan fonksiyon */

async function getFilms() {
  const response = await fetch("data/films.json");

  if (!response.ok) {
    throw new Error("Film verisi alınamadı: " + response.status);
  }

  const films =
    await response.json(); /* cevap gelene kadar burada bekle demektir. */
  return films; /* response.json() gelen metni javascript dizisine çevirir.*/
}

/* Çağırıp test ediyorum. 

async function testFetch(){
    try{
        const films =await getFilms();
        console.log("Film sayısı:", films.length);
        console.log("İlk film:", films[0]);
    }catch(error){
        console.error("Hata:", error);
    }
}

testFetch(); */

function createFilmCard(film) {
  const card = document.createElement("article");
  card.className = "film-card";

  const link = document.createElement("a");
  link.className = "film-card_link";
  link.href = "detail.html?id=" + film.id;

  const poster = document.createElement("div");
  poster.className = "film-card_poster";

  const img = document.createElement("img");
  img.src = film.poster;
  img.alt = film.baslik + " filminin afişi";

  const score = document.createElement("span");
  score.className = "film-card_score";
  score.textContent = film.puan;

  const title = document.createElement("h3");
  title.className = "film-card_title";
  title.textContent = film.baslik;

  const meta = document.createElement("p");
  meta.className = "film-card_meta";
  meta.textContent =
    film.turler[0] + " . " + film.yil + " . " + film.sure + " dk";

  poster.append(img, score);
  link.append(poster, title, meta);
  const favoriteBtn = document.createElement("button");
  favoriteBtn.type = "button";
  favoriteBtn.className = "film-card_favorite";

  const isLiked =
    isLoggedIn() && getSavedIds(userStorageKey("favorites")).includes(film.id);

  favoriteBtn.textContent = isLiked ? "♥" : "♡";
  favoriteBtn.setAttribute("aria-pressed", String(isLiked));
  favoriteBtn.setAttribute(
    "aria-label",
    isLiked ? "Favorilerden çıkar" : "Favorilere ekle",
  );

  favoriteBtn.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();

    if (!requireLogin()) return;

    const added = toggleSavedId(userStorageKey("favorites"), film.id);
    favoriteBtn.textContent = added ? "♥" : "♡";
    favoriteBtn.setAttribute("aria-pressed", String(added));
    favoriteBtn.setAttribute(
      "aria-label",
      added ? "Favorilerden çıkar" : "Favorilere ekle",
    );

    if (document.getElementById("favorite-list") && !added) {
      window.location.reload();
    }
  });

  card.append(link, favoriteBtn);
 
  return card;
}

function renderFilms(films) {
  const filmList = document.getElementById("film-list");
  filmList.textContent = ""; /*eski kartları temizzlemek için*/

  films.forEach(function (film) {
    /*diziyi tek tek dolaşıp her film için kart üretir. */
    filmList.append(createFilmCard(film));
  });

  const loadMoreBtn = document.getElementById("load-more-btn");
  if (loadMoreBtn) {
    loadMoreBtn.hidden = films.length >= filteredFilms.length;
  }
}

function showMoreFilms() {
  visibleCount = visibleCount + pageSize;
  renderFilms(filteredFilms.slice(0, visibleCount));
}

let allFilms = [];

async function startFilmsPage() {
  const loading = document.getElementById("loading");
  const errorMessage = document.getElementById("error-message");

  try {
    const films = await getFilms();

    allFilms = films;
    fillGenreSelect(allFilms);
    const params = new URLSearchParams(window.location.search);
    const tur = params.get("tur");
    if (tur) {
      document.getElementById("genre-select").value = tur;
    }
    const q = params.get("q");
    if (q) {
      document.getElementById("search-input").value = q;
    }
    applyFilters();
  } catch (error) {
    errorMessage.hidden = false;
    console.error(error);
  } finally {
    loading.hidden = true;
  }
}

if (document.getElementById("film-list")) {
  document
    .getElementById("search-input")
    .addEventListener("input", applyFilters);
  document
    .getElementById("genre-select")
    .addEventListener("change", applyFilters);
  document
    .getElementById("sort-select")
    .addEventListener("change", applyFilters);

  document
    .getElementById("clear-filters")
    .addEventListener("click", function () {
      document.getElementById("search-input").value = "";
      document.getElementById("genre-select").value = "";
      document.getElementById("sort-select").value = "newest";
      applyFilters();
    });

  document
    .getElementById("filter-form")
    .addEventListener("submit", function (event) {
      event.preventDefault();
    });

  document
    .getElementById("load-more-btn")
    .addEventListener("click", showMoreFilms);

  startFilmsPage();
}

/* films.jsondan film türlerini üretiyorum */

function fillGenreSelect(films) {
  const genreSelect = document.getElementById("genre-select");
  const genres = [];

  films.forEach(function (film) {
    film.turler.forEach(function (tur) {
      if (!genres.includes(tur)) {
        genres.push(tur);
      }
    });
  });

  genres.sort(function (a, b) {
    return a.localeCompare(b, "tr");
  });

  genres.forEach(function (tur) {
    const option = document.createElement("option");
    option.value = tur;
    option.textContent = tur;
    genreSelect.append(option);
  });
}

/* filmleri arama ve filtreyle eşleştirip getirmek için*/
let filteredFilms = [];
let visibleCount = 0;
const pageSize = 8;

function applyFilters() {
  const searchText = document
    .getElementById("search-input")
    .value.trim()
    .toLocaleLowerCase("tr");
  const selectedGenre = document.getElementById("genre-select").value;
  const sortBy = document.getElementById("sort-select").value;
  const emptyResult = document.getElementById("empty-result");

  let filtered = allFilms.filter(function (film) {
    const matchesSearch = film.baslik
      .toLocaleLowerCase("tr")
      .includes(searchText);
    const matchesGenre =
      selectedGenre === "" || film.turler.includes(selectedGenre);
    return matchesSearch && matchesGenre;
  });

  if (sortBy === "newest") {
    filtered.sort(function (a, b) {
      return b.yil - a.yil;
    });
  } else if (sortBy === "oldest") {
    filtered.sort(function (a, b) {
      return a.yil - b.yil;
    });
  } else if (sortBy === "rating") {
    filtered.sort(function (a, b) {
      return b.puan - a.puan;
    });
  } else if (sortBy === "title-asc") {
    filtered.sort(function (a, b) {
      return a.baslik.localeCompare(b.baslik, "tr");
    });
  }

  filteredFilms = filtered;
  visibleCount = pageSize;
  renderFilms(filteredFilms.slice(0, visibleCount));
  document.getElementById("result-count").textContent =
    filtered.length + " film listeleniyor";
  emptyResult.hidden = filteredFilms.length > 0;
}

/* anasayfada puanı en yüksek 8 filmi gösteriyorum */

async function startHomePage() {
  const featuredList = document.getElementById("featured-films");
  const loading = document.getElementById("loading");
  const errorMessage = document.getElementById("error-message");

  try {
    const films = await getFilms();
    const topFilms = films
      .slice() /*orijinal diziyi bozmamak için kopyasını alıyorum*/
      .sort(function (a, b) {
        return b.puan - a.puan;
      }) /*puana göre sıralar*/
      .slice(0, 8); /*ilk 8 filmi seçer*/

    featuredList.textContent = "";
    topFilms.forEach(function (film) {
      featuredList.append(createFilmCard(film));
    });
  } catch (error) {
    errorMessage.hidden = false;
    console.error(error);
  } finally {
    loading.hidden = true;
  }
}

if (document.getElementById("featured-films")) {
  startHomePage();
}

const homeSearchForm = document.getElementById("home-search-form");

if (homeSearchForm) {
  homeSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const query = document.getElementById("home-search").value.trim();
    window.location.href = "films.html?q=" + encodeURIComponent(query);
  });
}

/*detay sayfasını başlatıyorum*/

async function startDetailPage() {
  const loading = document.getElementById("loading");
  const errorMessage = document.getElementById("error-message");
  const detailArticle = document.querySelector(".film-detail");

  const params = new URLSearchParams(window.location.search);
  const filmId = Number(params.get("id"));

  try {
    const films = await getFilms();
    const film = films.find(function (item) {
      return item.id === filmId;
    });
    if (!film) {
      detailArticle.hidden = true;
      errorMessage.hidden = false;
      return;
    }

    renderFilmDetail(film, films);
    detailArticle.hidden = false;

    document.querySelectorAll("main section").forEach(function (bolum) {
      bolum.hidden = false;
    });
  } catch (error) {
    detailArticle.hidden = true;
    errorMessage.hidden = false;
    console.error(error);
  } finally {
    loading.hidden = true;
  }
}

/* güller ile puanlandırma */
function renderRoses(puan) {
  const roseContainer = document.getElementById("rose-container");
  roseContainer.textContent = "";

  const filledCount = Math.round(puan / 20);

  for (let i = 1; i <= 5; i++) {
    const rose = document.createElement("span");
    rose.className = "rose";
    rose.textContent = "🌹";

    if (i <= filledCount) {
      rose.classList.add("is-filled");
    }

    roseContainer.append(rose);
  }

  roseContainer.setAttribute("role", "img");
  roseContainer.setAttribute(
    "aria-label",
    "Puan: " + puan + " /100, " + filledCount + " gül",
  );
}

function renderFilmDetail(film, allFilmList) {
  document.title = film.baslik + " | Sinemaskop";

  const posterFigure = document.querySelector(".film-poster");
  const posterCaption = document.getElementById("poster-caption");

  const img = document.createElement("img");
  img.src = film.poster;
  img.alt = film.baslik + " filmin afişi";
  posterFigure.prepend(img);
  posterCaption.textContent = film.baslik + " (" + film.yil + ")";

  document.getElementById("film-title").textContent =
    film.baslik + " (" + film.yil + ")";
  document.getElementById("film-meta").textContent =
    film.turler.join(", ") +
    " . " +
    film.sure +
    " dk · Yönetmen: " +
    film.yonetmen;
  document.getElementById("score-value").textContent = film.puan + " /100";
  renderRoses(film.puan);
  document.getElementById("film-summary").textContent = film.ozet;

  /*sahneleri gösteriyorum*/

  const scenesList = document.getElementById("scenes-list");
  scenesList.textContent = "";

  if (film.sahneler && film.sahneler.length > 0) {
    film.sahneler.forEach(function (sahneYolu, index) {
      const img = document.createElement("img");
      img.src = sahneYolu;
      img.alt = film.baslik + " sahnesi " + (index + 1);
      scenesList.append(img);
    });
  }

  /*oyuncuları gösteriyorum*/

  const castList = document.getElementById("cast-list");
  castList.textContent = "";
  film.oyuncular.forEach(function (oyuncu) {
    const card = document.createElement("article");
    card.className = "cast-card";

    const name = document.createElement("h3");
    name.textContent = oyuncu.ad;

    const role = document.createElement("p");
    role.textContent = oyuncu.rol;

    const link = document.createElement("a");
    link.href = oyuncu.resmiSayfa;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Resmi sayfa →";

    card.append(name, role, link);
    castList.append(card);
  });

  /* fragman gösteriyorum */
  const trailerContainer = document.getElementById("trailer-container");
  trailerContainer.textContent = "";
  if (film.fragmanId) {
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube.com/embed/" + film.fragmanId;
    iframe.title = film.baslik + " fragmanı";
    iframe.allowFullscreen = true;
    trailerContainer.append(iframe);
  }

  /* benzer filmeleri göstermek için */
  const similarContainer = document.getElementById("similar-films");
  similarContainer.textContent = "";
  const similar = allFilmList
    .filter(function (item) {
      return (
        item.id !== film.id &&
        item.turler.some(function (tur) {
          return film.turler.includes(tur);
        })
      );
    })
    .slice(0, 4);

  similar.forEach(function (item) {
    similarContainer.append(createFilmCard(item));
  });

  const likeButton = document.getElementById("like-button");
  const watchlistButton = document.getElementById("watchlist-button");

  if (likeButton) {
    const isLiked = getSavedIds(userStorageKey("favorites")).includes(film.id);
    likeButton.textContent = isLiked ? "Beğenildi" : "Beğen";
    likeButton.setAttribute("aria-pressed", String(isLiked));

    likeButton.addEventListener("click", () => {
      if (!requireLogin()) return;
      const added = toggleSavedId(userStorageKey("favorites"), film.id);
      likeButton.textContent = added ? "Beğenildi" : "Beğen";
      likeButton.setAttribute("aria-pressed", String(added));
    });
  }

  if (watchlistButton) {
    const isSaved = getSavedIds(userStorageKey("watchlist")).includes(film.id);
    watchlistButton.textContent = isSaved
      ? "İzleme Listesinde"
      : "İzleme Listesine Ekle";
    watchlistButton.setAttribute("aria-pressed", String(isSaved));

    watchlistButton.addEventListener("click", () => {
      if (!requireLogin()) return;
      const added = toggleSavedId(userStorageKey("watchlist"), film.id);
      watchlistButton.textContent = added
        ? "İzleme Listesinde"
        : "İzleme Listesine Ekle";
      watchlistButton.setAttribute("aria-pressed", String(added));
    });
  }

  /*arkadaşa önerme penderesi için */
  const recommendButton = document.getElementById("recommend-button");
  const recommendDialog = document.getElementById("recommend-dialog");
  const recommendForm = document.getElementById("recommend-form");
  const closeRecommend = document.getElementById("close-recommend");
  const recommendFilmName = document.getElementById("recommend-film-name");

  if (recommendButton && recommendDialog) {
    recommendFilmName.textContent = film.baslik;

    recommendButton.addEventListener("click", () => {
      if (!requireLogin()) return;
      recommendDialog.showModal();
    });

    closeRecommend.addEventListener("click", () => {
      recommendDialog.close();
    });

    recommendForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const email1 = document.getElementById("friend-email-1");
      const email2 = document.getElementById("friend-email-2");
      const email3 = document.getElementById("friend-email-3");
      const optionalMessage = document
        .getElementById("recommend-message")
        .value.trim();

      let valid = true;

      if (
        email1.value.trim() === "" ||
        !emailPattern.test(email1.value.trim())
      ) {
        document.getElementById("error-friend-1").textContent =
          "Geçerli bir e-posta gir.";
        return false;
      } else {
        document.getElementById("error-friend-1").textContent = "";
      }

      function checkOptional(input, errorId) {
        const value = input.value.trim();
        if (value !== "" && !emailPattern.test(value)) {
          document.getElementById(errorId).textContent =
            "Geçerli bir e-posta gir.";
          return false;
        }
        document.getElementById(errorId).textContent = "";
        return true;
      }

      if (!checkOptional(email2, "error-friend-2")) valid = false;
      if (!checkOptional(email3, "error-friend-3")) valid = false;

      if (!valid) return;

      const recipients = [email1, email2, email3]
        .map((el) => el.value.trim())
        .filter((addr) => addr !== "")
        .join(",");

      const trailerLink = "https://www.youtube.com/watch?v=" + film.fragmanId;
      const subject = encodeURIComponent("Sinemaskop: " + film.baslik);
      let body = encodeURIComponent(
        "Merhaba!\n\n" +
          film.baslik +
          " filmini öneriyorum.\n" +
          "Fragman : " +
          trailerLink +
          "\n\n",
      );

      if (optionalMessage !== "") {
        body = encodeURIComponent(
          optionalMessage +
            "\n\n" +
            "Film: " +
            film.baslik +
            "\nFragman: " +
            trailerLink,
        );
      }

      window.location.href =
        "mailto:" + recipients + "?subject=" + subject + "&body=" + body;
      recommendDialog.close();
    });
  }
}

if (document.getElementById("film-title")) {
  startDetailPage();
}

function getSavedIds(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveIds(key, ids) {
  localStorage.setItem(key, JSON.stringify(ids));
}

/*film eklenince veya çıkarılınca toggle veriyorum*/

function toggleSavedId(key, filmId) {
  const ids = getSavedIds(key);
  const index = ids.indexOf(filmId);

  if (index === -1) {
    ids.push(filmId);
  } else {
    ids.splice(index, 1);
  }

  saveIds(key, ids);
  return index === -1;
}

const favoriteList = document.getElementById("favorite-list");
const favoriteCount = document.getElementById("favorite-count");
const emptyFavorites = document.getElementById("empty-favorites");
const tabFavorites = document.getElementById("tab-favorites");
const tabWatchList = document.getElementById("tab-watchlist");

function getUsers() {
  const raw = localStorage.getItem("sinemaskop_users");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("sinemaskop_users", JSON.stringify(users));
}

function getCurrentUser() {
  return localStorage.getItem("sinemaskop_user");
}

function userStorageKey(listName) {
  return "sinemaskop_" + listName + "_" + getCurrentUser();
}

/*giriş yapmadan beğenmek yokk */
function isLoggedIn() {
  return localStorage.getItem("sinemaskop_user") !== null;
}

function requireLogin() {
  if (isLoggedIn()) return true;

  const dialog = document.getElementById("giris-dialog");
  if (dialog) dialog.showModal();
  return false;
}

if (favoriteList) {
  let activeTab = userStorageKey("favorites");
  let allFilms = [];

  function renderSavedList() {
    const savedIds = getSavedIds(activeTab);
    const savedFilms = allFilms.filter((film) => savedIds.includes(film.id));

    favoriteList.textContent = "";

    if (favoriteCount) {
      favoriteCount.textContent = "Toplam " + savedFilms.length + " film";
    }

    if (savedFilms.length === 0) {
      if (emptyFavorites) emptyFavorites.hidden = false;
      return;
    }

    if (emptyFavorites) emptyFavorites.hidden = true;
    savedFilms.forEach((film) => {
      favoriteList.appendChild(createFilmCard(film));
    });
  }

  async function startFavoritesPage() {
    const loading = document.getElementById("loading");
    const errorMessage = document.getElementById("error-message");

    if (!isLoggedIn()) {
      favoriteList.textContent = "";
      if (emptyFavorites) {
        emptyFavorites.textContent =
          "Favorilerini görmek için giriş yapmalısın.";
        emptyFavorites.hidden = false;
      }
      if (loading) loading.hidden = true;
      requireLogin();
      return;
    }

    try {
      allFilms = await getFilms();
      renderSavedList();
    } catch (error) {
      if (emptyFavorites) {
        errorMessage.hidden = false;
      }
    } finally {
      loading.hidden = true;
    }
  }

  if (tabFavorites && tabWatchList) {
    tabFavorites.addEventListener("click", () => {
      activeTab = userStorageKey("favorites");
      tabFavorites.setAttribute("aria-pressed", "true");
      tabWatchList.setAttribute("aria-pressed", "false");
      renderSavedList();
    });

    tabWatchList.addEventListener("click", () => {
      activeTab = userStorageKey("watchlist");
      tabWatchList.setAttribute("aria-pressed", "true");
      tabFavorites.setAttribute("aria-pressed", "false");
      renderSavedList();
    });
  }

  startFavoritesPage();
}

/* iletişim formunu doğrulamak için  */
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectInput = document.getElementById("contact-subject");
  const messageInput = document.getElementById("contact-message");
  const successMessage = document.getElementById("success-message");

  function showError(input, errorId, text) {
    document.getElementById(errorId).textContent = text;
    input.classList.toggle("invalid", text !== "");
    input.setAttribute("aria-invalid", String(text !== ""));
  }

  /*isim kısmını kontrol ediyorum */

  function validateName() {
    const value = nameInput.value.trim();
    if (value === "") {
      showError(nameInput, "error-name", "Ad soyad alanı boş bırakılamaz.");
      return false;
    }
    if (value.length < 2) {
      showError(nameInput, "error-name", "Ad soyad en az 2 karakter olmalı.");
      return false;
    }
    showError(nameInput, "error-name", "");
    return true;
  }

  /*email doğrulaması için */
  function validateEmail() {
    const value = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value === "") {
      showError(emailInput, "error-email", "E-posta alanı boş bırakılamaz.");
      return false;
    }
    if (!emailPattern.test(value)) {
      showError(emailInput, "error-email", "Geçerli bir e-posta adresi gir.");
      return false;
    }
    showError(emailInput, "error-email", "");
    return true;
  }

  function validateSubject() {
    if (subjectInput.value === "") {
      showError(subjectInput, "error-subject", "Lütfen bir konu seç.");
      return false;
    }
    showError(subjectInput, "error-subject", "");
    return true;
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (value.length < 10) {
      showError(
        messageInput,
        "error-message",
        "Mesaj en az 10 karakter olmalı.",
      );
      return false;
    }
    showError(messageInput, "error-message", "");
    return true;
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    //her doğrulamayı ayrı ayrı yapıyorum
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isSubjectValid = validateSubject();
    const isMessageValid = validateMessage();

    if (!(isNameValid && isEmailValid && isSubjectValid && isMessageValid)) {
      successMessage.hidden = true;
      return;
    }

    successMessage.hidden = false;
    contactForm.reset();
  });
}

/*giriş ekranı ve giriş alma*/

const girisDialog = document.getElementById("giris-dialog");
const signInButton = document.querySelector(".sign-in");
const signUpButton = document.querySelector(".sign-up");
const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const closeAuth = document.getElementById("close-auth");

if (girisDialog && signInButton && signUpButton) {
  let authMode = "login";

  function openAuth(mode) {
    authMode = mode;
    authTitle.textContent = mode === "signup" ? "Kayıt Ol" : "Giriş Yap";
    authSubmit.textContent = mode === "signup" ? "Kayıt Ol" : "Giriş Yap";
    girisDialog.showModal();
  }

  signUpButton.addEventListener("click", () => openAuth("signup"));
  closeAuth.addEventListener("click", () => girisDialog.close());

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("auth-email");
    const password = document.getElementById("auth-password");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let valid = true;

    if (!emailPattern.test(email.value.trim())) {
      document.getElementById("error-auth-email").textContent =
        "Geçerli bir e-posta gir.";
      valid = false;
    } else {
      document.getElementById("error-auth-email").textContent = "";
    }

    if (password.value.length < 6) {
      document.getElementById("error-auth-password").textContent =
        "Şifre en az 6 karakter olmalı.";
      valid = false;
    } else {
      document.getElementById("error-auth-password").textContent = "";
    }

    if (!valid) return;

    const emailValue = email.value.trim().toLocaleLowerCase("tr");
    const passwordValue = password.value;
    const users = getUsers();
    const existing = users.find(function (user) {
      return user.email === emailValue;
    });

    if (authMode === "signup") {
      if (existing) {
        document.getElementById("error-auth-email").textContent =
          "Bu e-posta zaten kayıtlı.";
        return;
      }
      users.push({ email: emailValue, password: passwordValue });
      saveUsers(users);
    } else {
      if (!existing || existing.password !== passwordValue) {
        document.getElementById("error-auth-password").textContent =
          "E-posta veya şifre hatalı.";
        return;
      }
    }

    localStorage.setItem("sinemaskop_user", emailValue);
    updateAuthButtons();
    girisDialog.close();
    authForm.reset();
  });

  function updateAuthButtons() {
    if (!signInButton || !signUpButton) return;
    if (isLoggedIn()) {
      signInButton.textContent = "Çıkış";
      signUpButton.hidden = true;
    } else {
      signInButton.textContent = "Giriş";
      signUpButton.hidden = false;
    }
  }
  updateAuthButtons();
  signInButton.addEventListener("click", () => {
    if (isLoggedIn()) {
      localStorage.removeItem("sinemaskop_user");
      updateAuthButtons();
      window.location.reload();
    } else {
      openAuth("login");
    }
  });
}
