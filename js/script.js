const menutoggle = document.getElementById("menu-toggle");
const mainMenu = document.getElementById("main-menu");

menutoggle.addEventListener("click", function(){
    const isOpen = mainMenu.classList.toggle("is-open");
    menutoggle.setAttribute("aria-expanded", isOpen);
});


const themeToggle = document.getElementById("theme-toggle");

if(localStorage.getItem("theme") === "dark"){
    document.body.classList.add("dark-theme");
    themeToggle.setAttribute("aria-pressed", "true");
}

themeToggle.addEventListener("click", function(){
    const isDark= document.body.classList.toggle("dark-theme");
    localStorage.setItem("theme", isDark ? "dark":"light");
    themeToggle.setAttribute("aria-pressed", isDark);
});


/* verileri çekecek olan fonksiyon */

async function getFilms(){
    const response = await fetch("data/films.json");

    if (!response.ok){
        throw new Error("Film verisi alınamadı: " + response.status);
    }

    const films = await response.json();  /* cevap gelene kadar burada bekle demektir. */
    return films;     /* response.json() gelen metni javascript dizisine çevirir.*/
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


function createFilmCard(film){
    const card=document.createElement("article");
    card.className="film-card";

    const link = document.createElement("a");
    link.className = "film-card_link";
    link.href ="detail.html?id="+film.id;


    const poster =document.createElement("div");
    poster.className="film-card_poster";

    const img =document.createElement("img");
    img.src= film.poster;
    img.alt= film.baslik + " filminin afişi";

    const score= document.createElement("span");
    score.className = "film-card_score";
    score.textContent = film.puan;

    const title = document.createElement("h3");
    title.className = "film-card_title";
    title.textContent = film.baslik;

    const meta  = document.createElement("p");
    meta.className = "film-card_meta";
    meta.textContent = film.turler[0] + " . " + film.yil + " . " +film.sure +" dk";

    poster.append(img, score);
    link.append(poster, title, meta);
    card.append(link);
    return card;
}


function renderFilms(films){
    const filmList =document.getElementById("film-list");
    filmList.textContent = "";  /*eski kartları temizzlemek için*/

    films.forEach(function(film){/*diziyi tek tek dolaşıp her film için kart üretir. */
        filmList.append(createFilmCard(film));
    });
}


async function startFilmsPage(){
    const loading = document.getElementById("loading");
    const errorMessage = document.getElementById("error-message");

    try{
        const films =await getFilms();
        renderFilms(films);
        document.getElementById("result-count").textContent = films.length +" film listeleniyor";
    }catch(error){
        errorMessage.hidden = false ;
        console.error(error);
    }finally{
        loading.hidden = true;
    }
}


if(document.getElementById("film-list")){
    startFilmsPage();
}