# Sinemaskop

**Canlı site:** https://zehrayalcinkaya.github.io/sinemaskop/  
**GitHub deposu:** https://github.com/ZehraYalcinkaya/sinemaskop

## Amaç

Sinemaskop, animasyon filmlerini listeleyen, arayıp filtreleyen, detayına bakan, güllerle puanlayan, favorilere / izleme listesine ekleyen ve arkadaşa önerebilen bir film keşif sitesidir. Proje yalnızca HTML, CSS ve JavaScript ile yazılmıştır. Bootstrap, Tailwind veya jQuery kullanılmamıştır.

## Sayfalar

- `index.html` — Ana sayfa. En yüksek puanlı 8 filmi, tür bağlantılarını ve Filmler sayfasına giden arama kutusunu gösterir.
- `films.html` — Tüm filmler. Arama, türe göre filtre, sıralama ve “Daha Fazla Yükle” vardır. Ana sayfadan gelen `?q=` araması burada uygulanır.
- `detail.html` — Film detayı. Afiş, 100 üzerinden puan, 5 güllük gösterim, özet, sahneler, oyuncular, fragman, benzer filmler, beğen / izleme listesi / arkadaşa öner.
- `favorites.html` — Favoriler ve izleme listesi (`localStorage`). Giriş yapılmadan listeler gösterilmez.
- `contact.html` — İletişim formu ve JavaScript doğrulaması.

Tüm sayfalarda ortak menü, tema düğmesi ve giriş/kayıt penceresi vardır. Film kartlarında favori kalbi vardır.

## Klasör yapısı

- `css/styles.css` — tek stil dosyası
- `js/script.js` — tek JavaScript dosyası
- `data/films.json` — 30 filmlik veri
- `img/posterler/` — afişler
- `img/sahneler/` — sahne görselleri
- `img/ekran/` — README ekran görüntüleri
- `fonts/` — Agrave Pro değişken font

## Veri kaynağı

Film verisi harici bir API’den değil, projedeki `data/films.json` dosyasından `fetch` ile okunur. API anahtarı yoktur.

Her filmde `id`, `baslik`, `yil`, `sure`, `turler`, `yonetmen`, `puan`, `ozet`, `poster`, `sahneler`, `fragmanId`, `oyuncular` alanları vardır.

## Gereksinimlerin karşılandığı yerler

### HTML
- En az 3 sayfa ve ortak menü: `index.html`, `films.html`, `detail.html`, `favorites.html`, `contact.html` içindeki `<header>` / `<nav>` (ör. `index.html` 38–52. satırlar)
- Anlamsal etiketler: `header`, `nav`, `main`, `section`, `article`, `footer` (ör. `detail.html` 68. satır `article.film-detail`)
- `meta viewport`: her HTML dosyasının 4. satırı
- Doğrulama nitelikli form: `contact.html` 75–87. satırlar (`required`, `type="email"`, `minlength`)
- Ana sayfa arama formu: `index.html` 58–61. satırlar (`#home-search-form`)
- Görsellerde `alt`: `js/script.js` `createFilmCard` 62–63. satırlar; sahneler 410–412. satırlar

### CSS
- Tek harici stil dosyası: `css/styles.css` (HTML’de `link rel="stylesheet"`)
- CSS değişkenleri: `css/styles.css` `:root` 11–41. satırlar; karanlık tema 45–52. satırlar
- Flexbox: `header nav` 145–152. satırlar; `.film-score` ve `#rose-container` 640–648. satırlar
- CSS Grid: `#film-list` ve diğer listeler 252–259. satırlar; `footer` 211–218. satırlar
- İki kırılma noktası: `@media (max-width: 992px)` 511. satır; `@media (max-width: 600px)` 522. satır
- Mobil menü: `.menu-toggle` ve `#main-menu.is-open` 536–552. satırlar; JS 1–7. satırlar
- Geçiş: `button` `transition` 129. satır; `.film-card` 268. satır
- `:hover` ve `:focus`: `button:hover` 133. satır; `:focus-visible` 104–107. satırlar; menü linki 179–182. satırlar
- Kart kalbi: `.film-card_favorite` 319–332. satırlar

### JavaScript: DOM ve olaylar
- Harici dosya: tüm sayfalarda `<script src="js/script.js">`. Satır içi `onclick` yok.
- `addEventListener`: `click` (menü 4. satır, tema 16. satır, kart kalbi 94. satır), `input` (arama 170. satır), `change` (tür/sıralama 173–176. satırlar), `submit` (ana sayfa araması 310. satır, iletişim 815. satır)
- `createElement` ile kart: `createFilmCard` 50–116. satırlar
- `createElement` ile güller: `renderRoses` 354–377. satırlar
- Arama / filtre / sıralama: `applyFilters` 231. satır; ana sayfa araması `films.html?q=` 307–315. satırlar
- `classList`: mobil menü `is-open` 5. satır; karanlık tema `dark-theme` 12. ve 17. satırlar; dolu gül `is-filled` 365–366. satırlar

### JavaScript: veri
- `fetch` + `async/await`: `getFilms` 24–34. satırlar
- Yükleniyor / hata: `films.html` ve `detail.html` içindeki `#loading` ve `#error-message`; ana sayfa `startHomePage` 277–300. satırlar; favoriler `startFavoritesPage` 697–723. satırlar
- `localStorage`: tema 11–18. satırlar; kullanıcı listesi `getUsers` / `saveUsers` 637–649. satırlar; oturum `sinemaskop_user` 905. satır; kişiye özel favoriler / izleme listesi `userStorageKey` 655–657. satırlar ve `getSavedIds`–`toggleSavedId` 600–629. satırlar

### JavaScript: form
- `preventDefault` ve alan doğrulama: `contact.html` formu, `js/script.js` 746–831. satırlar; giriş / kayıt formu 857–908. satırlar; ana sayfa araması 309–314. satırlar
- Hata mesajı alanın yanında: `showError` 754–758. satırlar
- Başarı geri bildirimi: `#success-message` 829. satır

### Güvenli kodlama
- Kart, detay ve form metinleri `textContent` ile yazılır; `innerHTML` kullanılmaz.
- Güller ve kart kalpleri de `createElement` ve `textContent` ile eklenir.
- API anahtarı yoktur.

## Ek özellikler

- Açık / koyu tema
- Favoriler ve izleme listesi
- Film kartında kalp düğmesi: giriş yoksa giriş penceresi açılır; girişliyken favoriye ekler veya çıkarır (`createFilmCard`, 80–113. satırlar)
- Film detayında YouTube fragmanı
- Arkadaşa öner penceresi (`mailto:`)
- Kayıt, giriş ve çıkış (gerçek sunucu yok; kullanıcılar `localStorage` içindeki `sinemaskop_users` listesinde tutulur)
- Beğen, izleme listesi, arkadaşa öner ve kart kalbi için giriş zorunluluğu (`requireLogin`, 664–670. satırlar)
- Her kullanıcının kendi favori ve izleme listesi (`sinemaskop_favorites_<e-posta>` ve `sinemaskop_watchlist_<e-posta>`)
- Film detayında gülle puanlama: 100 puan 5 güle bölünür, `Math.round(puan / 20)` kadar gül dolu gösterilir (`renderRoses`, `detail.html` içindeki `#rose-container`)
- Ana sayfa türlerinden `films.html?tur=...` ile filtre
- Ana sayfa arama kutusundan `films.html?q=...` ile arama

Footer’daki Hakkımızda / Kariyer / Basın / Blog bağlantıları geçici olarak `#` duruyor.

## Yerelde çalıştırma

`fetch` yüzünden `index.html` dosyasını doğrudan açmak veri yüklemeyebilir. VS Code / Cursor içinde Live Server ile `index.html` açılmalıdır.

## Ekran görüntüleri

### Masaüstü

![Ana sayfa, masaüstü](<img/ekran/Screenshot 2026-12-21 234846.png>)

![Filmler sayfası, masaüstü](<img/ekran/Screenshot 2026-12-21 234854.png>)

![Filmler sayfası alt kısım ve footer](<img/ekran/Screenshot 2026-12-21 234901.png>)

![Film detayı, Soul](<img/ekran/Screenshot 2026-12-21 234959.png>)

![Film detayı, sahneler ve oyuncular](<img/ekran/Screenshot 2026-12-21 235008.png>)

![Film detayı, fragman](<img/ekran/Screenshot 2026-12-21 235017.png>)

![Film detayı, benzer filmler ve footer](<img/ekran/Screenshot 2026-12-21 235025.png>)

![Favoriler sayfası](<img/ekran/Screenshot 2026-12-21 235041.png>)

![İletişim formu](<img/ekran/Screenshot 2026-12-21 235104.png>)

### Telefon

![Ana sayfa, telefon, menü açık](<img/ekran/Screenshot 2026-12-21 235139.png>)

![Ana sayfa, telefon](<img/ekran/Screenshot 2026-12-21 235149.png>)

![Filmler sayfası, telefon](<img/ekran/Screenshot 2026-12-21 235213.png>)

## Yapay zekâ ve araç kullanımı

Bu projede Cursor içindeki yapay zekâ asistanından yararlanıldı. Asistan; yol haritası, hata ayıklama, gereksinim kontrolü ve açıklama için kullanıldı. Site kodu öğrenci tarafından yazıldı. README metni, öğrencinin isteğiyle asistan tarafından yazıldı ve güncellendi. Hazır site şablonu kullanılmadı.
