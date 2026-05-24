/* ============================================================
   SHARAD & SAKSHI WEDDING INVITATION — INTERACTIVE SCRIPT V3
   Sparkle particles + Enhanced petal system + Floating orbs
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ===== REFERENCES =====
    const splashOverlay = document.getElementById('splash-overlay');
    const openInviteBtn = document.getElementById('open-invite-btn');
    const mainContent = document.getElementById('main-content');
    const musicToggle = document.getElementById('music-toggle');
    const musicIconPlay = document.getElementById('music-icon-play');
    const musicIconPause = document.getElementById('music-icon-pause');
    const bgMusic = document.getElementById('bg-music');
    const petalsContainer = document.getElementById('petals-container');
    const sparkleCanvas = document.getElementById('sparkle-canvas');

    let musicPlaying = false;

    // ============================================================
    // SPARKLE PARTICLES on splash screen (canvas-based)
    // ============================================================
    const ctx = sparkleCanvas.getContext('2d');
    let sparkles = [];
    let splashActive = true;

    function resizeCanvas() {
        sparkleCanvas.width = window.innerWidth;
        sparkleCanvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Sparkle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * sparkleCanvas.width;
            this.y = Math.random() * sparkleCanvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedY = -0.2 - Math.random() * 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.6 + 0.2;
            this.fadeSpeed = 0.003 + Math.random() * 0.005;
            this.growing = Math.random() > 0.5;
            this.maxSize = this.size + Math.random() * 2;
            this.minSize = Math.max(0.5, this.size - 1);
            // Gold or white sparkle
            const isGold = Math.random() > 0.4;
            this.r = isGold ? 201 + Math.floor(Math.random() * 30) : 255;
            this.g = isGold ? 169 + Math.floor(Math.random() * 40) : 240 + Math.floor(Math.random() * 15);
            this.b = isGold ? 60 + Math.floor(Math.random() * 40) : 220 + Math.floor(Math.random() * 35);
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX + Math.sin(this.y * 0.01) * 0.2;

            // Twinkle
            if (this.growing) {
                this.size += 0.03;
                if (this.size >= this.maxSize) this.growing = false;
            } else {
                this.size -= 0.03;
                if (this.size <= this.minSize) this.growing = true;
            }

            // Pulse opacity
            this.opacity += (this.growing ? 0.005 : -0.005);
            this.opacity = Math.max(0.1, Math.min(0.8, this.opacity));

            // Reset if out of screen
            if (this.y < -10 || this.x < -10 || this.x > sparkleCanvas.width + 10) {
                this.reset();
                this.y = sparkleCanvas.height + 10;
            }
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = `rgb(${this.r}, ${this.g}, ${this.b})`;
            ctx.shadowColor = `rgba(${this.r}, ${this.g}, ${this.b}, 0.8)`;
            ctx.shadowBlur = this.size * 3;

            // Draw a 4-point star shape
            ctx.beginPath();
            const s = this.size;
            ctx.moveTo(this.x, this.y - s);
            ctx.quadraticCurveTo(this.x + s * 0.3, this.y - s * 0.3, this.x + s, this.y);
            ctx.quadraticCurveTo(this.x + s * 0.3, this.y + s * 0.3, this.x, this.y + s);
            ctx.quadraticCurveTo(this.x - s * 0.3, this.y + s * 0.3, this.x - s, this.y);
            ctx.quadraticCurveTo(this.x - s * 0.3, this.y - s * 0.3, this.x, this.y - s);
            ctx.fill();
            ctx.restore();
        }
    }

    // Create sparkles
    for (let i = 0; i < 60; i++) {
        sparkles.push(new Sparkle());
    }

    function animateSparkles() {
        if (!splashActive) return;
        ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
        sparkles.forEach(s => {
            s.update();
            s.draw();
        });
        requestAnimationFrame(animateSparkles);
    }
    animateSparkles();

    // ===== SPLASH → MAIN TRANSITION =====
    openInviteBtn.addEventListener('click', () => {
        // Bulletproof way to start at 1:41 (101 seconds)
        bgMusic.volume = 0; // Mute initially to hide any browser auto-play blips
        bgMusic.play().then(() => {
            // Once playing starts, we know the file is loaded enough to seek
            bgMusic.currentTime = 101;
            bgMusic.volume = 0.5; // Restore volume
            
            musicPlaying = true;
            musicToggle.classList.add('playing');
            musicIconPlay.classList.remove('hidden');
            musicIconPause.classList.add('hidden');
        }).catch(() => {
            musicPlaying = false;
        });

        // Stop sparkles
        splashActive = false;

        // Fade out splash
        splashOverlay.classList.add('fade-out');
        
        // Show main content
        setTimeout(() => {
            mainContent.classList.add('visible');
            splashOverlay.style.display = 'none';
            
            // Start petal, orb, and firefly animations
            startPetals();
            startFloatingOrbs();
            startFireflies();
            
            // Initialize rich scroll animations
            initScrollAnimations();
            initParallax();
        }, 900);
    });

    // ===== MUSIC TOGGLE =====
    musicToggle.addEventListener('click', () => {
        if (musicPlaying) {
            bgMusic.pause();
            musicPlaying = false;
            musicToggle.classList.remove('playing');
            musicIconPlay.classList.add('hidden');
            musicIconPause.classList.remove('hidden');
        } else {
            bgMusic.volume = 0;
            bgMusic.play().then(() => {
                if (bgMusic.currentTime < 101) {
                    bgMusic.currentTime = 101;
                }
                bgMusic.volume = 0.5;
                musicPlaying = true;
                musicToggle.classList.add('playing');
                musicIconPlay.classList.remove('hidden');
                musicIconPause.classList.add('hidden');
            }).catch(() => {});
        }
    });

    // ===== COUNTDOWN TIMER =====
    const weddingDate = new Date('2026-07-06T19:00:00+05:30');
    
    function updateCountdown() {
        const now = new Date();
        const diff = weddingDate - now;

        if (diff <= 0) {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        animateNumber('days', days);
        animateNumber('hours', hours);
        animateNumber('minutes', minutes);
        animateNumber('seconds', seconds);
    }

    function animateNumber(id, value) {
        const el = document.getElementById(id);
        const newVal = String(value).padStart(2, '0');
        if (el.textContent !== newVal) {
            el.style.transform = 'translateY(-8px)';
            el.style.opacity = '0.4';
            setTimeout(() => {
                el.textContent = newVal;
                el.style.transform = 'translateY(8px)';
                setTimeout(() => {
                    el.style.transition = 'all 0.3s ease';
                    el.style.transform = 'translateY(0)';
                    el.style.opacity = '1';
                }, 50);
            }, 150);
        }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ============================================================
    // SCROLL ANIMATIONS
    // ============================================================
    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll('[data-animate]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.getAttribute('data-animate-delay');
                    const delayMs = delay ? parseInt(delay) * 100 : 0;
                    setTimeout(() => {
                        entry.target.classList.add('animated');
                    }, delayMs);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -80px 0px'
        });

        animatedElements.forEach(el => observer.observe(el));
        animateTimelines();
        animateFamilyCards();
    }

    function animateTimelines() {
        const dayBlocks = document.querySelectorAll('.day-block');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const items = entry.target.querySelectorAll('.timeline-item');
                    items.forEach((item, index) => {
                        setTimeout(() => {
                            item.style.transition = 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                            item.style.opacity = '1';
                            item.style.transform = 'translateX(0)';
                        }, index * 150);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

        dayBlocks.forEach(block => {
            const items = block.querySelectorAll('.timeline-item');
            items.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'translateX(-30px)';
            });
            observer.observe(block);
        });
    }

    function animateFamilyCards() {
        const familyGrid = document.querySelector('.family-grid');
        if (!familyGrid) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const cards = entry.target.querySelectorAll('.family-card');
                    cards.forEach((card, index) => {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(40px) scale(0.95)';
                        setTimeout(() => {
                            card.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0) scale(1)';
                        }, index * 180);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        observer.observe(familyGrid);
    }

    // ============================================================
    // PARALLAX
    // ============================================================
    function initParallax() {
        const sections = document.querySelectorAll('.section');
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    sections.forEach(section => {
                        const sectionTop = section.offsetTop;
                        const sectionHeight = section.offsetHeight;
                        const viewportHeight = window.innerHeight;
                        const progress = (scrollY - sectionTop + viewportHeight) / (sectionHeight + viewportHeight);
                        if (progress > 0 && progress < 1) {
                            const parallaxShift = (progress - 0.5) * 30;
                            const ornament = section.querySelector('.section-ornament');
                            if (ornament) {
                                ornament.style.transform = `translateY(${parallaxShift * 0.3}px)`;
                            }
                        }
                    });
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // ============================================================
    // FLOATING PETALS
    // ============================================================
    const petalColors = [
        'rgba(201, 169, 78, 0.55)',
        'rgba(199, 107, 127, 0.45)',
        'rgba(232, 212, 139, 0.5)',
        'rgba(139, 45, 82, 0.35)',
        'rgba(200, 165, 179, 0.45)',
        'rgba(180, 140, 60, 0.4)',
        'rgba(220, 180, 200, 0.35)',
    ];

    const petalShapes = [
        '50% 0 50% 50%',
        '0 50% 50% 50%',
        '50% 50% 0 50%',
        '50% 50% 50% 0',
        '40% 10% 40% 50%',
    ];

    function createPetal() {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        const x = Math.random() * window.innerWidth;
        const size = 6 + Math.random() * 16;
        const duration = 7 + Math.random() * 10;
        const delay = Math.random() * 1.5;
        const color = petalColors[Math.floor(Math.random() * petalColors.length)];
        const shape = petalShapes[Math.floor(Math.random() * petalShapes.length)];

        petal.style.left = x + 'px';
        petal.style.width = size + 'px';
        petal.style.height = size + 'px';
        petal.style.backgroundColor = color;
        petal.style.borderRadius = shape;
        petal.style.animationDuration = duration + 's';
        petal.style.animationDelay = delay + 's';

        petalsContainer.appendChild(petal);
        setTimeout(() => {
            if (petal.parentNode) petal.parentNode.removeChild(petal);
        }, (duration + delay) * 1000 + 500);
    }

    let petalInterval;
    function startPetals() {
        for (let i = 0; i < 10; i++) {
            setTimeout(createPetal, i * 180);
        }
        petalInterval = setInterval(() => {
            if (document.hidden) return;
            createPetal();
        }, 900);
    }

    // ============================================================
    // FLOATING LIGHT ORBS — soft glowing circles alongside petals
    // ============================================================
    function createOrb() {
        const orb = document.createElement('div');
        orb.classList.add('floating-orb');
        
        const x = Math.random() * window.innerWidth;
        const size = 4 + Math.random() * 10;
        const duration = 10 + Math.random() * 15;
        const delay = Math.random() * 3;
        
        // Gold or warm white
        const isGold = Math.random() > 0.4;
        const color = isGold 
            ? `rgba(201, 169, 78, ${0.2 + Math.random() * 0.3})`
            : `rgba(255, 240, 210, ${0.15 + Math.random() * 0.25})`;
        
        orb.style.left = x + 'px';
        orb.style.width = size + 'px';
        orb.style.height = size + 'px';
        orb.style.background = `radial-gradient(circle, ${color}, transparent 70%)`;
        orb.style.animationDuration = duration + 's';
        orb.style.animationDelay = delay + 's';

        petalsContainer.appendChild(orb);
        setTimeout(() => {
            if (orb.parentNode) orb.parentNode.removeChild(orb);
        }, (duration + delay) * 1000 + 500);
    }

    let orbInterval;
    function startFloatingOrbs() {
        for (let i = 0; i < 6; i++) {
            setTimeout(createOrb, i * 400);
        }
        orbInterval = setInterval(() => {
            if (document.hidden) return;
            createOrb();
        }, 2500);
    }

    // ============================================================
    // FIREFLIES — glowing dots fluttering around
    // ============================================================
    function createFirefly() {
        const firefly = document.createElement('div');
        firefly.classList.add('firefly');
        
        const x = Math.random() * window.innerWidth;
        const duration = 12 + Math.random() * 8;
        const delay = Math.random() * 5;
        
        firefly.style.left = x + 'px';
        firefly.style.animationDuration = duration + 's';
        firefly.style.animationDelay = delay + 's';

        petalsContainer.appendChild(firefly);
        setTimeout(() => {
            if (firefly.parentNode) firefly.parentNode.removeChild(firefly);
        }, (duration + delay) * 1000 + 500);
    }

    let fireflyInterval;
    function startFireflies() {
        for (let i = 0; i < 15; i++) {
            setTimeout(createFirefly, i * 300);
        }
        fireflyInterval = setInterval(() => {
            if (document.hidden) return;
            createFirefly();
        }, 1500);
    }

    // Cleanup when tab hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (petalInterval) clearInterval(petalInterval);
            if (orbInterval) clearInterval(orbInterval);
            if (fireflyInterval) clearInterval(fireflyInterval);
        } else if (mainContent.classList.contains('visible')) {
            petalInterval = setInterval(() => createPetal(), 900);
            orbInterval = setInterval(() => createOrb(), 2500);
            fireflyInterval = setInterval(() => createFirefly(), 1500);
        }
    });

    // ============================================================
    // INTERACTIVE ENHANCEMENTS
    // ============================================================
    document.querySelectorAll('.timeline-dot').forEach(dot => {
        dot.addEventListener('mouseenter', () => {
            dot.style.background = 'var(--color-rose)';
        });
        dot.addEventListener('mouseleave', () => {
            dot.style.background = 'var(--color-gold)';
        });
    });

    document.querySelectorAll('.couple-photo-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `
                perspective(800px) 
                rotateY(${x * 6}deg) 
                rotateX(${-y * 6}deg) 
                translateY(-10px) 
                scale(1.01)
            `;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    document.querySelectorAll('.countdown-number').forEach(num => {
        num.style.transition = 'all 0.3s ease';
    });

});
