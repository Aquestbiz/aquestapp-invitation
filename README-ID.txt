AQUEST INVITATION — PWA CUSTOMER APP
===================================

ISI PAKET
- index.html, style.css, app.js : aplikasi pelanggan dan editor visual
- manifest.webmanifest, sw.js, icons/ : dukungan installable PWA
- invite.html, public.js : halaman undangan publik
- vercel.json : rewrite URL /u/slug
- database.rules.json, storage.rules : contoh aturan keamanan (periksa sebelum deploy)

FIREBASE YANG DIPAKAI
Project: undangan-web-e7a4f
Auth domain: undangan-web-e7a4f.firebaseapp.com
Website Authorized Domain yang perlu ditambahkan:
aquestapp-invitation.vercel.app
Realtime Database:
https://undangan-web-e7a4f-default-rtdb.asia-southeast1.firebasedatabase.app

CARA DEPLOY KE VERCEL
1. Ekstrak ZIP.
2. Upload seluruh isi folder AQUEST_INVITATION_Visual_Editor ke repository/project Vercel.
3. Deploy. Pastikan vercel.json, manifest.webmanifest, sw.js, folder icons, invite.html, dan public.js ikut terunggah.
4. Firebase Console > Authentication > Settings > Authorized domains:
   tambahkan aquestapp-invitation.vercel.app
5. Authentication > Sign-in method: aktifkan Google.
6. Pastikan Realtime Database dan Firebase Storage aktif.
7. Buka https://aquestapp-invitation.vercel.app melalui HTTPS.
8. Di Android Chrome, pilih tombol Pasang aplikasi jika tersedia, atau menu browser > Tambahkan ke layar utama.

ALUR AKSES VERIFIED
- Pelanggan login dengan Google.
- Sistem membaca users/{UID}/access/paid.
- Hanya jika nilainya boolean true, editor dibuka.
- Admin mengaktifkan akses setelah pembayaran benar-benar diverifikasi:
  users/UID_PELANGGAN/access/paid = true
- Pelanggan tidak dapat mengaktifkan status paid sendiri melalui antarmuka.

EDITOR DAN UNDANGAN
- Pilih salah satu dari 4 tema.
- Isi data mempelai, acara, cerita, hadiah, RSVP dan slug.
- Foto utama dapat diunggah ke Firebase Storage.
- Simpan draft dan terbitkan.
- Link publik: https://aquestapp-invitation.vercel.app/u/slug

BATASAN VERSI INI
- Ini adalah PWA installable, bukan APK Play Store.
- PWA dapat menyimpan app shell untuk membuka antarmuka, tetapi login, Firebase, upload, dan penyimpanan membutuhkan koneksi internet.
- Pembayaran QRIS otomatis, payment gateway, dashboard admin khusus, galeri multi-foto, dan pencatatan RSVP ke database belum disertakan. Status paid masih diaktifkan manual oleh admin melalui Firebase Console.
- Jangan menganggap deploy atau integrasi live sudah diuji; deploy ke Vercel dan uji Firebase harus dilakukan pada akun pemilik proyek.
- Jangan menimpa database rules produksi sebelum backup dan pengujian. Sesuaikan rules dengan struktur database aktual.
- Jangan memasukkan service-account private key atau secret payment gateway ke file frontend.
