const text = "Hello, World!";
const typingElement = document.getElementById("typing");

let index = 0;

function typeEffect() {
    if (index < text.length) {
        typingElement.textContent += text.charAt(index);
        index++;
        setTimeout(typeEffect, 25); // speed (lower = faster)
    }
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Keep static fallback text for accessibility
    typingElement.textContent = text;
} else {
    // Clear server-rendered fallback, then type
    typingElement.textContent = "";
    typeEffect();
}

// Keep footer year current
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

// Mobile nav toggle (Esc to close, focus managed)
const navToggle = document.querySelector(".nav-toggle");
const primaryLinks = document.getElementById("primary-links");
function setNav(open) {
    if (!primaryLinks || !navToggle) return;
    primaryLinks.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    if (open) {
        const first = primaryLinks.querySelector("a");
        if (first) first.focus();
    }
}
if (navToggle && primaryLinks) {
    navToggle.addEventListener("click", () => {
        setNav(!primaryLinks.classList.contains("open"));
    });
    primaryLinks.addEventListener("click", (e) => {
        if (e.target === primaryLinks) {
            setNav(false);
            navToggle.focus();
            return;
        }
        if (e.target.closest("a") && primaryLinks.classList.contains("open")) {
            setNav(false);
            navToggle.focus();
        }
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && primaryLinks.classList.contains("open")) {
            setNav(false);
            navToggle.focus();
        }
    });
    document.addEventListener("click", (e) => {
        if (
            primaryLinks.classList.contains("open") &&
            !e.target.closest("nav")
        ) {
            setNav(false);
        }
    });
}

// Scroll reveals (staggered for grid children)
const revealEls = document.querySelectorAll(".reveal");
const staggerGroups = document.querySelectorAll(
    ".about-grid, .projects-grid, .services-grid, .skills-list"
);
staggerGroups.forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
        child.classList.add("reveal");
        child.style.setProperty("--d", Math.min(i * 90, 450) + "ms");
    });
});
const allRevealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("visible");
                    revealObs.unobserve(e.target);
                }
            });
        },
        { threshold: 0.12 }
    );
    allRevealEls.forEach((el) => revealObs.observe(el));
    // Hero children reveal on load
    document.querySelectorAll(".hero > .reveal").forEach((el) => el.classList.add("visible"));
} else {
    allRevealEls.forEach((el) => el.classList.add("visible"));
}

// Hero parallax (skipped for reduced motion)
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const hero = document.querySelector(".hero");
    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 1));
            if (hero && y < window.innerHeight * 1.2) {
                hero.style.transform = "translateY(" + y * 0.12 + "px)";
                hero.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.9)));
            }
            ticking = false;
        });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
}

// Card spotlight tracking
document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
});

// Copy email button
const copyBtn = document.getElementById("copy-email");
if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("eleawap@gmail.com");
            const orig = copyBtn.textContent;
            copyBtn.textContent = "Copied ✓";
            setTimeout(() => (copyBtn.textContent = orig), 1600);
        } catch {
            copyBtn.textContent = "eleawap@gmail.com";
        }
    });
}
// Background particles (cream / violet / cyan dust, slow upward drift)
(function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.getElementById("particles");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    const COLORS = ["247,244,228", "139,92,246", "34,211,238"];
    let w = 0, h = 0, parts = [];
    function spawn(anywhere) {
        return {
            x: Math.random() * w,
            y: anywhere ? Math.random() * h : h + 12,
            r: 0.6 + Math.random() * 1.8,
            vy: 0.12 + Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.15,
            a: 0.15 + Math.random() * 0.5,
            tw: Math.random() * Math.PI * 2,
            ts: 0.005 + Math.random() * 0.02,
            c: COLORS[(Math.random() * COLORS.length) | 0]
        };
    }
    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(110, Math.floor((w * h) / 16000));
        parts = Array.from({ length: n }, () => spawn(true));
    }
    let running = true;
    document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
        if (running) requestAnimationFrame(tick);
    });
    function tick() {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        for (const p of parts) {
            p.tw += p.ts;
            p.x += p.vx + Math.sin(p.tw * 0.7) * 0.08;
            p.y -= p.vy;
            if (p.y < -12 || p.x < -12 || p.x > w + 12) Object.assign(p, spawn(false));
            const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 6.2832);
            ctx.fillStyle = "rgba(" + p.c + "," + alpha.toFixed(3) + ")";
            ctx.fill();
        }
        requestAnimationFrame(tick);
    }
    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(tick);
})();

// Active section highlighting
const navAnchors = document.querySelectorAll(".nav-link");
const sectionMap = new Map();
navAnchors.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const section = document.getElementById(id);
    if (section) sectionMap.set(section, a);
});
if ("IntersectionObserver" in window && sectionMap.size > 0) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    navAnchors.forEach((a) => {
                        a.classList.remove("active");
                        a.removeAttribute("aria-current");
                    });
                    const link = sectionMap.get(entry.target);
                    if (link) {
                        link.classList.add("active");
                        link.setAttribute("aria-current", "true");
                    }
                }
            });
        },
        { rootMargin: "-40% 0px -55% 0px" }
    );
    sectionMap.forEach((_, section) => observer.observe(section));
}

// Reduced-motion flag for ghost parallax
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Ghost typography parallax (skipped for reduced motion)
(function ghostParallax() {
    const ghosts = Array.from(document.querySelectorAll(".ghost"));
    if (ghosts.length === 0) return;
    function update() {
        if (prefersReducedMotion.matches) return;
        const vh = window.innerHeight || 800;
        for (const g of ghosts) {
            const host = g.parentElement || g;
            const rect = host.getBoundingClientRect();
            const speed = parseFloat(g.dataset.speed || "0.12");
            if (!Number.isFinite(speed)) continue;
            // Offset relative to viewport center; clamp to avoid runaway text
            const raw = (rect.top + rect.height / 2 - vh / 2) * speed;
            const offset = Math.max(-140, Math.min(140, raw));
            g.style.transform = "translateX(-50%) translateY(" + offset.toFixed(1) + "px)";
        }
    }
    if (prefersReducedMotion.matches) return;
    let ticking = false;
    function schedule() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            update();
            ticking = false;
        });
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
})();

// Hero terminal boot sequence: type a command, reveal its output, repeat
(function heroBoot() {
    const term = document.querySelector(".hero-term");
    if (!term || prefersReducedMotion.matches) return;
    const prompt1 = document.getElementById("boot-prompt-1");
    const prompt2 = document.getElementById("boot-prompt-2");
    const cmd1 = document.getElementById("boot-cmd-1");
    const cmd2 = document.getElementById("boot-cmd-2");
    const outName = document.getElementById("home-heading");
    const outFocus = term.querySelector(".subtitle");
    const outCta = term.querySelector(".hero-cta");
    if (!prompt1 || !prompt2 || !cmd1 || !cmd2 || !outName || !outFocus || !outCta) return;

    term.classList.add("booting");

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    function typeInto(el, textContent, speed) {
        return new Promise((resolve) => {
            let i = 0;
            (function tick() {
                if (i < textContent.length) {
                    el.textContent += textContent.charAt(i++);
                    setTimeout(tick, speed);
                } else resolve();
            })();
        });
    }

    (async function run() {
        // Let the "Hello, World!" typing (13 chars @ 25ms) finish first
        await wait(13 * 25 + 200);
        prompt1.classList.add("live");
        await typeInto(cmd1, "whoami", 25);
        await wait(120);
        outName.classList.add("boot-in");
        prompt1.classList.remove("live");
        prompt1.classList.add("done");
        await wait(150);
        prompt2.classList.add("live");
        await typeInto(cmd2, "cat focus.txt", 18);
        await wait(120);
        outFocus.classList.add("boot-in");
        prompt2.classList.remove("live");
        prompt2.classList.add("done");
        await wait(150);
        outCta.classList.add("boot-in");
        await wait(200);
        term.classList.remove("booting");
        term.classList.add("booted");
    })();
})();

// Command palette (Ctrl/⌘+K) + scroll progress
(function commandPalette() {
    const backdrop = document.getElementById("palette");
    const input = document.getElementById("palette-input");
    const list = document.getElementById("palette-list");
    const trigger = document.getElementById("cmdk-btn");
    if (!backdrop || !input || !list) return;

    const actions = [
        { key: "go", label: "Home", run: () => location.hash = "#home" },
        { key: "go", label: "About", run: () => location.hash = "#about" },
        { key: "go", label: "Skills", run: () => location.hash = "#skills" },
        { key: "go", label: "Projects", run: () => location.hash = "#projects" },
        { key: "go", label: "Volunteering", run: () => location.hash = "#volunteering" },
        { key: "go", label: "Services", run: () => location.hash = "#services" },
        { key: "go", label: "Contact", run: () => location.hash = "#contact" },
        { key: "open", label: "GitHub profile", run: () => window.open("https://github.com/Eleawa/", "_blank", "noopener") },
        { key: "open", label: "LinkedIn profile", run: () => window.open("https://www.linkedin.com/in/ahmed-eleawa/", "_blank", "noopener") },
        { key: "copy", label: "Copy email", run: () => navigator.clipboard && navigator.clipboard.writeText("eleawap@gmail.com") },
        { key: "go", label: "Back to top", run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    ];
    let filtered = actions.slice();
    let selected = 0;

    function render() {
        list.innerHTML = "";
        filtered.forEach((a, i) => {
            const li = document.createElement("li");
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", String(i === selected));
            const k = document.createElement("span");
            k.className = "p-key";
            k.textContent = a.key;
            li.append(k, document.createTextNode(a.label));
            li.addEventListener("click", () => { run(i); });
            li.addEventListener("mousemove", () => { selected = i; render(); });
            list.append(li);
        });
    }
    function open() {
        backdrop.hidden = false;
        input.value = "";
        filtered = actions.slice();
        selected = 0;
        render();
        input.focus();
    }
    function close() {
        backdrop.hidden = true;
        if (trigger) trigger.focus();
    }
    function run(i) {
        const a = filtered[i];
        close();
        if (a) a.run();
    }
    input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        filtered = actions.filter((a) => (a.key + " " + a.label).toLowerCase().includes(q));
        selected = 0;
        render();
    });
    input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); selected = Math.min(selected + 1, filtered.length - 1); render(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); selected = Math.max(selected - 1, 0); render(); }
        else if (e.key === "Enter") { e.preventDefault(); run(selected); }
        else if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    if (trigger) trigger.addEventListener("click", open);
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); backdrop.hidden ? open() : close(); }
    });

    const fill = document.getElementById("scroll-progress-fill");
    if (fill) {
        const onScroll = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            fill.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0).toFixed(2) + "%";
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
    }
})();
(function composer() {
    const form = document.getElementById("compose-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const subject = document.getElementById("compose-subject").value.trim();
        const body = document.getElementById("compose-body").value.trim();
        const params = new URLSearchParams();
        if (subject) params.set("subject", subject);
        if (body) params.set("body", body);
        const query = params.toString();
        window.location.href = "mailto:eleawap@gmail.com" + (query ? "?" + query : "");
    });
})();
