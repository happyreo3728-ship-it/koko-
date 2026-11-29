"use strict";
const canvas = document.querySelector(".hero-effects");
const hero = document.querySelector(".hero");
if (canvas && hero) {
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("Could not initialize the hero effects canvas.");
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let particles = [];
    const createParticles = () => {
        const count = Math.max(12, Math.min(34, Math.round(width / 18)));
        return Array.from({ length: count }, (_, index) => {
            const kind = index % 3 === 0 ? "sparkle" : "bubble";
            return {
                kind,
                x: Math.random() * width,
                y: Math.random() * height,
                radius: kind === "bubble" ? 3 + Math.random() * 10 : 1 + Math.random() * 2,
                speed: kind === "bubble" ? 0.18 + Math.random() * 0.38 : 0.08 + Math.random() * 0.2,
                drift: Math.random() * 1.2 + 0.3,
                phase: Math.random() * Math.PI * 2,
                alpha: kind === "bubble" ? 0.18 + Math.random() * 0.23 : 0.35 + Math.random() * 0.5,
            };
        });
    };
    const resizeCanvas = () => {
        const bounds = hero.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        particles = createParticles();
        drawParticles(0, false);
    };
    const drawParticles = (time, animate) => {
        context.clearRect(0, 0, width, height);
        for (const particle of particles) {
            if (animate) {
                particle.y -= particle.speed;
                particle.x += Math.sin(time * 0.0007 + particle.phase) * particle.drift * 0.12;
                if (particle.y < -particle.radius * 2) {
                    particle.y = height + particle.radius;
                    particle.x = Math.random() * width;
                }
            }
            const twinkle = particle.kind === "sparkle"
                ? 0.35 + (Math.sin(time * 0.003 + particle.phase) + 1) * 0.325
                : 1;
            context.globalAlpha = particle.alpha * twinkle;
            context.beginPath();
            if (particle.kind === "bubble") {
                const gradient = context.createRadialGradient(particle.x - particle.radius * 0.3, particle.y - particle.radius * 0.35, 0, particle.x, particle.y, particle.radius);
                gradient.addColorStop(0, "rgba(255,255,255,0.22)");
                gradient.addColorStop(0.72, "rgba(255,255,255,0.04)");
                gradient.addColorStop(1, "rgba(255,255,255,0.38)");
                context.fillStyle = gradient;
                context.strokeStyle = "rgba(255,255,255,0.68)";
                context.lineWidth = 0.8;
                context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                context.fill();
                context.stroke();
                context.beginPath();
                context.fillStyle = "rgba(255,255,255,0.8)";
                context.arc(particle.x - particle.radius * 0.32, particle.y - particle.radius * 0.38, Math.max(0.7, particle.radius * 0.13), 0, Math.PI * 2);
                context.fill();
            }
            else {
                const size = particle.radius * (0.7 + twinkle * 0.5);
                context.strokeStyle = "rgba(255,250,231,0.95)";
                context.lineWidth = 0.8;
                context.moveTo(particle.x, particle.y - size * 2);
                context.lineTo(particle.x, particle.y + size * 2);
                context.moveTo(particle.x - size * 1.3, particle.y);
                context.lineTo(particle.x + size * 1.3, particle.y);
                context.stroke();
                context.beginPath();
                context.fillStyle = "rgba(255,255,255,0.95)";
                context.arc(particle.x, particle.y, size * 0.45, 0, Math.PI * 2);
                context.fill();
            }
        }
        context.globalAlpha = 1;
    };
    const animate = (time) => {
        drawParticles(time, true);
        animationFrame = window.requestAnimationFrame(animate);
    };
    const startAnimation = () => {
        window.cancelAnimationFrame(animationFrame);
        if (!reducedMotion.matches && !document.hidden) {
            animationFrame = window.requestAnimationFrame(animate);
        }
    };
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(hero);
    reducedMotion.addEventListener("change", startAnimation);
    document.addEventListener("visibilitychange", startAnimation);
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    startAnimation();
}
