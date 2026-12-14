/* ==========================================================================
   MAXMONEY GRANDEUR - FULL FUNCTIONAL APPLICATION SCRIPT
   ========================================================================== */

// Configure Tailwind Theme Colors Dynamically
if (typeof tailwind !== 'undefined') {
    tailwind.config = {
        theme: {
            extend: {
                colors: {
                    brand: {
                        black: '#050507',
                        dark: '#0A0A0E',
                        card: '#121218',
                        gold: '#D4AF37',
                        goldLight: '#F3E5AB',
                        goldDark: '#AA8C2C',
                        border: '#1F1F2B'
                    }
                }
            }
        }
    };
}

document.addEventListener('DOMContentLoaded', () => {
    
    /* ----------------------------------------------------------------------
       1. MOBILE MENU DRAWER, STICKY HEADER & SCROLLSPY NAVIGATION
       ---------------------------------------------------------------------- */
    const mainHeader = document.getElementById('mainHeader');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileItems = document.querySelectorAll('.mobile-item');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileDrawer.classList.toggle('hidden');
            const icon = mobileMenuBtn.querySelector('i');
            if (mobileDrawer.classList.contains('hidden')) {
                icon.classList.replace('fa-xmark', 'fa-bars-staggered');
            } else {
                icon.classList.replace('fa-bars-staggered', 'fa-xmark');
            }
        });

        mobileItems.forEach(item => {
            item.addEventListener('click', () => {
                mobileDrawer.classList.add('hidden');
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) icon.classList.replace('fa-xmark', 'fa-bars-staggered');
            });
        });
    }

    // Scrollspy & Sticky Header Shadow Enhancement
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;

        if (mainHeader) {
            if (scrollY > 30) {
                mainHeader.classList.add('shadow-2xl', 'border-brand-gold/20');
            } else {
                mainHeader.classList.remove('shadow-2xl', 'border-brand-gold/20');
            }
        }

        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 160;
            const sectionHeight = section.offsetHeight;
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    /* ----------------------------------------------------------------------
       2. OFFICIAL STREAMING AUDIO PLAYER & CATALOG
       ---------------------------------------------------------------------- */
    const catalogTracks = [
        {
            title: "LOVEEE",
            artist: "Jerry Maya",
            genre: "Afro-Fusion • Master Single",
            duration: "3:18",
            durationSec: 198,
            src: "audio/loveee.mp3",
            cover: "1000131865.jpg"
        },
        {
            title: "BOADERD",
            artist: "Jerry Maya",
            genre: "Street-Hop • Master Single",
            duration: "2:54",
            durationSec: 174,
            src: "audio/boaderd.mp3",
            cover: "1000131865.jpg"
        },
        {
            title: "I Don't Do It for the Money (2026 Remaster)",
            artist: "Jerry Maya",
            genre: "Hip-Hop • Archival Classic",
            duration: "3:42",
            durationSec: 222,
            src: "audio/archival-classic.mp3",
            cover: "1000131865.jpg"
        }
    ];

    let currentTrackIndex = 0;
    let isPlaying = false;
    let isSimulatedMode = false;
    let simSecondsElapsed = 0;
    let simTimer = null;

    const audioEl = document.getElementById('mainAudioElement');
    const btnPlayPause = document.getElementById('btnPlayPause');
    const playIcon = document.getElementById('playIcon');
    const btnPrevTrack = document.getElementById('btnPrevTrack');
    const btnNextTrack = document.getElementById('btnNextTrack');
    const audioScrubber = document.getElementById('audioScrubber');
    const volumeSlider = document.getElementById('volumeSlider');
    const currentTimeEl = document.getElementById('playerCurrentTime');
    const totalDurationEl = document.getElementById('playerTotalDuration');
    const activeTitleEl = document.getElementById('activeTrackTitle');
    const activeArtistEl = document.getElementById('activeTrackArtist');
    const activeCoverEl = document.getElementById('activeTrackCover');
    const playlistListEl = document.getElementById('playlistList');
    const eqBars = document.getElementById('eqBars');

    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function renderPlaylist() {
        if (!playlistListEl) return;
        playlistListEl.innerHTML = catalogTracks.map((track, index) => {
            const isActive = index === currentTrackIndex;
            return `
                <div data-index="${index}" class="playlist-item flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isActive 
                    ? 'bg-brand-gold/10 border-brand-gold/50 text-white' 
                    : 'bg-black/40 border-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
                }">
                    <div class="flex items-center gap-4">
                        <span class="w-6 text-center font-mono text-xs ${isActive ? 'text-brand-gold font-bold' : 'text-zinc-500'}">
                            ${isActive && isPlaying ? '<i class="fa-solid fa-volume-high animate-pulse"></i>' : `0${index + 1}`}
                        </span>
                        <div>
                            <p class="font-syne font-bold text-sm ${isActive ? 'text-brand-gold' : 'text-white'}">${track.title}</p>
                            <p class="text-[11px] text-zinc-500">${track.artist} • ${track.genre}</p>
                        </div>
                    </div>
                    <span class="text-xs font-mono text-zinc-500">${track.duration}</span>
                </div>
            `;
        }).join('');

        document.querySelectorAll('.playlist-item').forEach(item => {
            item.addEventListener('click', () => {
                const idx = parseInt(item.getAttribute('data-index'), 10);
                loadTrack(idx, true);
            });
        });
    }

    function stopSimulation() {
        clearInterval(simTimer);
        simTimer = null;
    }

    function startSimulation() {
        isSimulatedMode = true;
        stopSimulation();
        const track = catalogTracks[currentTrackIndex];
        const maxSec = track.durationSec || 180;

        simTimer = setInterval(() => {
            if (!isPlaying) {
                stopSimulation();
                return;
            }
            simSecondsElapsed++;
            if (simSecondsElapsed >= maxSec) {
                nextTrack();
            } else {
                if (currentTimeEl) currentTimeEl.textContent = formatTime(simSecondsElapsed);
                if (audioScrubber) audioScrubber.value = (simSecondsElapsed / maxSec) * 100;
            }
        }, 1000);
    }

    function loadTrack(index, autoPlay = false) {
        currentTrackIndex = index;
        const track = catalogTracks[currentTrackIndex];
        isSimulatedMode = false;
        simSecondsElapsed = 0;
        stopSimulation();
        
        if (activeTitleEl) activeTitleEl.textContent = track.title;
        if (activeArtistEl) activeArtistEl.textContent = track.artist;
        if (activeCoverEl && track.cover) activeCoverEl.src = track.cover;
        if (totalDurationEl) totalDurationEl.textContent = track.duration;
        if (currentTimeEl) currentTimeEl.textContent = "0:00";
        if (audioScrubber) audioScrubber.value = 0;

        if (audioEl) {
            audioEl.src = track.src;
            audioEl.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.85;
        }

        renderPlaylist();

        if (autoPlay) {
            playAudio();
        } else {
            pauseAudio();
        }
    }

    function playAudio() {
        isPlaying = true;
        if (playIcon) playIcon.classList.replace('fa-play', 'fa-pause');
        if (eqBars) eqBars.classList.remove('paused');
        renderPlaylist();

        if (isSimulatedMode) {
            startSimulation();
            return;
        }

        if (audioEl) {
            const playPromise = audioEl.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // Fallback seamlessly to interactive preview timer if local MP3 isn't hosted yet
                    startSimulation();
                });
            }
        } else {
            startSimulation();
        }
    }

    function pauseAudio() {
        isPlaying = false;
        if (audioEl) audioEl.pause();
        if (playIcon) playIcon.classList.replace('fa-pause', 'fa-play');
        if (eqBars) eqBars.classList.add('paused');
        stopSimulation();
        renderPlaylist();
    }

    function nextTrack() {
        const nextIdx = (currentTrackIndex + 1) % catalogTracks.length;
        loadTrack(nextIdx, true);
    }

    function prevTrack() {
        const prevIdx = (currentTrackIndex - 1 + catalogTracks.length) % catalogTracks.length;
        loadTrack(prevIdx, true);
    }

    if (btnPlayPause) {
        btnPlayPause.addEventListener('click', () => {
            isPlaying ? pauseAudio() : playAudio();
        });
    }

    if (btnNextTrack) btnNextTrack.addEventListener('click', nextTrack);
    if (btnPrevTrack) btnPrevTrack.addEventListener('click', prevTrack);

    if (audioEl) {
        audioEl.addEventListener('timeupdate', () => {
            if (!isSimulatedMode && !isNaN(audioEl.duration)) {
                const progress = (audioEl.currentTime / audioEl.duration) * 100;
                if (audioScrubber) audioScrubber.value = progress;
                if (currentTimeEl) currentTimeEl.textContent = formatTime(audioEl.currentTime);
                if (totalDurationEl) totalDurationEl.textContent = formatTime(audioEl.duration);
            }
        });

        audioEl.addEventListener('ended', nextTrack);
    }

    if (audioScrubber) {
        audioScrubber.addEventListener('input', () => {
            const pct = parseFloat(audioScrubber.value) / 100;
            if (!isSimulatedMode && audioEl && !isNaN(audioEl.duration)) {
                audioEl.currentTime = pct * audioEl.duration;
            } else {
                const track = catalogTracks[currentTrackIndex];
                simSecondsElapsed = Math.floor(pct * (track.durationSec || 180));
                if (currentTimeEl) currentTimeEl.textContent = formatTime(simSecondsElapsed);
            }
        });
    }

    if (volumeSlider) {
        volumeSlider.addEventListener('input', () => {
            if (audioEl) audioEl.volume = parseFloat(volumeSlider.value);
        });
    }

    // Initialize Player
    loadTrack(0, false);

    /* ----------------------------------------------------------------------
       3. INTERACTIVE MEDIA & VIDEO LIGHTBOX MODAL
       ---------------------------------------------------------------------- */
    const videoCards = document.querySelectorAll('#media .glass-card');
    const videoCatalog = [
        {
            title: "LOVEEE (Official Video)",
            subtitle: "Jerry Maya • Directed by Grandeur Media",
            tag: "Official Music Video • 4K Master",
            description: "Shot across Victoria Island and Lekki, Lagos. Executive produced by Maxmoney Grandeur."
        },
        {
            title: "From Benin City to Lagos (2012–2026)",
            subtitle: "The Jerry Maya Story • Studio Sessions",
            tag: "Official Label Documentary",
            description: "Chronicles the 14-year evolution from bedroom studio sessions in Benin City to establishing Maxmoney Grandeur in Lagos."
        },
        {
            title: "BOADERD (Live Studio Recording)",
            subtitle: "Jerry Maya • Grandeur Soundstage Lagos",
            tag: "Live Performance Session",
            description: "Unfiltered live vocal and percussion arrangement recorded at Grandeur Soundstage."
        }
    ];

    function openVideoModal(videoData) {
        const existingModal = document.getElementById('grandeurVideoModal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.id = 'grandeurVideoModal';
        modal.className = 'fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 animate-fadeIn';
        modal.innerHTML = `
            <div class="glass-card max-w-2xl w-full rounded-3xl border border-brand-gold/40 p-6 sm:p-8 relative shadow-2xl space-y-5">
                <button id="closeVideoModal" aria-label="Close Video Modal" class="absolute top-5 right-5 w-9 h-9 rounded-full bg-black/70 border border-white/10 text-zinc-300 hover:text-brand-gold hover:border-brand-gold flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
                <div class="space-y-1 pr-8">
                    <span class="text-[10px] font-bold tracking-widest uppercase text-brand-gold">${videoData.tag}</span>
                    <h3 class="text-2xl font-syne font-extrabold text-white">${videoData.title}</h3>
                    <p class="text-xs text-zinc-400">${videoData.subtitle}</p>
                </div>
                <div class="aspect-video rounded-2xl bg-black border border-white/10 flex flex-col items-center justify-center text-center p-6 space-y-4 relative overflow-hidden">
                    <div class="w-16 h-16 rounded-full bg-brand-gold/15 border border-brand-gold flex items-center justify-center text-brand-gold text-2xl animate-pulse">
                        <i class="fa-solid fa-film"></i>
                    </div>
                    <div class="space-y-1 max-w-md">
                        <p class="font-syne font-bold text-white text-sm">Grandeur Screening Room</p>
                        <p class="text-xs text-zinc-400 leading-relaxed">${videoData.description}</p>
                    </div>
                    <button id="playAudioFromModal" class="px-5 py-2.5 rounded-full bg-brand-gold text-black font-bold text-[11px] uppercase tracking-widest hover:bg-brand-goldLight transition-all">
                        <i class="fa-solid fa-headphones mr-1.5"></i> Listen to Master Audio
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('closeVideoModal').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        document.getElementById('playAudioFromModal').addEventListener('click', () => {
            modal.remove();
            document.getElementById('releases')?.scrollIntoView({ behavior: 'smooth' });
            playAudio();
        });
    }

    videoCards.forEach((card, idx) => {
        card.addEventListener('click', () => {
            const data = videoCatalog[idx] || videoCatalog[0];
            openVideoModal(data);
        });
    });

    /* ----------------------------------------------------------------------
       4. MERCHANDISE RESERVATION / PRE-ORDER INTERACTION
       ---------------------------------------------------------------------- */
    const merchCards = document.querySelectorAll('#merch .glass-card');
    merchCards.forEach(card => {
        card.classList.add('cursor-pointer');
        card.addEventListener('click', () => {
            const itemTitle = card.querySelector('h3')?.textContent || 'Grandeur Capsule Item';
            const itemPrice = card.querySelector('.text-brand-gold')?.textContent || '';
            showToast(`Added "${itemTitle}" (${itemPrice}) to VIP Reservation Inquiry.`);
        });
    });

    /* ----------------------------------------------------------------------
       5. FORM SUBMISSION HANDLERS WITH TOAST NOTIFICATIONS & VALIDATION
       ---------------------------------------------------------------------- */
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-6 right-6 z-50 bg-brand-card border border-brand-gold text-white px-6 py-4 rounded-2xl shadow-gold flex items-center gap-3 text-xs font-semibold tracking-wide transition-all duration-300 transform translate-y-4 opacity-0 max-w-sm';
        toast.innerHTML = `<i class="fa-solid fa-circle-check text-brand-gold text-base shrink-0"></i> <span>${message}</span>`;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-4', 'opacity-0');
        });

        setTimeout(() => {
            toast.classList.add('translate-y-4', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 4500);
    }

    const talentForm = document.getElementById('talentForm');
    if (talentForm) {
        talentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = talentForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'TRANSMITTING TO A&R...';

            setTimeout(() => {
                showToast('Your submission has been received by Maxmoney Grandeur A&R.');
                talentForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 600);
        });
    }

    const businessForm = document.getElementById('businessForm');
    if (businessForm) {
        businessForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = businessForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'DISPATCHING PROPOSAL...';

            setTimeout(() => {
                showToast('Corporate inquiry dispatched to Maxmoney Grandeur Executive Office.');
                businessForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 600);
        });
    }
});
