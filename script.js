// ===== 1. VARIABEL DAN ARRAY =====
const KUNCI = "pesananKatering";   // nama penyimpanan di localStorage
const MIN_PORSI = 5;               // tipe data number
let daftarPaket = [];              // diisi dari file JSON
let kategoriAktif = "kotak";
let daftarPesanan = JSON.parse(localStorage.getItem(KUNCI)) || [];

// ===== 2. FUNGSI BANTUAN =====
function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// Perulangan mencari paket. break menghentikan perulangan jika sudah ketemu.
function cariPaket(id) {
  let hasil = null;
  for (let i = 0; i < daftarPaket.length; i++) {
    if (daftarPaket[i].id === id) {
      hasil = daftarPaket[i];
      break;
    }
  }
  return hasil;
}

// Tanggal paling cepat adalah 2 hari dari sekarang, format YYYY-MM-DD
function tanggalMinimal() {
  const t = new Date();
  t.setDate(t.getDate() + 2);
  const bulan = String(t.getMonth() + 1).padStart(2, "0");
  const hari = String(t.getDate()).padStart(2, "0");
  return t.getFullYear() + "-" + bulan + "-" + hari;
}

function hitungTotal() {
  const paket = cariPaket($("#pilihan-paket").val());
  const jumlah = Number($("#jumlah").val());
  const total = paket && jumlah > 0 ? paket.harga * jumlah : 0;
  $("#total").text(formatRupiah(total));
  return total;
}

function tampilkanNotifikasi(pesan, jenis) {
  $("#notifikasi")
    .stop(true, true)
    .hide()
    .removeClass("sukses gagal")
    .addClass(jenis)
    .text(pesan
    .fadeIn();
}

// ===== 3. AJAX: mengambil data JSON tanpa memuat ulang halaman =====
function muatPaket() {
  $.ajax({
    url: "paket.json",
    method: "GET",
       url: "paket.json",
    method: "GET",
    dataType: "json"
  })
    .done(function (data) {
      daftarPaket = data;
      tampilkanPaket();
      saringPaket();
      $("#status-ajax").removeClass("gagal").text("Daftar paket berhasil dimuat (" + data.length + " paket).");
    })
    .fail(function () {
      $("#status-ajax").addClass("gagal").text("Gagal memuat data paket. Jalankan lewat Live Server atau GitHub Pages.");
    });
}

function tampilkanPaket() {
  daftarPaket.forEach(function (paket) {
    let menu = "";
    for (const item of paket.menu) {
      menu += "<li>" + item + "</li>";
    }

    // jQuery .append() menambahkan elemen baru
    $("#daftar-paket").append(
      '<article class="kartu" data-kategori="' + paket.kategori + '">' +
        '<img src="' + paket.gambar + '" alt="Ilustrasi ' + paket.nama + '">' +
        "<h3>" + paket.nama + "</h3>" +
        "<ul>" + menu + "</ul>" +
        '<p class="harga">' + formatRupiah(paket.harga) + " / porsi</p>" +
        '<button type="button" class="tombol pilih" data-id="' + paket.id + '">Pilih Paket</button>' +
      "</article>"
    );

    $("#pilihan-paket").append(
      $("<option>").val(paket.id).text(paket.nama + " - " + formatRupiah(paket.harga))
    );
  });
}

// ===== 4. DOM: menampilkan daftar pesanan =====
function buatSel(baris, teks) {
  const sel = document.createElement("td");
  sel.textContent = teks;   // textContent aman dari kode HTML yang diketik pengguna
  baris.appendChild(sel);
}

function tampilkanPesanan() {
  const isi = document.getElementById("isi-tabel");
  isi.innerHTML = "";
  let totalPorsi = 0;

  for (let i = 0; i < daftarPesanan.length; i++) {
    const p = daftarPesanan[i];
    if (!p) continue;   // lewati data yang rusak

    const baris = document.createElement("tr");
    buatSel(baris, p.nama);
    buatSel(baris, p.telepon + " / " + p.email);
    buatSel(baris, p.paket);
    buatSel(baris, p.jumlah);
    buatSel(baris, p.tanggal);
    buatSel(baris, p.alamat + (p.catatan ? " (" + p.catatan + ")" : ""));
    buatSel(baris, formatRupiah(p.total));

    const selAksi = document.createElement("td");
    const tombol = document.createElement("button");
    tombol.textContent = "Hapus";
    tombol.className = "hapus";
    tombol.setAttribute("data-id", p.id);
    selAksi.appendChild(tombol);
    baris.appendChild(selAksi);

    isi.appendChild(baris);
    totalPorsi += p.jumlah;
  }

  const ada = daftarPesanan.length > 0;
  document.getElementById("kosong").style.display = ada ? "none" : "block";
  document.getElementById("tabel-pesanan").style.display = ada ? "table" : "none";
  document.getElementById("ringkasan").textContent =
    "Jumlah pesanan: " + daftarPesanan.length + " | Total porsi: " + totalPorsi;
}

function simpan() {
  localStorage.setItem(KUNCI, JSON.stringify(daftarPesanan));
}

// ===== 5. VALIDASI FORMULIR =====
function setError(id, pesan) {
  document.getElementById("error-" + id).textContent = pesan;
  document.getElementById(id).classList.toggle("salah", pesan !== "");
  return pesan === "";
}

function validasi() {
  const nilai = function (id) { return document.getElementById(id).value.trim(); };
  const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const polaTelepon = /^08\d{8,11}$/;   // diawali 08, total 10-13 digit
  const jumlah = Number(nilai("jumlah"));

  const hasil = [
    setError("nama", nilai("nama").length >= 3 ? "" : "Nama minimal 3 huruf."),
    setError("email", polaEmail.test(nilai("email")) ? "" : "Format email belum benar, contoh: nama@email.com."),
    setError("telepon", polaTelepon.test(nilai("telepon")) ? "" : "Nomor harus diawali 08 dan berisi 10-13 angka."),
    setError("pilihan-paket", nilai("pilihan-paket") !== "" ? "" : "Silakan pilih paket."),
    setError("jumlah", Number.isInteger(jumlah) && jumlah >= MIN_PORSI ? "" : "Jumlah porsi minimal " + MIN_PORSI + " (bilangan bulat)."),
    setError("tanggal", nilai("tanggal") >= tanggalMinimal() ? "" : "Pilih tanggal paling cepat 2 hari dari sekarang."),
    setError("alamat", nilai("alamat").length >= 10 ? "" : "Alamat minimal 10 karakter.")
  ];

  return !hasil.includes(false);
}

// ===== 6. EVENT HANDLING (JavaScript) =====
const form = document.getElementById("form-pesan");

form.addEventListener("submit", function (event) {
  event.preventDefault();   // mencegah halaman dimuat ulang

  if (!validasi()) {
    tampilkanNotifikasi("Pesanan belum terkirim. Periksa kolom yang berwarna merah.", "gagal");
    return;
  }

  const paket = cariPaket($("#pilihan-paket").val());
  daftarPesanan.push({
    id: Date.now(),
    nama: $("#nama").val().trim(),
    email: $("#email").val().trim(),
    telepon: $("#telepon").val().trim(),
    paket: paket.nama,
    jumlah: Number($("#jumlah").val()),
    tanggal: $("#tanggal").val(),
    alamat: $("#alamat").val().trim(),
    catatan: $("#catatan").val().trim(),
    total: hitungTotal()
  });

  simpan();
  tampilkanPesanan();
  form.reset();
  $("#total").text(formatRupiah(0));
  $("#hitung-catatan").text(0);
  tampilkanNotifikasi("Pesanan berhasil ditambahkan ke daftar pesanan.", "sukses");
});

document.getElementById("jumlah").addEventListener("input", hitungTotal);
document.getElementById("pilihan-paket").addEventListener("change", hitungTotal);

// ===== 7. EVENT DAN EFEK (jQuery) =====
// .on() dengan delegasi untuk elemen yang dibuat secara dinamis
$("#daftar-paket").on("click", ".pilih", function () {
  $("#pilihan-paket").val($(this).data("id"));
  hitungTotal();
  document.getElementById("pesan").scrollIntoView();
});

$("#daftar-paket").on("mouseenter", ".kartu", function () {
  $(this).addClass("sorot");
});

$("#daftar-paket").on("mouseleave", ".kartu", function () {
  $(this).removeClass("sorot");
});

$("#isi-tabel").on("click", ".hapus", function () {
  if (!confirm("Hapus pesanan ini?")) return;

  const id = Number($(this).data("id"));
  $(this).closest("tr").fadeOut(400, function () {
    $(this).remove();
    daftarPesanan = daftarPesanan.filter(function (p) { return p.id !== id; });
    simpan();
    tampilkanPesanan();
    tampilkanNotifikasi("Pesanan berhasil dihapus.", "sukses");
  });
});

// Menampilkan kartu sesuai kategori dan kata pencarian
function saringPaket() {
  const kata = $("#cari").val().toLowerCase();
  $("#daftar-paket .kartu").each(function () {
    const cocokKategori = $(this).data("kategori") === kategoriAktif;
    const cocokKata = $(this).text().toLowerCase().includes(kata);
    $(this).toggle(cocokKategori && cocokKata);
  });
}

$(".tombol-kategori").click(function () {
  kategoriAktif = $(this).data("kategori");
  $(".tombol-kategori").removeClass("aktif");
  $(this).addClass("aktif");
  $("#judul-paket").text("Daftar Paket " + $(this).text());
  $("#daftar-paket").hide();
  saringPaket();
  $("#daftar-paket").fadeIn();
});

$("#cari").on("keyup", saringPaket);

$("#catatan").on("keyup input", function () {
  $("#hitung-catatan").text($(this).val().length);
});

$("#form-pesan input, #form-pesan textarea")
  .on("focus", function () { $(this).addClass("fokus"); })
  .on("blur", function () { $(this).removeClass("fokus"); });

$("#tombol-info").click(function () {
  $("#info-pesan").slideToggle();
});

$("#tombol-menu").click(function () {
  $("#navigasi").toggleClass("buka");
});

$("#navigasi a").click(function () {
  $("#navigasi").removeClass("buka");
});

// ===== 8. DIJALANKAN SAAT HALAMAN DIBUKA =====
document.getElementById("tanggal").min = tanggalMinimal();
tampilkanPesanan();
muatPaket();
