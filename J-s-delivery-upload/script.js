const menuLink = document.querySelector("#menu-link");
const menuStatus = document.querySelector("#menu-status");

// Once an href is added, the link follows the browser's normal navigation.
function showMenuStatus() {
  menuStatus.textContent = "The menu is coming soon.";
}

if (!menuLink.hasAttribute("href")) {
  menuLink.addEventListener("click", showMenuStatus);
  menuLink.addEventListener("keydown", (event) => {
    if (event.key === "Enter") showMenuStatus();
  });
}
