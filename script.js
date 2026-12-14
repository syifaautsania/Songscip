/* ============================================================
   ECLIPSE TRACKLIST — SCRIPT
   ============================================================
   CARA GANTI LINK LAGU:
   Edit atribut data-track-id di index.html, bukan di sini.
   Track ID = bagian setelah "/track/" di URL Spotify.
   Contoh: https://open.spotify.com/track/4McBzGB1vZQexaRMj8S11X
           → track ID = 4McBzGB1vZQexaRMj8S11X
   ============================================================ */

// ---------- 1. DOM REFERENCES ----------
const vinylSection = document.getElementById('vinylSection');
const vinylRecord  = document.getElementById('vinylRecord');
const eqBars       = document.querySelectorAll('#eqBars span');
const progressFill = document.getElementById('progressFill');
const nowPlaying   = document.getElementById('nowPlaying');
const timeDisplay  = document.getElementById('timeDisplay');
const spotifyEmbed = document.getElementById('spotifyEmbed');
const trackItems   = document.querySelectorAll('.track-item');
const btnNext      = document.getElementById('btnNext');
const btnMore      = document.getElementById('btnMore');

// Konstanta untuk progress ring (2 * π * r = 2 * 3.14159 * 155 ≈ 974)
const RING_CIRCUMFERENCE = 974;

// State playback simulasi
let currentTrack = null;
let progressTimer = null;
let progressPercent = 0;

// ---------- 2. VINYL PAUSE ON HOVER ----------
vinylSection.addEventListener('mouseenter', () => setVinylPlayState('paused'));
vinylSection.addEventListener('mouseleave', () => setVinylPlayState('running'));

function setVinylPlayState(state) {
    vinylRecord.style.animationPlayState = state;
    eqBars.forEach(bar => bar.style.animationPlayState = state);
}

// ---------- 3. TRACK CLICK → LOAD EMBED ----------
trackItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        playTrack(item);
    });
});

function playTrack(item) {
    const trackNo  = item.dataset.track;
    const title    = item.dataset.title;
    const duration = item.dataset.duration;
    const trackId  = item.dataset.trackId;

    // Update "Now Playing" badge
    nowPlaying.textContent = `${trackNo}. ${title}`;
    timeDisplay.textContent = `0:00 / ${duration}`;

    // Tandai track aktif
    trackItems.forEach(t => t.classList.remove('active'));
    item.classList.add('active');

    // Reset & jalankan simulasi progress
    resetProgress();
    startProgressSimulation(duration);

    // Load Spotify embed
    if (trackId && trackId !== 'GANTI_DENGAN_ID_LAGU') {
        loadSpotifyEmbed(trackId);
    } else {
        showEmbedWarning();
    }

    // Pastikan vinyl muter
    setVinylPlayState('running');
}

// ---------- 4. SPOTIFY EMBED LOADER ----------
function loadSpotifyEmbed(trackId) {
    const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`;
    const songUrl  = `https://open.spotify.com/track/${trackId}`;

    spotifyEmbed.innerHTML = `
        <iframe 
            src="${embedUrl}" 
            width="100%" 
            height="152" 
            frameBorder="0" 
            allowfullscreen="" 
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
            loading="lazy">
        </iframe>
        <div class="embed-footer">
            <a href="${songUrl}" target="_blank" rel="noopener" class="open-spotify-btn">
                 Buka di Spotify →
            </a>
        </div>
    `;
}

function showEmbedWarning() {
    spotifyEmbed.innerHTML = `
        <p class="embed-placeholder">
             Track ID belum diisi. Edit <code>data-track-id</code> di index.html
        </p>
    `;
}

// ---------- 5. PROGRESS RING ANIMATION ----------
function updateProgressRing(percent) {
    const offset = RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;
    progressFill.style.strokeDashoffset = offset;
}

function resetProgress() {
    progressPercent = 0;
    updateProgressRing(0);
    if (progressTimer) clearInterval(progressTimer);
}

// Simulasi progress berdasarkan durasi track (format "m:ss")
function startProgressSimulation(durationStr) {
    const totalSeconds = parseDuration(durationStr);
    if (totalSeconds <= 0) return;

    const tickInterval = 1000; // 1 detik
    progressTimer = setInterval(() => {
        progressPercent += (tickInterval / 1000) / totalSeconds * 100;

        if (progressPercent >= 100) {
            progressPercent = 100;
            clearInterval(progressTimer);
            // Auto-next saat lagu "selesai"
            setTimeout(() => btnNext.click(), 500);
        }

        updateProgressRing(progressPercent);
        updateTimeDisplay(progressPercent, totalSeconds);
    }, tickInterval);
}

function parseDuration(str) {
    const [m, s] = str.split(':').map(Number);
    return m * 60 + s;
}

function updateTimeDisplay(percent, totalSeconds) {
    const current = Math.floor((percent / 100) * totalSeconds);
    const curMin = Math.floor(current / 60);
    const curSec = String(current % 60).padStart(2, '0');
    const totMin = Math.floor(totalSeconds / 60);
    const totSec = String(totalSeconds % 60).padStart(2, '0');
    timeDisplay.textContent = `${curMin}:${curSec} / ${totMin}:${totSec}`;
}

// ---------- 6. BUTTON ACTIONS ----------
btnNext.addEventListener('click', () => {
    const active = document.querySelector('.track-item.active');
    const items  = Array.from(trackItems);
    const idx    = active ? items.indexOf(active) : -1;
    const next   = items[idx + 1] || items[0]; // loop ke awal
    playTrack(next);
});

btnMore.addEventListener('click', () => {
    // Ganti dengan URL album Spotify kamu
    const active = document.querySelector('.track-item.active');
    const trackId = active?.dataset.trackId;
    const url = trackId 
        ? `https://open.spotify.com/track/${trackId}`
        : 'https://open.spotify.com';
    window.open(url, '_blank');
});

// ---------- 7. KEYBOARD SHORTCUTS (bonus) ----------
document.addEventListener('keydown', (e) => {
    // Spasi → pause/resume vinyl
    if (e.code === 'Space') {
        e.preventDefault();
        const isPaused = vinylRecord.style.animationPlayState === 'paused';
        setVinylPlayState(isPaused ? 'running' : 'paused');
    }
    // Panah kanan → next track
    if (e.code === 'ArrowRight') {
        btnNext.click();
    }
});

// ---------- 8. INIT ----------
console.log('%c🎵 Songscip Ready', 'color:#c0392b; font-weight:bold; font-size:14px;');
console.log('Klik lagu untuk putar via Spotify Embed.');
console.log('Ganti data-track-id di index.html untuk lagu kamu sendiri.');