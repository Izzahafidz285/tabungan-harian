# Tabungan Harian (Android PWA)

Aplikasi sederhana untuk mencatat pendapatan harian, potongan bensin & makan, serta memantau total tabungan dan target bulanan.

## Fitur
- **Catat Cepat 1-Tap**: Tombol cepat untuk nominal umum (`150rb`, `175rb`, `200rb`, bensin `25rb`/`30rb`, makan `10rb`/`15rb`/`20rb`) plus input manual.
- **Hitung Otomatis**: Langsung menampilkan sisa bersih yang masuk ke tabungan sebelum disimpan.
- **Target & Progress**: Pantau progres tabungan terhadap target (bisa diubah di menu Pengaturan ⚙️).
- **Tarik Saldo**: Catat penarikan tabungan jika ada kebutuhan mendadak.
- **Offline & Backup**: Data tersimpan otomatis di HP (`localStorage`) dan bisa di-export/import ke file `.json`.

## Cara Pakai di Android
Karena aplikasi ini dibuat sebagai **PWA (Progressive Web App)**, Anda bisa langsung menginstallnya di HP Android tanpa perlu Android Studio:

1. **Hosting gratis** folder ini (misalnya upload ke GitHub Pages, Netlify, atau Vercel) **atau** jalankan lewat server lokal di jaringan Wi-Fi yang sama.
2. Buka link-nya di **Google Chrome** di HP Android Anda.
3. Ketuk menu titik tiga (`⋮`) di pojok kanan atas Chrome → pilih **"Tambahkan ke Layar Utama"** (*Add to Home screen*) atau **"Instal aplikasi"**.
4. Ikon **Tabungan** akan muncul di layar HP Anda dan bisa dibuka layaknya aplikasi Android biasa (bahkan saat offline).
