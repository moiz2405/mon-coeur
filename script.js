/* ============================================
   MON CŒUR - SCRIPT
   Pick Our Song, Quote, Story, Easter egg
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // STATE
    // ============================================
    let soundtrackChosen = false;
    let typewriterDone = false;
    let endingReached = false;
    let easterEggOpen = false;
    let contentRevealed = false;
    let introComplete = false;

    // ============================================
    // AUDIO MANAGER
    // ============================================
    class AudioManager {
        constructor() {
            this.voiceIntro = document.getElementById('voice-intro');
            this.soundtrack = null;
            this.previewAudio = null;
        }

        playVoiceNote() {
            return this.voiceIntro.play();
        }

        stopVoiceNote() {
            this.voiceIntro.pause();
            this.voiceIntro.currentTime = 0;
        }

        playSoundtrack(src, existingAudio) {
            this.stopSoundtrack();
            const audio = existingAudio || new Audio(src);
            if (existingAudio) {
                audio.volume = 1.0;
            } else {
                audio.preload = 'auto';
                audio.play().catch(() => {});
            }
            this.soundtrack = audio;
            return audio;
        }

        stopSoundtrack() {
            if (this.soundtrack) {
                this.soundtrack.pause();
                this.soundtrack.currentTime = 0;
                this.soundtrack = null;
            }
        }

        playPreview(src) {
            this.stopPreview();
            const audio = new Audio(src);
            audio.preload = 'auto';
            audio.volume = 0.6;
            audio.play().catch(() => {});
            this.previewAudio = audio;
            return audio;
        }

        stopPreview() {
            if (this.previewAudio) {
                this.previewAudio.pause();
                this.previewAudio.currentTime = 0;
                this.previewAudio = null;
            }
        }

        stopAll() {
            this.stopVoiceNote();
            this.stopSoundtrack();
            this.stopPreview();
        }
    }

    const audioManager = new AudioManager();

    // ============================================
    // SCROLL LOCK
    // ============================================
    function unlockScroll() {
        document.body.classList.remove('scroll-locked');
    }

    // ============================================
    // INTRO BUTTON
    // ============================================
    function initIntroButton() {
        const beginBtn = document.getElementById('begin-btn');
        const intro = document.getElementById('intro');

        beginBtn.addEventListener('click', () => {
            if (introComplete) return;
            beginBtn.disabled = true;
            beginBtn.style.pointerEvents = 'none';

            intro.style.transition = 'opacity 0.8s ease';
            intro.style.opacity = '0';

            setTimeout(() => {
                intro.style.display = 'none';
                startVoiceSequence();
                introComplete = true;
            }, 800);
        });
    }

    // ============================================
    // VOICE SEQUENCE
    // ============================================
    function startVoiceSequence() {
        audioManager.playVoiceNote().then(() => {
            audioManager.voiceIntro.addEventListener('ended', () => {
                setTimeout(showSongPicker, 600);
            }, { once: true });
        }).catch(() => {
            setTimeout(showSongPicker, 400);
        });
    }

    // ============================================
    // SONG PICKER
    // ============================================
    let currentCardIndex = 0;
    const totalCards = 4;
    let isTransitioning = false;

    function showSongPicker() {
        const picker = document.getElementById('song-picker');
        picker.classList.add('active');
        // Start preview for first card
        const firstCard = document.querySelector('.carousel-card.active');
        if (firstCard && firstCard.dataset.song) {
            audioManager.playPreview(firstCard.dataset.song);
        }
    }

    function hideSongPicker() {
        const picker = document.getElementById('song-picker');
        picker.classList.remove('active');
        picker.style.display = 'none';
    }

    function switchCard(newIndex, direction) {
        if (isTransitioning || soundtrackChosen) return;
        if (newIndex === currentCardIndex) return;
        isTransitioning = true;

        const cards = document.querySelectorAll('.carousel-card');
        const oldCard = cards[currentCardIndex];
        const newCard = cards[newIndex];

        // Animate old card out
        const outClass = direction === 'right' ? 'swipe-left' : 'swipe-right';
        oldCard.classList.remove('active');
        oldCard.classList.add(outClass);

        // Stop preview
        audioManager.stopPreview();

        // After animation, show new card
        setTimeout(() => {
            oldCard.classList.remove(outClass);

            newCard.classList.add('active');

            // Start preview for new card
            if (newCard.dataset.song) {
                audioManager.playPreview(newCard.dataset.song);
            }

            // Update counter
            document.getElementById('carousel-counter').textContent = `${newIndex + 1} / ${totalCards}`;

            currentCardIndex = newIndex;
            isTransitioning = false;
        }, 350);
    }

    function initSongPicker() {
        const leftArrow = document.getElementById('arrow-left');
        const rightArrow = document.getElementById('arrow-right');
        const chooseBtns = document.querySelectorAll('.choose-btn');

        leftArrow.addEventListener('click', () => {
            const prevIndex = currentCardIndex === 0 ? totalCards - 1 : currentCardIndex - 1;
            switchCard(prevIndex, 'left');
        });

        rightArrow.addEventListener('click', () => {
            const nextIndex = currentCardIndex === totalCards - 1 ? 0 : currentCardIndex + 1;
            switchCard(nextIndex, 'right');
        });

        chooseBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = btn.closest('.carousel-card');
                if (!card || soundtrackChosen) return;
                soundtrackChosen = true;

                const songSrc = card.dataset.song;
                if (!songSrc) return;

                // Transition preview to permanent soundtrack
                const previewAudio = audioManager.previewAudio;
                audioManager.previewAudio = null;
                audioManager.playSoundtrack(songSrc, previewAudio);

                // Disable all buttons
                chooseBtns.forEach(b => {
                    b.disabled = true;
                    b.style.opacity = '0.5';
                });
                leftArrow.disabled = true;
                rightArrow.disabled = true;

                hideSongPicker();
                setTimeout(showQuoteOverlay, 300);
            });
        });
    }

    // ============================================
    // QUOTE OVERLAY
    // ============================================
    function showQuoteOverlay() {
        const quote = document.getElementById('quote-overlay');
        quote.style.display = 'flex';
        requestAnimationFrame(() => {
            quote.classList.add('active');
        });

        // Stay 2.5s then fade out
        setTimeout(() => {
            quote.classList.add('fading-out');
            setTimeout(() => {
                quote.style.display = 'none';
                quote.classList.remove('active', 'fading-out');
                startStory();
            }, 800);
        }, 2800);
    }

    // ============================================
    // START STORY
    // ============================================
    function startStory() {
        revealContent();
        unlockScroll();
        setTimeout(() => {
            const chapter1 = document.getElementById('chapter-1');
            chapter1.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
    }

    function revealContent() {
        if (contentRevealed) return;
        contentRevealed = true;
        document.getElementById('content-wrapper').classList.add('revealed');
    }

    // ============================================
    // INTERSECTION OBSERVER FOR ANIMATIONS
    // ============================================
    function initChapterAnimations() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const card = entry.target.querySelector('.chapter-card, .letter-card, .ending-content');
                    if (card) {
                        card.classList.add('visible');
                    }

                    if (entry.target.id === 'letter') {
                        startTypewriter();
                    }

                    if (entry.target.id === 'ending' && !endingReached) {
                        endingReached = true;
                        initPolaroids();
                        revealMoonIcon();
                    }

                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        const sections = document.querySelectorAll('.chapter, .letter, .ending');
        sections.forEach(section => observer.observe(section));
    }

    // ============================================
    // PARALLAX
    // ============================================
    function initParallax() {
        const photos = document.querySelectorAll('.chapter-photo');
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    photos.forEach(photo => {
                        const rect = photo.getBoundingClientRect();
                        const wh = window.innerHeight;
                        if (rect.top < wh && rect.bottom > 0) {
                            const offset = (rect.top + rect.height / 2 - wh / 2) / wh;
                            photo.style.transform = `translateY(${offset * -15}px) scale(1.02)`;
                        }
                    });
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // ============================================
    // TYPEWRITER
    // ============================================
    function startTypewriter() {
        if (typewriterDone) return;

        const letterLines = [
            "Happy 19th Birthday.",
            "",
            "Thank you for staying through my overthinking.",
            "For listening to my endless ideas.",
            "For the random late-night conversations.",
            "For making ordinary days feel like something worth remembering.",
            "",
            "Thank you for being patient with me.",
            "Thank you for loving me.",
            "",
            "I hope this year brings you as much happiness",
            "as you've brought into mine.",
            "",
            "I love you.",
            ""
        ];

        const letterText = document.getElementById('letter-text');
        const signature = document.getElementById('signature');
        let lineIndex = 0;
        let charIndex = 0;

        function typeNextChar() {
            if (lineIndex >= letterLines.length) {
                setTimeout(() => {
                    signature.classList.add('visible');
                    const sigPic = document.querySelector('.signature-pic');
                    if (sigPic) sigPic.classList.add('visible');
                    typewriterDone = true;
                }, 500);
                return;
            }

            const line = letterLines[lineIndex];

            if (charIndex === 0) {
                const lineEl = document.createElement('span');
                lineEl.className = 'line';
                letterText.appendChild(lineEl);
            }

            const lineEls = letterText.querySelectorAll('.line');
            const currentLine = lineEls[lineEls.length - 1];

            if (charIndex < line.length) {
                currentLine.textContent += line[charIndex];
                charIndex++;
                setTimeout(typeNextChar, 40);
            } else {
                lineIndex++;
                charIndex = 0;
                setTimeout(typeNextChar, 220);
            }
        }

        typeNextChar();
    }

    // ============================================
    // POLAROIDS
    // ============================================
    function initPolaroids() {
        const container = document.getElementById('polaroid-container');
        if (container.children.length > 0) return;

        const photos = ['pics/1.jpeg', 'pics/2.jpeg', 'pics/3.jpeg', 'pics/4.jpeg'];
        const total = 12;

        for (let i = 0; i < total; i++) {
            const polaroid = document.createElement('div');
            polaroid.className = 'polaroid';

            const rotation = (Math.random() * 16) - 8;
            const startX = Math.random() * 80 + 10;
            const delay = Math.random() * 18;

            polaroid.style.setProperty('--rotation', rotation + 'deg');
            polaroid.style.left = startX + '%';
            polaroid.style.animationDelay = delay + 's';
            polaroid.style.animationDuration = (18 + Math.random() * 4) + 's';
            polaroid.style.zIndex = Math.floor(Math.random() * 3);

            const img = document.createElement('img');
            img.src = photos[Math.floor(Math.random() * photos.length)];
            img.alt = '';
            img.loading = 'lazy';

            polaroid.appendChild(img);
            container.appendChild(polaroid);
        }
    }

    // ============================================
    // EASTER EGG - Moon
    // ============================================
    function revealMoonIcon() {
        document.getElementById('moon-icon').classList.add('revealed');
    }

    function initEasterEgg() {
        const moonIcon = document.getElementById('moon-icon');
        const overlay = document.getElementById('easter-egg-overlay');
        const closeBtn = document.getElementById('modal-close');

        moonIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            if (easterEggOpen) return;
            easterEggOpen = true;
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
        });

        closeBtn.addEventListener('click', closeEasterEgg);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeEasterEgg();
        });
    }

    function closeEasterEgg() {
        const overlay = document.getElementById('easter-egg-overlay');
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
        easterEggOpen = false;
    }

    // ============================================
    // REPLAY
    // ============================================
    function initReplayButton() {
        const replayBtn = document.getElementById('replay-btn');

        replayBtn.addEventListener('click', () => {
            // Reset state
            soundtrackChosen = false;
            typewriterDone = false;
            endingReached = false;
            easterEggOpen = false;
            contentRevealed = false;
            introComplete = false;
            isTransitioning = false;

            // Reset easter egg
            const eggOverlay = document.getElementById('easter-egg-overlay');
            eggOverlay.classList.remove('active');
            eggOverlay.setAttribute('aria-hidden', 'true');
            document.getElementById('moon-icon').classList.remove('revealed');

            // Reset letter
            const letterText = document.getElementById('letter-text');
            const signature = document.getElementById('signature');
            letterText.innerHTML = '';
            signature.classList.remove('visible');
            const sigPic = document.querySelector('.signature-pic');
            if (sigPic) sigPic.classList.remove('visible');

            // Reset visibility
            document.querySelectorAll('.chapter-card, .letter-card, .ending-content').forEach(el => {
                el.classList.remove('visible');
            });

            // Clear polaroids
            document.getElementById('polaroid-container').innerHTML = '';

            // Stop all audio
            audioManager.stopAll();

            // Reset song picker
            const picker = document.getElementById('song-picker');
            picker.classList.remove('active');
            picker.style.display = '';
            document.querySelectorAll('.choose-btn').forEach(b => {
                b.disabled = false;
                b.style.opacity = '';
            });
            document.getElementById('arrow-left').disabled = false;
            document.getElementById('arrow-right').disabled = false;
            // Reset to first card
            document.querySelectorAll('.carousel-card').forEach((card, i) => {
                card.classList.remove('active', 'swipe-left', 'swipe-right');
                if (i === 0) card.classList.add('active');
            });
            document.getElementById('carousel-counter').textContent = '1 / 4';
            currentCardIndex = 0;

            // Reset content wrapper
            document.getElementById('content-wrapper').classList.remove('revealed');

            // Reset intro
            const intro = document.getElementById('intro');
            intro.style.display = '';
            intro.style.opacity = '';
            intro.style.transition = '';
            const beginBtn = document.getElementById('begin-btn');
            beginBtn.disabled = false;
            beginBtn.style.pointerEvents = '';

            // Re-lock scroll
            document.body.classList.add('scroll-locked');

            // Re-init observers
            initChapterAnimations();

            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ============================================
    // SMOOTH SCROLL
    // ============================================
    function initSmoothScroll() {
        document.addEventListener('touchmove', () => {}, { passive: true });
    }

    // ============================================
    // INIT
    // ============================================
    function init() {
        initIntroButton();
        initSongPicker();
        initChapterAnimations();
        initParallax();
        initReplayButton();
        initEasterEgg();
        initSmoothScroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
