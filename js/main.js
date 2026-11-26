const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- hero intro (GSAP) ---------- */
if (window.gsap && !reduceMotion) {
  gsap.from(".hero-copy > *", {
    y: 40,
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: "power3.out",
  });

  gsap.from(".code-wrap", {
    x: 60,
    opacity: 0,
    duration: 1.2,
    delay: 0.4,
    ease: "power3.out",
  });
}

/* ---------- typing role line ---------- */
(function () {
  const roles = [
    "MERN Stack Developer",
    "React Frontend Engineer",
    "Node.js API Builder",
    "Problem Solver",
  ];
  const typed = document.getElementById("typed");
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function step() {
    const word = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      typed.textContent = word.slice(0, charIndex);

      // pause on the full word, then start deleting
      if (charIndex === word.length) {
        deleting = true;
        return setTimeout(step, 1600);
      }
      return setTimeout(step, 90);
    }

    charIndex--;
    typed.textContent = word.slice(0, charIndex);

    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      return setTimeout(step, 400);
    }
    setTimeout(step, 45);
  }

  step();
})();

/* ---------- code window typing ---------- */
(function () {
  const codeEl = document.getElementById("code");
  const snippet = `// server.js - where the frontend meets the database
const express = require('express');
const Project = require('./models/Project');

const router = express.Router();

// Newest projects first. Simple, but it's what people actually need.
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ year: -1 }).limit(20);
    res.json(projects);
  } catch (err) {
    console.error('Could not load projects:', err.message);
    res.status(500).json({ message: 'Something went wrong, try again.' });
  }
});

module.exports = router;`;

  if (reduceMotion) {
    codeEl.textContent = snippet;
    codeEl.classList.remove("typing");
    return;
  }

  let pos = 0;
  function typeCode() {
    pos += 2;
    codeEl.textContent = snippet.slice(0, pos);

    if (pos < snippet.length) {
      setTimeout(typeCode, 18);
    } else {
      codeEl.classList.remove("typing");
    }
  }

  setTimeout(typeCode, 600);
})();

/* ---------- scroll reveals, skill bars, counters ---------- */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (isNaN(target)) {
    el.textContent = el.dataset.count;
    return;
  }
  const start = performance.now();
  const duration = 1400;

  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased);
    if (p < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

const observer = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;

      const box = entry.target;
      box.classList.add("in");

      box.querySelectorAll("[data-bar]").forEach(function (bar) {
        bar.style.width = bar.dataset.bar + "%";
      });

      box.querySelectorAll("[data-count]").forEach(countUp);
      observer.unobserve(box);
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll(".reveal").forEach(function (el) {
  observer.observe(el);
});

/* ---------- tilt effect on project cards ---------- */
document.querySelectorAll(".tilt").forEach(function (card) {
  card.addEventListener("pointermove", function (e) {
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;

    card.style.transform =
      "perspective(900px) rotateX(" + -y * 8 + "deg) rotateY(" + x * 8 + "deg) translateY(-6px)";
  });

  card.addEventListener("pointerleave", function () {
    card.style.transform = "";
  });
});

/* ---------- cursor glow follows the pointer ---------- */
(function () {
  const glow = document.querySelector(".cursor-glow");
  window.addEventListener("pointermove", function (e) {
    glow.style.transform = "translate(" + e.clientX + "px, " + e.clientY + "px)";
  });
})();

/* ---------- mobile menu ---------- */
(function () {
  const menuBtn = document.querySelector(".menu-btn");
  const links = document.querySelector(".links");

  menuBtn.addEventListener("click", function () {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // close the menu after tapping a link
  links.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      links.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
})();

/* ---------- contact form (front-end only for now) ----------
   Hook this up to a backend, Formspree, or EmailJS when you're ready. */
document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();
  document.getElementById("note").textContent =
    "Thanks, message received! I'll reply within a day or two.";
  e.target.reset();
});