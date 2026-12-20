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
