const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// ===== Sticky header shadow =====
window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 20));

// ===== Mobile menu =====
$("#burger").addEventListener("click", () => {
  $("#burger").classList.toggle("open");
  $("#links").classList.toggle("open");
});
$("#links").addEventListener("click", e => {
  if (e.target.tagName === "A") { $("#burger").classList.remove("open"); $("#links").classList.remove("open"); }
});

// ===== Reveal on scroll + number counters =====
$$(".service, .plan, .counters > div, details, .section h2").forEach(el => el.classList.add("reveal"));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach(el => observer.observe(el));

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target, target = +el.dataset.to, start = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - start) / 1200);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); // ease-out
      if (p < 1) requestAnimationFrame(tick);
    })(start);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });
$$("[data-to]").forEach(el => counterObserver.observe(el));

// ===== Monthly / yearly pricing =====
$("#billing").addEventListener("click", () => {
  const yearly = $("#billing").getAttribute("aria-checked") !== "true";
  $("#billing").setAttribute("aria-checked", yearly);
  $$("[data-monthly]").forEach(el => {
    const monthly = +el.dataset.monthly;
    el.textContent = (yearly ? Math.round(monthly * 0.8) : monthly).toLocaleString("en-PK");
  });
});

// Choosing a plan pre-selects it in the contact form
$$("[data-plan]").forEach(btn => btn.addEventListener("click", () => { $("#planSelect").value = btn.dataset.plan; }));

// ===== Testimonial slider =====
const slides = $$(".slide");
let current = 0, autoplay;
$("#dots").innerHTML = [...slides].map((_, i) => `<button aria-label="Show testimonial ${i + 1}" data-i="${i}"></button>`).join("");
function goTo(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, n) => s.classList.toggle("active", n === current));
  $$("#dots button").forEach((d, n) => d.classList.toggle("active", n === current));
}
function startAutoplay() { clearInterval(autoplay); autoplay = setInterval(() => goTo(current + 1), 5000); }
$("#dots").addEventListener("click", e => { if (e.target.dataset.i) { goTo(+e.target.dataset.i); startAutoplay(); } });
goTo(0); startAutoplay();

// ===== FAQ: only one open at a time =====
$$("details").forEach(d => d.addEventListener("toggle", () => {
  if (d.open) $$("details").forEach(other => { if (other !== d) other.open = false; });
}));

// ===== Contact form validation =====
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  const nameInput = form.querySelector("[name=name]");
  const emailInput = form.querySelector("[name=email]");
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  nameInput.classList.toggle("invalid", !name);
  emailInput.classList.toggle("invalid", !emailOk);

  const msg = $("#formMsg");
  if (!name || !emailOk) {
    msg.textContent = "Please enter your name and a valid email.";
    msg.classList.add("error");
    return;
  }
  // Connect a real service here (e.g. Formspree, EmailJS) to receive messages.
  msg.classList.remove("error");
  msg.textContent = `Thanks ${name}! We'll email your free audit within 48 hours. ✅`;
  form.reset();
});

$("#year").textContent = new Date().getFullYear();
