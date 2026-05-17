(() => {
  const revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  const counterElements = document.querySelectorAll("[data-counter]");
  if (counterElements.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          const endValue = Number(target.dataset.counter);
          let startValue = 0;
          const step = Math.max(1, Math.floor(endValue / 60));
          const interval = setInterval(() => {
            startValue += step;
            if (startValue >= endValue) {
              target.textContent = endValue;
              clearInterval(interval);
            } else {
              target.textContent = startValue;
            }
          }, 18);
          counterObserver.unobserve(target);
        });
      },
      { threshold: 0.4 }
    );

    counterElements.forEach((element) => counterObserver.observe(element));
  }

  const hero = document.getElementById("hero");
  const heroImage = document.getElementById("heroImage");
  if (hero && heroImage) {
    window.addEventListener("scroll", () => {
      const offset = window.scrollY * 0.15;
      heroImage.style.transform = `translateY(${offset}px)`;
    });
  }
})();
