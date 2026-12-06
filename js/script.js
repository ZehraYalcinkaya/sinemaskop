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



