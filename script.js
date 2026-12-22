// Footer year
const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

// Project filters
const filters = document.querySelectorAll(".filter");
const cards = document.querySelectorAll(".card[data-tags]");

filters.forEach((btn) => {
  btn.setAttribute(
    "aria-pressed",
    btn.classList.contains("active")
  );

  btn.addEventListener("click", () => {
    filters.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });

    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");

    const filter = btn.dataset.filter;

    cards.forEach((card) => {
      const tags = (card.dataset.tags || "").split(" ");

      card.classList.toggle(
        "hidden",
        filter !== "all" && !tags.includes(filter)
      );
    });
  });
});

// Reduced motion preference
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// Fade sections in on scroll
if ("IntersectionObserver" in window && !reduceMotion) {

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".section, .card").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// Click-through Polaroid galleries. Edit photos and titles in about.html.
document.querySelectorAll('.hobby-gallery').forEach(gallery => {
  const frame = gallery.querySelector('.hobby-frame');
  const source = gallery.querySelector('.hobby-photos');
  if (!frame || !source) return;
  const photos = [...source.querySelectorAll('img')];
  if (!photos.length) return;
  const title = gallery.querySelector('h3')?.textContent || 'hobby';
  const stack = document.createElement('button');
  stack.type = 'button';
  stack.className = 'hobby-stack';
  stack.setAttribute('aria-label', `Next photo in ${title}`);
  let prints = photos.map(img => {
    const print = document.createElement('span');
    print.className = 'hobby-print';
    img.loading = 'eager';
    print.append(img);
    stack.append(print);
    return print;
  });
  frame.replaceChildren(stack);
  const counter = document.createElement('div');
  counter.className = 'hobby-counter';
  counter.innerHTML = '<span aria-live="polite"></span><span aria-hidden="true">↻</span>';
  gallery.querySelector('h3')?.after(counter);
  const poses = ['rotate(-1deg)', 'translate(3%,1%) rotate(6deg)', 'translate(-3%,2%) rotate(-7deg)'];
  let index = 0, busy = false;
  function layout() {
    prints.forEach((print, depth) => {
      print.style.zIndex = prints.length - depth;
      print.style.transform = poses[Math.min(depth, 2)];
      print.style.visibility = depth < 3 ? 'visible' : 'hidden';
      print.setAttribute('aria-hidden', String(depth !== 0));
    });
    counter.firstElementChild.textContent = `${index + 1} / ${prints.length} memories`;
  }
  layout();
  stack.addEventListener('click', async () => {
    if (busy || prints.length < 2) return;
    busy = true;
    gallery.classList.add('shuffling');
    const [top, next, third, fourth] = prints;
    const flick = 'translate(75%,-55%) rotate(38deg)';
    const animations = [];
    function animate(print, from, to, duration) {
      const animation = print.animate([{transform: from}, {transform: to}], {
        duration, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'forwards'
      });
      animations.push(animation);
      return animation.finished;
    }
    try {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && top.animate) {
        await animate(top, poses[0], flick, 190);
        top.style.zIndex = '0';
        if (fourth) fourth.style.visibility = 'visible';
        const moves = [animate(top, flick, poses[Math.min(prints.length - 1, 2)], 230), animate(next, poses[1], poses[0], 230)];
        if (third) moves.push(animate(third, poses[2], poses[1], 230));
        await Promise.all(moves);
      }
    } finally {
      prints.push(prints.shift());
      index = (index + 1) % prints.length;
      animations.forEach(animation => animation.cancel());
      layout();
      busy = false;
      gallery.classList.remove('shuffling');
    }
  });
});
const hobbyHint = document.querySelector('.hobby-hint');
if (hobbyHint) hobbyHint.textContent = 'Click a photo to shuffle through my memories.';

/* ========================================
   IMAGE LIGHTBOX
======================================== */

function initImageLightbox() {
  const images = document.querySelectorAll(
    ".case-study figure img"
  );

  if (!images.length) return;

  const lightbox = document.createElement("dialog");

  lightbox.className = "image-lightbox";
  lightbox.setAttribute("aria-label", "Enlarged image");

  lightbox.innerHTML = `
    <button class="lightbox-close"
      aria-label="Close image">
      &times;
    </button>

    <img src="" alt="">

    <p class="lightbox-caption"></p>
  `;

  document.body.appendChild(lightbox);

  const lightboxImage = lightbox.querySelector("img");
  const caption = lightbox.querySelector(".lightbox-caption");
  const closeButton = lightbox.querySelector(".lightbox-close");

  let activeImage = null;

  function openLightbox(image) {
    activeImage = image;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;

    const figure = image.closest("figure");
    const figcaption = figure?.querySelector("figcaption");

    caption.textContent = figcaption
      ? figcaption.textContent.trim()
      : image.alt;

    lightbox.showModal();
    document.body.classList.add("lightbox-open");

    closeButton.focus();
  }

  images.forEach(image => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute(
      "aria-label",
      `Enlarge image: ${image.alt}`
    );

    image.addEventListener("click", () => {
      openLightbox(image);
    });

    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });

  closeButton.addEventListener("click", () => {
    lightbox.close();
  });

  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    activeImage?.focus();
  });
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initImageLightbox
  );
} else {
  initImageLightbox();
}

// Hero name wave: wrap each letter so it can bounce on hover
const heroName = document.querySelector(".hero h1 .nowrap");

if (heroName) {
  const text = heroName.textContent;
  heroName.setAttribute("aria-label", text);
  heroName.textContent = "";

  [...text].forEach((char, i) => {
    const letter = document.createElement("span");
    letter.className = "wave-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.style.setProperty("--i", i);
    letter.textContent = char === " " ? "\u00A0" : char;
    heroName.appendChild(letter);
  });
}