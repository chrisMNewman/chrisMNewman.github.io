(function () {
  var STORAGE_KEY = "theme";
  var root = document.documentElement;
  var toggleBtn = document.getElementById("theme-toggle");

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function updateButton(theme) {
    if (!toggleBtn) return;
    var isLight = theme === "light";
    toggleBtn.setAttribute("aria-pressed", String(isLight));
    toggleBtn.setAttribute(
      "aria-label",
      isLight ? "Switch to dark mode" : "Switch to light mode"
    );
    toggleBtn.innerHTML = isLight
      ? '<span class="theme-toggle-icon" aria-hidden="true">&#9790;</span><span>Dark</span>'
      : '<span class="theme-toggle-icon" aria-hidden="true">&#9728;</span><span>Light</span>';
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }
    updateButton(theme);
  }

  updateButton(currentTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }
})();
