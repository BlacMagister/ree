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

Paket ini tersedia untuk pengembangan berikutnya. Prototipe web masih berjalan mandiri tanpa server atau akun Supabase.

## Benteng Senja v0.3

Arwah mengejar, kelelawar bergerak cepat, golem memiliki HP tinggi dan penyihir menandai sasaran di tanah. Setiap tiga lantai, hadapi Raja Bara, Ratu Es atau Titan. Keluar dari lingkaran merah sebelum serangan jatuh. Genangan memperlambat langkah.

Buka **Status** untuk menjeda arena dan melihat statistik. Tiap 100 XP atau satu kristal boss memberi satu poin skill. Pilih Tebas (+1 DMG), Nova (+3 DMG), atau Vitalitas (+25 HP saat ini dan maksimum). Tiap level juga memberi +1 DMG dasar.

Ramuan memulihkan hingga 30 HP, pedang memberi +1 DMG dan zirah memberi +2 DEF hingga 20 DEF. Dekati item untuk mengambilnya. Sisa drop dikumpulkan saat naik tangga. Progres berlaku selama satu permainan dan direset saat mulai ulang atau memuat ulang halaman.

Pilih Pedang (damage fisik), Tombak (jangkauan) atau Tongkat (Nova) di Status. Ketiganya berbagi tingkat. T1–15 mengikuti lantai dari Bronze hingga Diamond++. T16–20 masing-masing memerlukan satu segel tambahan serta nomor lantai yang sesuai. Petunjuk ada di daftar tingkat. Cincin memberi +2 DMG Nova dan sepatu memberi +5 kecepatan hingga +40. Bonus pedang dibatasi +10.

Enam arena berotasi mulai Benteng, Rawa, Kaldera, Gletser, Senja hingga Astral.
