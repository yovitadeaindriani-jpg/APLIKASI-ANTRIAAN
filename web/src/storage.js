/* Kunci diberi akhiran versi. Bentuknya tidak berubah sejak Minggu 07, jadi
v2 dipertahankan: nomor yang sudah dipegang pengunjung tetap dikenali
setelah aplikasi disambungkan ke API. */
export const KUNCI_NOMOR_SAYA = "queueapp.nomor-saya.v2";

/* Mengambil id antrean milik pengunjung dari localStorage.
Nilainya berupa id database, bukan seluruh data antrean. */
export function muatNomorSaya() {
  try {
    const angka = Number(localStorage.getItem(KUNCI_NOMOR_SAYA));

    return Number.isInteger(angka) && angka > 0 ? angka : null;
  } catch {
    /* Dapat gagal pada mode penyamaran atau ketika penyimpanan diblokir. */
    return null;
  }
}

/* Menyimpan id antrean milik pengunjung.
Jika null, data nomor antrean yang tersimpan dihapus. */
export function simpanNomorSaya(id) {
  try {
    if (id == null) {
      localStorage.removeItem(KUNCI_NOMOR_SAYA);
    } else {
      localStorage.setItem(KUNCI_NOMOR_SAYA, String(id));
    }
  } catch {
    /* Penyimpanan gagal, aplikasi tetap berjalan. */
  }
}
