renderNavbar();

const artikel = [

{

id:1,

judul:"Kapan Waktu yang Tepat untuk Ganti Oli Mesin Motor?",

kategori:"Tune Up",

tanggal:"12 Mei 2025",

gambar:"img/artikel/oli-ganti.jpg",

isi:`Oli mesin merupakan komponen penting yang menjaga gesekan antar komponen mesin.

Idealnya oli diganti setiap 2.000-3.000 km atau 2 bulan sekali tergantung pemakaian.

Jika motor sering digunakan perjalanan jauh, interval penggantian bisa lebih cepat.

Menggunakan oli yang masih layak akan membuat mesin lebih halus, hemat BBM, dan memperpanjang umur mesin.`

},

{

id:2,

judul:"5 Modifikasi Ringan Buat Motor Matic Makin Responsif",

kategori:"Performa",

tanggal:"8 Mei 2025",

gambar:"img/artikel/modif-matic.jpg",

isi:`Motor matic dapat ditingkatkan performanya tanpa harus mengganti mesin.

Beberapa modifikasi yang sering dilakukan adalah mengganti roller CVT, filter udara, knalpot racing, dan menggunakan oli berkualitas.

Pastikan modifikasi tetap sesuai kebutuhan harian agar tetap nyaman digunakan.`

},

{

id:3,

judul:"Aki Motor Sering Tekor? Ini Penyebab dan Cara Mengatasinya",

kategori:"Listrik",

tanggal:"3 Mei 2025",

gambar:"img/artikel/aki-tekor.jpg",

isi:`Aki tekor biasanya disebabkan usia aki, kiprok rusak, atau motor jarang dipakai.

Periksa tegangan aki secara berkala dan pastikan sistem pengisian bekerja normal.

Gunakan aki original agar umur pemakaian lebih panjang.`

}

];

const id=Number(new URLSearchParams(location.search).get("id"));

const data=artikel.find(a=>a.id===id);

document.getElementById("artikel-img").src=data.gambar;

document.getElementById("artikel-judul").innerHTML=data.judul;

document.getElementById("artikel-kategori").innerHTML=data.kategori;

document.getElementById("artikel-tanggal").innerHTML=data.tanggal;

document.getElementById("artikel-isi").innerHTML=data.isi;