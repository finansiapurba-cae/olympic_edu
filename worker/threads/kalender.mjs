// Kalender konten Threads: satu post setiap malam pukul 19.00 WIB. Dimuat ke jadwal lewat tombol di /threads-jadwal.
// Senin trik hitung, Selasa Inggris, Rabu Mandarin, Kamis sains, Jumat orang tua, Sabtu tantangan, Minggu jawabannya.
const POST = [
  ["2027-01-11", `Trik hitung: perkalian 9 dengan jari 🐝

1. Buka kesepuluh jarimu.
2. Untuk 9 × 4, lipat jari ke-4 dari kiri.
3. Jari di kiri lipatan ada 3. Di kanannya ada 6.
4. Jawabannya 36!

Sekarang coba 9 × 7. Jari ke berapa yang dilipat, dan berapa hasilnya?

#Matematika`],
  ["2027-01-12", `Make atau do? Dua kata ini sering tertukar.

make a cake = membuat kue
make a mistake = membuat kesalahan
do homework = mengerjakan PR
do the dishes = mencuci piring

Make sering dipakai kalau ada sesuatu yang dihasilkan. Do sering dipakai untuk tugas.

Isi titik-titiknya: We ___ a birthday card for Mom.

#BelajarBahasaInggris`],
  ["2027-01-13", `Tiga kata Mandarin yang bisa langsung dipakai hari ini:

你好 (nǐ hǎo) = halo
謝謝 (xièxie) = terima kasih
再見 (zàijiàn) = sampai jumpa

Ucapkan satu kata kepada orang di rumah. Mana yang paling mudah diingat?

#BelajarMandarin`],
  ["2027-01-14", `Kenapa es batu mengapung di air? 🧊

Saat membeku, air memuai. Beratnya tetap, tetapi ruang yang dipakai lebih besar. Jadi es lebih ringan daripada air dengan ukuran yang sama.

Coba di rumah: isi gelas plastik dengan air sampai setengah, tandai tinggi airnya, lalu masukkan ke freezer. Besok, lihat tandanya. Apa yang berubah?

#Sains`],
  ["2027-01-15", `Untuk Ayah dan Ibu: saat anak salah menjawab soal, coba tahan dulu kata "salah".

Tanyakan: "Bagaimana caramu mendapat jawaban itu?"

Sering kali anak menemukan sendiri kekeliruannya saat bercerita. Kalau tidak, kita jadi tahu langkah mana yang perlu dibantu.

Pertanyaan ini juga bagus saat jawabannya benar. Apa kalimat andalan Ayah dan Ibu saat menemani anak belajar?

#Parenting`],
  ["2027-01-16", `Tantangan keluarga akhir pekan 🧩

Di kandang ada 8 hewan, yaitu ayam dan kambing. Kalau semua kakinya dihitung, jumlahnya 22.

Ada berapa ayam dan berapa kambing?

Boleh pakai gambar, tabel, atau coba-coba. Tulis jawaban dan caramu. Pembahasannya besok malam!

#TekaTeki`],
  ["2027-01-17", `Pembahasan tantangan kemarin: 8 hewan, 22 kaki.

Misalkan semuanya ayam. Kakinya 8 × 2 = 16.
Masih kurang 22 - 16 = 6 kaki.
Setiap ayam yang diganti kambing menambah 2 kaki, jadi kambingnya 6 : 2 = 3.

Jawabannya: 5 ayam dan 3 kambing.
Cek: 5 × 2 + 3 × 4 = 10 + 12 = 22 ✅

Siapa yang memakai cara lain?

#TekaTeki`],
  ["2027-01-18", `Trik hitung: mengalikan dengan 11 🐝

11 × 23 = ?
1. Pisahkan angkanya: 2 _ 3
2. Jumlahkan: 2 + 3 = 5
3. Taruh di tengah: 253

Cara ini langsung jadi kalau jumlah kedua angkanya kurang dari 10.

Giliranmu: berapa 11 × 36?

#Matematika`],
  ["2027-01-19", `Ada huruf yang ditulis, tetapi tidak dibunyikan.

knee (lutut): huruf k diam
write (menulis): huruf w diam
climb (memanjat): huruf b diam
island (pulau): huruf s diam

Coba baca keempatnya dengan suara keras.

Sekarang tebak: huruf apa yang diam pada kata "lamb" (anak domba)?

#BelajarBahasaInggris`],
  ["2027-01-20", `Hafal sepuluh angka ini, dan kamu bisa menghitung sampai 99 dalam bahasa Mandarin.

一 yī 1
二 èr 2
三 sān 3
四 sì 4
五 wǔ 5
六 liù 6
七 qī 7
八 bā 8
九 jiǔ 9
十 shí 10

Sebelas = sepuluh satu = 十一
Dua puluh = dua sepuluh = 二十

Jadi, angka berapakah 十五?

#BelajarMandarin`],
  ["2027-01-21", `Kenapa bayanganmu kadang panjang, kadang pendek?

Pagi dan sore, matahari tampak rendah, jadi bayangan memanjang. Menjelang tengah hari matahari tinggi, jadi bayangan memendek.

Coba besok: berdiri di tempat yang sama pukul 8 pagi, 12 siang, dan 4 sore. Tandai ujung bayanganmu dengan kapur, lalu ukur.

Ingat, jangan menatap matahari langsung ya.

#Sains`],
  ["2027-01-22", `Untuk Ayah dan Ibu: belajar sebentar tetapi rutin biasanya lebih melekat daripada satu sesi panjang di akhir pekan.

Coba pola 10 menit:
• 2 menit mengulang yang kemarin
• 6 menit soal baru
• 2 menit anak menjelaskan satu soal dengan kata-katanya sendiri

Berhenti selagi masih semangat juga tidak apa-apa. Jam berapa waktu belajar yang paling pas di rumah?

#Parenting`],
  ["2027-01-23", `Tantangan keluarga akhir pekan 🧩

Pakai angka 1, 2, 3, dan 4, masing-masing tepat satu kali. Kamu boleh memakai +, -, ×, :, dan tanda kurung.

Buat hasilnya menjadi 24.

Ada lebih dari satu cara. Siapa di rumah yang menemukan paling banyak? Jawabannya besok malam!

#TekaTeki`],
  ["2027-01-24", `Pembahasan tantangan kemarin: membuat 24 dari 1, 2, 3, dan 4.

Cara pertama: 1 × 2 × 3 × 4 = 24
Cara kedua: (1 + 2 + 3) × 4 = 24

Tips: cari dulu pasangan perkalian yang hasilnya 24, misalnya 6 × 4. Lalu pikirkan cara membuat angka 6 dari sisanya.

Ada cara lain yang kamu temukan? Tulis di balasan.

#TekaTeki`],
  ["2027-01-25", `Trik hitung: habis dibagi 3 atau tidak? 🐝

Jumlahkan semua angkanya. Kalau jumlahnya habis dibagi 3, bilangannya juga habis dibagi 3.

Contoh: 471
4 + 7 + 1 = 12, dan 12 habis dibagi 3.
Jadi 471 habis dibagi 3. Hasilnya 157.

Mana yang habis dibagi 3: 528 atau 713?

#Matematika`],
  ["2027-01-26", `Fun dan funny mirip, tetapi artinya berbeda.

fun = menyenangkan
The trip was fun. (Jalan-jalannya menyenangkan.)

funny = lucu, membuat tertawa
The clown was funny. (Badutnya lucu.)

Pilih yang tepat: My brother told a ___ joke, and we all laughed.

#BelajarBahasaInggris`],
  ["2027-01-27", `Dalam bahasa Mandarin, kakak dan adik punya sebutan berbeda untuk laki-laki dan perempuan.

哥哥 (gēge) = kakak laki-laki
姐姐 (jiějie) = kakak perempuan
弟弟 (dìdi) = adik laki-laki
妹妹 (mèimei) = adik perempuan

Tambah dua lagi: 爸爸 (bàba) = ayah, 媽媽 (māma) = ibu.

Kamu punya 哥哥, 姐姐, 弟弟, atau 妹妹?

#BelajarMandarin`],
  ["2027-01-28", `Percobaan 3 menit: menghitung denyut jantung ❤️

1. Duduk tenang. Raba denyut di pergelangan tangan.
2. Hitung selama 30 detik, lalu kalikan 2.
3. Lompat di tempat selama 1 menit, lalu hitung lagi.

Hasilnya naik, karena otot yang bekerja perlu lebih banyak oksigen dan jantung memompa darah lebih cepat.

Lakukan saat badan sehat, ya. Berapa selisih denyutmu?

#Sains`],
  ["2027-01-29", `Untuk Ayah dan Ibu: banyak anak bisa berhitung, tetapi bingung saat bertemu soal cerita.

Sebelum menghitung, ajak anak menjawab tiga hal:
1. Apa yang sudah diketahui?
2. Apa yang ditanyakan?
3. Bagaimana gambarnya?

Gambar kotak atau garis sederhana sudah cukup. Setelah itu, memilih tambah, kurang, kali, atau bagi biasanya jadi lebih mudah.

#Parenting`],
  ["2027-01-30", `Tantangan keluarga akhir pekan 🧩

Kamu punya dua ember tanpa garis ukuran. Satu berisi tepat 3 liter, satu lagi tepat 5 liter. Airnya boleh diambil sebanyak yang kamu mau.

Bagaimana cara mendapatkan tepat 4 liter?

Coba sungguhan di halaman, lalu pakai airnya untuk menyiram tanaman. Jawabannya besok malam!

#TekaTeki`],
  ["2027-01-31", `Pembahasan tantangan kemarin: 4 liter dari ember 3 dan 5 liter.

1. Isi penuh ember 5 liter.
2. Tuang ke ember 3 liter sampai penuh. Sisa 2 liter.
3. Kosongkan ember 3 liter, lalu masukkan yang 2 liter tadi.
4. Isi lagi ember 5 liter sampai penuh.
5. Tuang ke ember 3 liter. Ember itu hanya muat 1 liter lagi.

Di ember besar tersisa 5 - 1 = 4 liter ✅

#TekaTeki`],
  ["2027-02-01", `Trik hitung: persen boleh ditukar 🐝

8% dari 50 terasa sulit? Tukar saja: 50% dari 8.
Setengah dari 8 adalah 4. Jadi 8% dari 50 juga 4.

Kenapa bisa? Keduanya sama-sama 8 × 50 : 100.

Coba yang ini: berapa 4% dari 75?

#Matematika`],
  ["2027-02-02", `Many atau much? Dua-duanya berarti "banyak".

many: untuk benda yang bisa dihitung satu per satu
many apples, many friends

much: untuk yang tidak dihitung satu per satu
much water, much time

Isi titik-titiknya:
1. How ___ books do you have?
2. How ___ milk do you need?

#BelajarBahasaInggris`],
  ["2027-02-03", `Sabtu ini Tahun Baru Imlek! Ini tiga ucapan dalam bahasa Mandarin:

新年快樂 (xīnnián kuàilè) = selamat tahun baru
恭喜發財 (gōngxǐ fācái) = semoga makmur
萬事如意 (wànshì rúyì) = semoga semua berjalan sesuai harapan

Tahun ini tahun Kambing: 羊 (yáng).

Ucapan mana yang akan kamu pakai hari Sabtu?

#Imlek`],
  ["2027-02-04", `Pegang sendok logam dan sendok kayu yang sudah lama ada di ruangan yang sama. Mana yang terasa lebih dingin?

Sendok logam! Padahal suhu keduanya sama.

Logam menghantarkan panas lebih cepat. Panas dari tanganmu cepat berpindah ke logam, jadi tanganmu terasa dingin. Kayu menghantarkan panas lebih lambat.

Benda apa lagi di rumah yang terasa dingin saat dipegang?

#Sains`],
  ["2027-02-05", `Untuk Ayah dan Ibu yang mencari latihan untuk anak SD kelas 1-6:

Di Olympic Edu, topik pertama Matematika, Bahasa Inggris, Mandarin, dan Sains gratis di setiap kelas. Anak bisa langsung mencoba tanpa membuat akun. Progresnya tersimpan di browser yang dipakai.

Mulai dari satu pelajaran pendek malam ini: olympic-edu.pucciedu21.workers.dev

Setelah mencoba, ceritakan bagian yang paling disukai anak, ya.

#OlympicEdu`],
  ["2027-02-06", `Selamat Tahun Baru Imlek! 新年快樂! 🐐

Tantangan hari ini: shio berulang setiap 12 tahun, dan shio tahun 2027 adalah Kambing.

Tahun berapa saja yang bershio Kambing antara tahun 2000 dan 2050?

Bonus: shio apa tahun kelahiranmu? Jawabannya besok malam!

#Imlek`],
  ["2027-02-07", `Pembahasan tantangan kemarin: tahun Kambing antara 2000 dan 2050.

Mulai dari 2027, lalu melompat 12 tahun.
Mundur: 2015, 2003
Maju: 2039 (berikutnya 2051, sudah lewat)

Jawabannya: 2003, 2015, 2027, dan 2039.

Ini namanya pola bilangan dengan beda tetap. Latihan pola lainnya ada di olympic-edu.pucciedu21.workers.dev

#TekaTeki`],
];

export const KALENDER = POST.map(([tanggal, teks]) => ({ id: `kalender-${tanggal}`, teks, waktu: `${tanggal}T12:00:00.000Z` }));
