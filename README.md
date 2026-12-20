# ree · Dungeon Tower

Game arena pixel art. Gunakan WASD atau tombol panah untuk bergerak dan tahan Spasi untuk menyerang. Kalahkan semua penjaga lalu naik tangga di tengah atas untuk memulihkan 25 HP. Tekan P untuk jeda atau R setelah kalah. Tombol layar tersedia di perangkat sentuh.
Pada layar sentuh, geser jari di tombol arah sambil menahan Tebas. Nova (E) menyerang area sekitar setiap 5 detik. Setiap 100 XP meningkatkan daya tebas. Boss muncul tiap 3 lantai.

Gunakan Node.js 24 dan jalankan `npm ci`, lalu `npm run dev`. Buka alamat lokal yang ditampilkan Vite.

GitHub Actions menjalankan `npm test` dan `npm run build` setiap push dan pull request. Build lokal tersedia di `dist/`.

Remotion tersedia untuk produksi video terpisah. Blender dapat mengekspor aset ke GLB. Build web saat ini tidak memerlukan Blender, Rust, C++ atau Unreal Engine.

## Perangkat pengembangan

- Rapier 3D (WASM) untuk fisika, Yuka untuk AI, Howler untuk audio dan GSAP untuk animasi.
- Zustand untuk data sesi dan Dexie untuk penyimpanan lokal di IndexedDB.
- Supabase JS untuk layanan daring. Gunakan hanya kunci publik di klien.
- Colyseus SDK untuk klien, Core dan WebSocket Transport untuk server, Schema untuk sinkronisasi data.
- Electron untuk desktop. Setelah `npm ci`, jalankan `npx install-electron` untuk mengunduh runtime platform lokal.

Paket ini tersedia untuk pengembangan berikutnya. Game web masih berjalan mandiri tanpa server atau akun Supabase.

## Benteng Senja v0.4

Arwah mengejar, kelelawar bergerak cepat, golem memiliki HP tinggi dan penyihir menandai sasaran di tanah. Setiap tiga lantai, hadapi Raja Bara, Ratu Es atau Titan. Keluar dari lingkaran merah sebelum serangan jatuh. Genangan memperlambat langkah.

Buka **Tas** (I) untuk menjeda arena. Pilih Status (C) untuk statistik atau Skill (K) untuk peningkatan. Tiap 100 XP atau satu kristal boss memberi satu poin skill. Pilih Tebas (+1 DMG), Nova (+3 DMG), atau Vitalitas (+25 HP saat ini dan maksimum). Tiap level juga memberi +1 DMG dasar.

Ramuan memulihkan hingga 30 HP, pedang memberi +1 DMG dan zirah memberi +2 DEF hingga 20 DEF. Item otomatis masuk ke tas. Pakai ramuan lewat Tas atau Q. Saat terkena serangan atau memperoleh ramuan dengan HP 35% ke bawah, satu ramuan otomatis digunakan.

Pilih Pedang (damage fisik), Tombak (jangkauan) atau Tongkat (Nova) di Tas. Ketiganya berbagi tingkat. T1–15 mengikuti lantai dari Bronze hingga Diamond++. T16–20 masing-masing memerlukan satu segel tambahan serta nomor lantai yang sesuai. Petunjuk ada di daftar tingkat. Cincin memberi +2 DMG Nova dan sepatu memberi +5 kecepatan hingga +40. Bonus pedang dibatasi +10.

Enam arena berotasi mulai Benteng, Rawa, Kaldera, Gletser, Senja hingga Astral.

Permainan tersimpan otomatis di browser ini. Saat memuat ulang di tengah pertarungan, tekan **Lanjut**. Kalah atau mengonfirmasi mulai ulang dari Status menghapus progres permainan tersebut. Gunakan tombol suara di bawah panel untuk mengaktifkan atau mematikan efek audio.

## F1 · Pertarungan

Tekan Shift atau tombol Dash sambil mengarahkan gerak untuk menghindar. Tanpa arah, karakter melesat ke arah hadap. Invulnerabilitas berlangsung 0,2 detik dan Dash siap lagi setelah 1,2 detik.

Target HP saat memasuki lantai memakai daya tebas dasar Pedang, termasuk level, skill dan perlengkapan. Musuh biasa memerlukan 2–4 tebasan dan boss 18–22 sebelum bonus. Kombo berakhir setelah 2,5 detik tanpa hit, memberikan hingga 25% bonus damage dan 5 XP per kill. Kritis memiliki peluang 10% dan pengali 2×.

Tombol suara di Tas mengatur musik zona dan efek. Pengaturan pengurangan gerak perangkat menonaktifkan guncangan serta pecahan. Progres memakai benteng-senja.run.v2. Simpanan v1 tidak dimuat dan tidak dihapus.

## V1 · Render dan gambar uji

Latar statis disimpan untuk satu lantai aktif. Atlas karakter, senjata, huruf bitmap dan cahaya dibuat lokal dari data teks. Partikel memakai 96 slot. Kanvas tetap 480×270 dan memakai kelipatan piksel utuh pada ukuran layar yang memadai. Pada layar kecil, arena menyesuaikan ruang yang tersedia.

Untuk menjalankan `npm run shots`, siapkan Node.js 24, `npm ci`, Python 3 dengan paket Playwright dan Chromium (`python3 -m pip install playwright`, lalu `python3 -m playwright install chromium` bila Chromium sistem tidak tersedia). Skrip memuat build lokal dengan profil browser sementara, memblokir permintaan luar, dan menulis hasil ke [screenshots](screenshots/). Data uji tidak memengaruhi progres pemain. Penghitung operasi kanvas selama 12 frame dipakai untuk membandingkan cache, bukan mengukur FPS perangkat.
