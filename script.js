/* ====== PENGATURAN: ubah bagian ini ====== */
var TANGGAL_ACARA = new Date('2026-12-11T10:00:00+07:00'); // WIB
var VOLUME_MUSIK = 0.7;         // 0 sampai 1
var DETIK_SLIDE = 4;            // jeda antar foto galeri (detik)
var DETIK_LATAR = 5;            // jeda antar foto latar mempelai (detik)
/* ========================================= */

// Nama tamu dari tautan, contoh: index.html?to=Budi+Santoso
try {
    var to = new URLSearchParams(location.search).get('to');
    if (to) document.getElementById('namaTamu').textContent = to;
} catch (e) { }

/* ===== Musik & tombol buka undangan ===== */
var musik = document.getElementById('musik');
var btnMusik = document.getElementById('btnMusik');

function ikonMusik() {
    btnMusik.classList.toggle('main', !musik.paused);
    btnMusik.setAttribute('aria-label', musik.paused ? 'Putar musik' : 'Jeda musik');
}
musik.addEventListener('play', ikonMusik);
musik.addEventListener('pause', ikonMusik);

btnMusik.addEventListener('click', function () {
    if (musik.paused) { musik.play(); } else { musik.pause(); }
});

document.getElementById('btnBuka').addEventListener('click', function () {
    document.getElementById('cover').classList.add('buka');
    document.body.classList.remove('terkunci');
    btnMusik.classList.add('tampil');
    musik.volume = VOLUME_MUSIK;
    musik.play().catch(ikonMusik);
});

/* ===== Hitung mundur ===== */
function hitung() {
    var sisa = Math.max(0, TANGGAL_ACARA - new Date());
    document.getElementById('h').textContent = Math.floor(sisa / 864e5);
    document.getElementById('j').textContent = Math.floor(sisa % 864e5 / 36e5);
    document.getElementById('m').textContent = Math.floor(sisa % 36e5 / 6e4);
    document.getElementById('d').textContent = Math.floor(sisa % 6e4 / 1e3);
}
hitung();
setInterval(hitung, 1000);

/* ===== Salin nomor rekening ===== */
(function () {
    var tombol = document.querySelectorAll('.salin');
    function salinTeks(teks, selesai) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(teks).then(selesai, function () { cadangan(teks, selesai); });
        } else { cadangan(teks, selesai); }
    }
    function cadangan(teks, selesai) {
        var t = document.createElement('textarea');
        t.value = teks; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); selesai(); } catch (e) { }
        document.body.removeChild(t);
    }
    for (var i = 0; i < tombol.length; i++) {
        (function (btn) {
            btn.addEventListener('click', function () {
                salinTeks(btn.getAttribute('data-nomor'), function () {
                    var awal = btn.textContent;
                    btn.textContent = 'Tersalin \u2713';
                    setTimeout(function () { btn.textContent = awal; }, 2000);
                });
            });
        })(tombol[i]);
    }
})();

/* ===== Slideshow galeri ===== */
(function () {
    var slider = document.getElementById('slider');
    var slides = slider.querySelectorAll('.slide');
    var wadahTitik = document.getElementById('titik');
    var now = 0, timer;
    var titik = [];

    for (var i = 0; i < slides.length; i++) {
        (function (n) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Foto ' + (n + 1));
            b.addEventListener('click', function () { pindah(n); mulai(); });
            wadahTitik.appendChild(b);
            titik.push(b);
        })(i);
    }

    function pindah(n) {
        n = (n + slides.length) % slides.length;
        if (n === now) return;
        var lama = slides[now];
        lama.classList.remove('aktif');
        lama.classList.add('keluar');
        setTimeout(function () { lama.classList.remove('keluar'); }, 900);
        slides[n].classList.remove('keluar');
        slides[n].classList.add('aktif');
        titik[now].classList.remove('aktif');
        titik[n].classList.add('aktif');
        now = n;
    }
    function mulai() {
        clearInterval(timer);
        if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
        timer = setInterval(function () { pindah(now + 1); }, DETIK_SLIDE * 1000);
    }
    titik[0].classList.add('aktif');
    slider.querySelector('.prev').addEventListener('click', function () { pindah(now - 1); mulai(); });
    slider.querySelector('.next').addEventListener('click', function () { pindah(now + 1); mulai(); });

    // geser dengan jari
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) { pindah(now + (dx < 0 ? 1 : -1)); mulai(); }
        x0 = null;
    });
    mulai();
})();

/* ===== Animasi muncul saat di-scroll ===== */
(function () {
    var el = document.querySelectorAll('.muncul');
    if (!('IntersectionObserver' in window)) {
        for (var i = 0; i < el.length; i++) el[i].classList.add('tampil');
        return;
    }
    var io = new IntersectionObserver(function (list) {
        list.forEach(function (it) {
            if (it.isIntersecting) { it.target.classList.add('tampil'); io.unobserve(it.target); }
        });
    }, { threshold: 0.15 });
    el.forEach(function (e) { io.observe(e); });
})();

/* ===== Latar foto bergantian di bagian mempelai ===== */
(function () {
    var foto = document.querySelectorAll('#latarMempelai img');
    if (foto.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var i = 0;
    setInterval(function () {
        foto[i].classList.remove('aktif');
        i = (i + 1) % foto.length;
        foto[i].classList.add('aktif');
    }, DETIK_LATAR * 1000);
})();