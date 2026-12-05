# Pusat Data PPKI — mobile web app

Aplikasi mudah alih yang membaca dan mengemas kini empat tab Google Sheets: `Murid`, `Kelas`, `Guru`, dan `Dokumen`. **Data tidak dipaparkan kepada umum.** Setiap permintaan data disahkan di bahagian server terhadap alamat e-mel akaun Google semasa yang tersenarai dalam `Guru.EmailGuru`.

## Persediaan Google Sheets

Pastikan spreadsheet mempunyai tab bernama tepat seperti di atas dan baris pertama mengandungi tajuk lajur:

- `Murid`: `MuridID, NoIC, Jantina, TarikhLahir, KelasID, NamaBapa, NamaIbu, NoTelefon, Alamat`
- `Kelas`: `KelasID, GuruKelas`
- `Guru`: `GuruID, Jawatan, EmailGuru`
- `Dokumen`: `DokumenID, MuridID, JenisDokumen, NamaFail, TarikhUpload, UploadOleh`

Isi `EmailGuru` dengan alamat Google sebenar setiap guru yang dibenarkan. Akaun tanpa e-mel padanan ditolak. Jangan letakkan maklumat sulit dalam `EmailGuru` atau dedahkan spreadsheet secara awam. Jika data peribadi sebenar digunakan, kongsi spreadsheet hanya dengan akaun yang memerlukannya.

## Deploy sebagai Google Apps Script web app

1. Buka [script.google.com](https://script.google.com) menggunakan akaun pemilik spreadsheet dan cipta projek baharu.
2. Salin kandungan `apps-script/Code.gs` ke fail `Code.gs`; tambah fail HTML bernama `Index` dan salin `apps-script/Index.html` ke dalamnya.
3. Semak ID spreadsheet dalam `SPREADSHEET_ID` di `Code.gs`.
4. Jalankan deployment sebagai **user accessing the web app** (pengguna yang mengakses) dan hadkan akses kepada akaun Google yang berkenaan atau organisasi sekolah. Jangan pilih akses awam/anonymous.
5. Setiap guru perlu mempunyai akses Google Sheets yang diperlukan dan meluluskan kebenaran Apps Script pada kali pertama. Uji menggunakan akaun guru yang e-melnya tersenarai di tab `Guru` dan akaun yang tidak tersenarai.
6. Buka URL web app pada telefon. Tambah ke skrin utama melalui menu pelayar jika mahu akses seperti aplikasi.

> Nota: Ini ialah antara muka web mudah alih yang selamat melalui Google Apps Script, bukan PWA penuh dengan service worker/offline cache. Cache offline sengaja tidak digunakan kerana data ini hanya untuk guru yang dibenarkan. Jangan deploy salinan statik `index.html` sebagai aplikasi awam; ia tidak mempunyai lapisan pengesahan server.

## Ciri dan had

- Guru dibenarkan boleh melihat semua empat tab dan mencari rekod.
- Guru boleh menambah dan mengemas kini rekod; ID unik tidak boleh ditukar selepas rekod diwujudkan.
- Pemadaman tidak disediakan untuk mengurangkan risiko kehilangan data.
- Nilai dimasukkan sebagai teks dan aksara formula spreadsheet ditangani sebagai teks.
- Fail dokumen dipaparkan sebagai nama/laluan sahaja. Tetapkan kebenaran Drive secara berasingan; jangan jadikan folder dokumen awam.
