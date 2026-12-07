/* ====== Pengaturan ====== */
var TANGGAL_ACARA = new Date('2026-12-11T10:00:00+07:00');
var VOLUME_MUSIK = 0.7;
var DETIK_SLIDE = 4;
var DETIK_LATAR = 5;

/* ====== Nama tamu dari URL ====== */
var parameterNama = new URLSearchParams(location.search);
var namaTamu = (parameterNama.get('nama') || parameterNama.get('to') || '').trim();
var elemenNamaTamu = document.getElementById('namaTamu');
if (namaTamu && elemenNamaTamu) elemenNamaTamu.textContent = namaTamu;

/* ===== Musik & tombol buka undangan ===== */
var musik = document.getElementById('musik');
var btnMusik = document.getElementById('btnMusik');
var btnBuka = document.getElementById('btnBuka');
var cover = document.getElementById('cover');

function ikonMusik() {
    if (!musik || !btnMusik) return;
    btnMusik.classList.toggle('main', !musik.paused);
    btnMusik.setAttribute('aria-label', musik.paused ? 'Putar musik' : 'Jeda musik');
}

if (musik && btnMusik) {
    musik.addEventListener('play', ikonMusik);
    musik.addEventListener('pause', ikonMusik);

    btnMusik.addEventListener('click', function () {
        if (musik.paused) {
            musik.play().catch(ikonMusik);
        } else {
            musik.pause();
        }
    });
}

if (btnBuka) {
    btnBuka.addEventListener('click', function () {
        if (cover) cover.classList.add('buka');
        document.body.classList.remove('terkunci');
        if (btnMusik) btnMusik.classList.add('tampil');
        if (musik) {
            musik.volume = VOLUME_MUSIK;
            musik.play().catch(ikonMusik);
        }
    });
}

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
            navigator.clipboard.writeText(teks).then(selesai, function () {
                cadangan(teks, selesai);
            });
        } else {
            cadangan(teks, selesai);
        }
    }

    function cadangan(teks, selesai) {
        var t = document.createElement('textarea');
        t.value = teks;
        t.style.position = 'fixed';
        t.style.opacity = '0';
        document.body.appendChild(t);
        t.select();
        try {
            document.execCommand('copy');
            selesai();
        } catch (e) {
            console.error('Gagal menyalin nomor rekening.', e);
        }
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

    if (titik.length) titik[0].classList.add('aktif');
    slider.querySelector('.prev').addEventListener('click', function () { pindah(now - 1); mulai(); });
    slider.querySelector('.next').addEventListener('click', function () { pindah(now + 1); mulai(); });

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

/* ===== Ucapan & doa melalui WhatsApp ===== */
(function () {
    var inputNama = document.getElementById('namaPengirim');
    var inputUcapan = document.getElementById('isiUcapan');
    var tombol = document.getElementById('btnUcapan');
    var NOMOR_WA_TUJUAN = '6285602694250';

    if (!inputNama || !inputUcapan || !tombol) return;

    if (namaTamu) {
        inputNama.value = namaTamu;
        inputNama.readOnly = true;
        inputNama.placeholder = 'Nama sesuai undangan';
    }

    if (!inputUcapan.value.trim()) {
        inputUcapan.value =
            'Selamat berbahagia Dovan & Delita! ' +
            'Semoga Tuhan senantiasa memberkati rumah tangga kalian, ' +
            'memberikan kebahagiaan, kasih, kesetiaan, dan keharmonisan ' +
            'sepanjang hidup. Amin. \uD83D\uDE4F';
    }

    tombol.addEventListener('click', function () {
        var pengirim = (namaTamu || inputNama.value || '').trim();
        var ucapan = inputUcapan.value.trim();

        if (!pengirim) {
            alert('Nama belum tersedia. Silakan isi nama terlebih dahulu.');
            inputNama.focus();
            return;
        }

        if (!ucapan) {
            alert('Silakan isi ucapan dan doa terlebih dahulu.');
            inputUcapan.focus();
            return;
        }

        var pesan =
            'Shalom!\n\n' +
            'Saya, ' + pengirim +
            ', ingin menyampaikan ucapan dan doa untuk Dovan & Delita:\n\n' +
            ucapan +
            '\n\nSalam hangat dan doa terbaik. \uD83D\uDE4F';
        var linkWA =
            'https://wa.me/' +
            NOMOR_WA_TUJUAN +
            '?text=' +
            encodeURIComponent(pesan);

        window.open(linkWA, '_blank');
    });
})();
