
// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const icon = themeToggle.querySelector('i');

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    body.classList.add('light-mode');
    icon.classList.remove('fa-moon');
    icon.classList.add('fa-sun');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    if (body.classList.contains('light-mode')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        localStorage.setItem('theme', 'light');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        localStorage.setItem('theme', 'dark');
    }
});

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navLinks = document.getElementById('navLinks');

mobileMenuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = mobileMenuToggle.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-times');
});

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = mobileMenuToggle.querySelector('i');
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
    });
});

// Typing Effect
const typingTexts = [
    "Building scalable solutions at Morgan Stanley",
    "Creating AI-powered applications",
    "Turning coffee into code since 2019",
    "Passionate about full-stack development",
    "Always learning, always growing"
];

let textIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingSpeed = 100;
const deletingSpeed = 50;
const pauseTime = 2000;

function typeText() {
    const currentText = typingTexts[textIndex];
    const typingElement = document.getElementById('typingText');

    if (!isDeleting) {
        typingElement.textContent = currentText.substring(0, charIndex + 1);
        charIndex++;

        if (charIndex === currentText.length) {
            isDeleting = true;
            setTimeout(typeText, pauseTime);
            return;
        }
    } else {
        typingElement.textContent = currentText.substring(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % typingTexts.length;
        }
    }

    setTimeout(typeText, isDeleting ? deletingSpeed : typingSpeed);
}

// Start typing effect
typeText();

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll Animation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

document.querySelectorAll('.scroll-animate').forEach(el => {
    observer.observe(el);
});

// Navbar Background on Scroll
window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    if (window.scrollY > 100) {
        nav.style.background = body.classList.contains('light-mode')
            ? 'rgba(248, 249, 250, 0.95)'
            : 'rgba(15, 15, 30, 0.95)';
    } else {
        nav.style.background = body.classList.contains('light-mode')
            ? 'rgba(248, 249, 250, 0.9)'
            : 'rgba(15, 15, 30, 0.8)';
    }
});

// Interactive Particle-Mesh / Constellation Canvas Background
(function initInteractiveBackground() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let ripples = [];
    const mouse = { x: -9999, y: -9999, active: false };
    const LINK_DIST = 165;
    const MOUSE_DIST = 220;
    const MAX_ATTRACT_OFFSET = 34;
    const MAX_ATTRACTED_NODES = 8;

    function buildNodes() {
        const count = Math.min(115, Math.max(48, Math.floor((width * height) / 13000)));
        nodes = Array.from({ length: count }, () => {
            const x = Math.random() * width;
            const y = Math.random() * height;
            return {
                x,
                y,
                bx: x,
                by: y,
                ox: 0,
                oy: 0,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                r: 1.8 + Math.random() * 1.8,
            };
        });
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildNodes();
    }

    function palette() {
        const isLight = body.classList.contains('light-mode');
        return isLight
            ? { dot: '79, 70, 229', line: '99, 102, 241', active: '236, 72, 153', nodeAlpha: 0.55, lineAlpha: 0.38 }
            : { dot: '165, 180, 252', line: '129, 140, 248', active: '56, 189, 248', nodeAlpha: 0.72, lineAlpha: 0.42 };
    }

    function step() {
        ctx.clearRect(0, 0, width, height);
        const pal = palette();

        // Update & draw subtle click ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.r += 6;
            rp.alpha -= 0.016;
            if (rp.alpha <= 0) {
                ripples.splice(i, 1);
                continue;
            }
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${pal.active}, ${rp.alpha * 0.85})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
        }

        // Move nodes gently with capped, elastic cursor attraction (never clumps)
        if (!prefersReducedMotion) {
            const attracted = new Set();
            if (mouse.active) {
                const nearby = [];
                for (let i = 0; i < nodes.length; i++) {
                    const d = Math.hypot(mouse.x - nodes[i].bx, mouse.y - nodes[i].by);
                    if (d < MOUSE_DIST) nearby.push([d, i]);
                }
                nearby.sort((a, b) => a[0] - b[0]);
                for (let k = 0; k < Math.min(MAX_ATTRACTED_NODES, nearby.length); k++) {
                    attracted.add(nearby[k][1]);
                }
            }

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.bx += n.vx;
                n.by += n.vy;
                if (n.bx < 0 || n.bx > width) n.vx *= -1;
                if (n.by < 0 || n.by > height) n.vy *= -1;

                let targetOx = 0;
                let targetOy = 0;
                if (attracted.has(i)) {
                    const dx = mouse.x - n.bx;
                    const dy = mouse.y - n.by;
                    const d = Math.hypot(dx, dy);
                    if (d > 28) {
                        const pullDist = Math.min(MAX_ATTRACT_OFFSET, (1 - d / MOUSE_DIST) * MAX_ATTRACT_OFFSET);
                        targetOx = (dx / d) * pullDist;
                        targetOy = (dy / d) * pullDist;
                    }
                }
                // Ease smoothly toward clamped offset (or spring back to 0)
                n.ox += (targetOx - n.ox) * 0.08;
                n.oy += (targetOy - n.oy) * 0.08;
                n.x = n.bx + n.ox;
                n.y = n.by + n.oy;
            }
        }

        // Draw node-to-node hairline connections
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < LINK_DIST) {
                    const alpha = (1 - d / LINK_DIST) * pal.lineAlpha;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(${pal.line}, ${alpha})`;
                    ctx.lineWidth = 1.0;
                    ctx.stroke();
                }
            }

            // Highlight connection to cursor
            let boost = 0;
            if (mouse.active) {
                const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
                if (dm < MOUSE_DIST) {
                    boost = 1 - dm / MOUSE_DIST;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(${pal.active}, ${boost * 0.85})`;
                    ctx.lineWidth = 1.3;
                    ctx.stroke();
                }
            }

            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r + boost * 1.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${boost > 0.15 ? pal.active : pal.dot}, ${Math.min(1, pal.nodeAlpha + boost * 0.35)})`;
            ctx.fill();
        }

        if (!prefersReducedMotion) {
            requestAnimationFrame(step);
        }
    }

    window.addEventListener('resize', () => {
        resize();
        if (prefersReducedMotion) step();
    });
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
        mouse.active = false;
    });
    window.addEventListener('click', (e) => {
        if (prefersReducedMotion) return;
        ripples.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.7 });
        for (const n of nodes) {
            const dx = n.x - e.clientX;
            const dy = n.y - e.clientY;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < 170) {
                const push = ((170 - d) / 170) * 18;
                n.ox += (dx / d) * push;
                n.oy += (dy / d) * push;
            }
        }
    });

    resize();
    step();
})();