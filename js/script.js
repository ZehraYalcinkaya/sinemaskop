const menutoggle = document.getElementById("menu-toggle");
const mainMenu = document.getElementById("main-menu");

menutoggle.addEventListener("click", function(){
    const isOpen = mainMenu.classList.toggle("is-open");
    menutoggle.setAttribute("aria-expanded", isOpen);
});


