KASIR WARUNG BARCODE - VERSI 1.0

FITUR
- Kasir dan keranjang belanja
- Pencarian barang berdasarkan nama atau barcode
- Scan barcode lewat kamera HP (browser yang mendukung BarcodeDetector)
- Bisa memakai scanner barcode USB/Bluetooth yang terbaca seperti keyboard
- Kelola barang, harga modal, harga jual, dan stok
- Stok otomatis berkurang setelah transaksi selesai
- Riwayat transaksi, laporan omzet, dan ekspor Excel dan CSV
- Cetak struk melalui menu cetak browser
- Cadangkan dan pulihkan data dalam file JSON
- Penyimpanan lokal di perangkat/browser, dapat digunakan offline setelah aplikasi dibuka pertama kali dan tersimpan

CARA MENJALANKAN DI ANDROID
1. Ekstrak file ZIP ini.
2. Unggah isi folder ke hosting HTTPS, misalnya GitHub Pages. Scan kamera memerlukan HTTPS (atau localhost) dan izin kamera.
3. Buka alamat aplikasi menggunakan Chrome di HP Android.
4. Pilih menu Chrome > Tambahkan ke layar utama / Install aplikasi.
5. Buka aplikasi, masuk ke menu Barang, lalu Tambah untuk memasukkan produk beserta barcode.
6. Masuk ke menu Kasir dan gunakan tombol Scan kamera. Alternatifnya, hubungkan scanner USB/Bluetooth, lalu fokuskan kolom pencarian dan scan barcode.

CATATAN PENTING
- Ini aplikasi lokal satu perangkat, tanpa sinkronisasi cloud. Data tersimpan pada browser/perangkat tempat aplikasi digunakan.
- Jangan hapus data browser atau uninstall aplikasi sebelum membuat cadangan JSON.
- Untuk memindahkan data ke perangkat lain: Cadangkan dari perangkat lama, lalu Pulihkan file JSON di perangkat baru.
- Pemindaian kamera menggunakan BarcodeDetector API. Dukungan format/browser dapat berbeda; scanner USB/Bluetooth menjadi alternatif.
- Uji pencetakan struk dan scanner pada perangkat yang akan dipakai sebelum operasional.


PEMBARUAN V3.1 - PEMBUKAAN LEBIH CEPAT
- App shell dan aset lokal menggunakan cache-first agar halaman langsung dibuka dari cache setelah pertama kali dimuat.
- Aplikasi tetap dapat dibuka offline setelah file berhasil tersimpan di cache.
- Data barang dan transaksi tetap menggunakan penyimpanan lokal yang sama; pembaruan ini tidak menghapus data.
- Catatan: layar splash bergambar ikon saat membuka aplikasi terpasang dibuat otomatis oleh Chrome/Android dari ikon aplikasi. PWA tidak menyediakan pengaturan resmi untuk menonaktifkannya sepenuhnya. Warna latarnya disamakan dengan latar aplikasi.


PEMBARUAN V3.2 - MENU HUTANG PELANGGAN
- Menu Hutang untuk menyimpan data pelanggan dan melihat total piutang serta tagihan yang belum lunas.
- Transaksi kasir dapat dipilih dengan metode pembayaran Hutang pelanggan dan wajib dikaitkan dengan pelanggan.
- Pelanggan dapat ditambahkan dari menu Hutang atau langsung saat proses pembayaran.
- Pembayaran hutang dapat dicatat sebagian atau lunas melalui Tunai, QRIS, atau Transfer bank. Pembayaran otomatis mengurangi tagihan paling lama terlebih dahulu.
- Detail pelanggan menampilkan daftar tagihan dan riwayat pembayaran.
- Data pelanggan dan riwayat pembayaran hutang ikut masuk ke file cadangan JSON.
- Data barang dan transaksi versi sebelumnya tetap kompatibel.


VERSI 3.3 - STOK & PEMBELIAN BARANG
- Menu Barang memiliki tombol Catat pembelian dan Riwayat pembelian.
- Saat pembelian dicatat, jumlah stok barang otomatis bertambah.
- Harga modal barang diperbarui mengikuti harga pembelian terbaru.
- Riwayat menyimpan barang, jumlah, harga modal, supplier, catatan, dan waktu pembelian.
- Data pembelian ikut tersimpan dalam backup dan dipulihkan dari backup.
- Peringatan stok menipis menggunakan batas 5 unit atau kurang.

PENTING: Sebelum memperbarui aplikasi, buat Cadangkan data dari menu Pengaturan. Data aplikasi tersimpan lokal pada perangkat ini. Jangan hapus data situs/browser atau uninstall aplikasi sebelum backup.


VERSI 3.5 - CADANGAN CLOUD SUPABASE
- Menu Pengaturan menyediakan login pemilik, backup cloud manual, dan pemulihan cadangan cloud terakhir.
- Setelah login, perubahan data yang disimpan melalui aplikasi dijadwalkan untuk dicadangkan otomatis saat internet tersedia.
- Penyimpanan lokal tetap aktif untuk penggunaan offline.
- Pastikan login dan backup cloud berhasil sebelum menghapus data situs atau mengganti perangkat.
- Library Supabase JS dimuat dari CDN saat fitur cloud digunakan; transaksi lokal tetap dapat dipakai offline.
- Konfigurasi project Supabase sudah disematkan sebagai URL dan Publishable Key. Jangan pernah menaruh Secret/service_role key di aplikasi.


Versi 3.6: sesi login pemilik Supabase dipulihkan otomatis saat aplikasi dibuka. Form login disembunyikan saat sesi masih aktif; logout tersedia secara manual. Penyimpanan lokal tetap digunakan saat offline.

Versi 3.7: tampilan status login pemilik dibuat jelas (SUDAH LOGIN / Belum login), email pemilik tampil saat login, tombol login disembunyikan saat sesi aktif, dan tombol Lihat/Sembunyikan untuk password pada formulir login. Sesi Supabase dipulihkan otomatis saat aplikasi dibuka ketika internet tersedia.


Versi 3.8: Reset data operasional dengan PIN 6-12 digit. Sebelum reset, aplikasi wajib berhasil membuat backup cloud dan mengunduh backup JSON lokal. Reset hanya mengosongkan transaksi, pembelian, pelanggan, dan pembayaran hutang; produk, barcode, harga, serta stok dipertahankan. Arsip cloud tidak dihapus. PIN disimpan sebagai hash SHA-256 di perangkat.
