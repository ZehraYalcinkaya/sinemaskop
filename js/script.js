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


/* Çağırıp test ediyorum. */

async function testFetch(){
    try{
        const films =await getFilms();
        console.log("Film sayısı:", films.length);
        console.log("İlk film:", films[0]);
    }catch(error){
        console.error("Hata:", error);
    }
}

testFetch();