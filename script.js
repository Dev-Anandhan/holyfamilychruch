function navigate(viewId) {
    document.querySelectorAll(".spa-view").forEach((view) => view.classList.remove("active-view"));
    const target = document.getElementById("view-" + viewId);
    if (target) target.classList.add("active-view");

    document.querySelectorAll(".nav-link").forEach((link) => {
        link.classList.remove("active");
        if (link.dataset.view === viewId) link.classList.add("active");
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => {
        target.querySelectorAll(".reveal").forEach((el, i) => {
            el.style.transitionDelay = `${i * 80}ms`;
            el.classList.remove("active");
            revealObserver.observe(el);
        });
    }, 120);
}

const bilingualTextNodes = [];
const originalTitle = document.title;

function collectBilingualNodes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
        const value = node.nodeValue;
        if (value && value.includes("|")) {
            const parts = value.split("|");
            if (parts.length >= 2) {
                bilingualTextNodes.push({
                    node,
                    en: parts[0].trim(),
                    ta: parts.slice(1).join("|").trim()
                });
            }
        }
        node = walker.nextNode();
    }
}

function applyLanguage(lang) {
    bilingualTextNodes.forEach((item) => {
        item.node.nodeValue = lang === "ta" ? item.ta : item.en;
    });

    const titleParts = originalTitle.split("|");
    if (titleParts.length >= 2) {
        document.title = lang === "ta" ? titleParts[1].trim() : titleParts[0].trim();
    }

    document.documentElement.lang = lang === "ta" ? "ta" : "en";
    document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === lang);
    });
}

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12, rootMargin: "0px 0px -90px 0px" });

document.querySelectorAll("#view-home .reveal").forEach((el, i) => {
    el.style.transitionDelay = `${i * 80}ms`;
    revealObserver.observe(el);
});

collectBilingualNodes();
applyLanguage("en");

document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        applyLanguage(btn.dataset.lang || "en");
    });
});

const dirOverlay = document.getElementById("directory-overlay");
const openDirectory = document.getElementById("open-directory");
const closeDirectory = document.getElementById("close-directory");

if (openDirectory && closeDirectory && dirOverlay) {
    openDirectory.addEventListener("click", () => {
        dirOverlay.classList.add("open");
        dirOverlay.setAttribute("aria-hidden", "false");
    });
    closeDirectory.addEventListener("click", () => {
        dirOverlay.classList.remove("open");
        dirOverlay.setAttribute("aria-hidden", "true");
    });
    dirOverlay.addEventListener("click", (e) => {
        if (e.target === dirOverlay) {
            dirOverlay.classList.remove("open");
            dirOverlay.setAttribute("aria-hidden", "true");
        }
    });
}

document.querySelectorAll(".amount-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        document.querySelectorAll(".amount-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
    });
});

const canvas = document.getElementById("dust-canvas");
if (canvas) {
    const ctx = canvas.getContext("2d");
    const particles = [];
    const particleCount = window.innerWidth < 768 ? 45 : 120;
    let scrollY = 0;

    function sizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    sizeCanvas();

    class Dust {
        constructor() {
            this.reset();
            this.y = Math.random() * canvas.height;
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 80;
            this.r = Math.random() * 1.8 + 0.2;
            this.vx = (Math.random() - 0.5) * 0.15;
            this.vy = Math.random() * -0.3 - 0.08;
            this.opacity = Math.random() * 0.35 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy - scrollY * 0.002;
            if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20) this.reset();
        }
        draw() {
            ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < particleCount; i += 1) particles.push(new Dust());

    function animate() {
        const homeActive = document.getElementById("view-home").classList.contains("active-view");
        if (homeActive) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p) => {
                p.update();
                p.draw();
            });
        }
        requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener("resize", sizeCanvas);
    window.addEventListener("scroll", () => { scrollY = window.scrollY; });
}
