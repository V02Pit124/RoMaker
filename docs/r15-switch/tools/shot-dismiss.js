// For `electron . --shot=... --exec=docs/r15-switch/tools/shot-dismiss.js`: hides the "Preparing your library"
// screen so the page itself is in the picture.
(async () => {
  for (let i = 0; i < 40; i++) {
    const b = [...document.querySelectorAll("button")].find((x) => /Continue in background/i.test(x.textContent || ""));
    if (b) {
      b.click();
      return;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
})();
