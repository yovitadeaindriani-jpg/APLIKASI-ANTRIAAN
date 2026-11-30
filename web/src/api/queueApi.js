/* =============================================================================
queueApi.js — satu-satunya pintu ke data antrean

Mulai Minggu 07, tidak ada satu pun komponen yang mengubah data antrean
sendiri. Semuanya lewat berkas ini, dan berkas ini berpura-pura menjadi
server: setiap fungsinya mengembalikan Promise, memerlukan waktu, dan dapat
gagal — tepat seperti pemanggilan jaringan yang akan menggantikannya.

Pada Minggu 11, fungsi-fungsi di sini menggunakan fetch() untuk berkomunikasi
dengan backend Express. Nama, parameter, bentuk hasil, dan bentuk galat
dipertahankan agar useQueue dan komponen tidak perlu ikut diubah.

============================================================================= */

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

/* Galat dari API membawa code dan message.
code untuk dibaca program, message untuk dibaca manusia. */
export class GalatApi extends Error {
  constructor(code, message) {
    super(message);
    this.name = "GalatApi";
    this.code = code;
  }
}

/* Kerangka untuk seluruh pemanggilan API.
Network error dan response error dibedakan supaya komponen dapat
menampilkan pesan yang sesuai. */
async function permintaan(alamat, opsi = {}) {
  let response;

  try {
    response = await fetch(API_URL + alamat, {
      headers: {
        "Content-Type": "application/json",
      },
      ...opsi,
    });
  } catch {
    /* Galat jaringan: server mati, koneksi putus, atau alamat salah. */
    throw new GalatApi(
      "NETWORK_ERROR",
      "Tidak dapat menghubungi server antrean. Periksa koneksi Anda, lalu coba lagi.",
    );
  }

  /* 204 No Content tidak memiliki body untuk dibaca. */
  const isi =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  if (!response.ok) {
    /* Body galat diperiksa karena response dari server atau gateway
    tidak selalu berbentuk JSON sesuai PRD. */
    throw new GalatApi(
      isi?.error?.code ?? "UNKNOWN_ERROR",
      isi?.error?.message ?? `Permintaan gagal (${response.status}).`,
    );
  }

  /* Response sukses dibungkus envelope data oleh API. */
  return isi?.data;
}

/* GET /api/queues — seluruh antrean hari ini. */
export function ambilDaftarAntrean() {
  return permintaan("/queues");
}

/* POST /api/queues — membuat nomor antrean baru. */
export function buatAntrean() {
  return permintaan("/queues", {
    method: "POST",
  });
}

/* POST /api/queues/next — memanggil antrean WAITING tertua. */
export function panggilAntreanBerikutnya() {
  return permintaan("/queues/next", {
    method: "POST",
  });
}

/* POST /api/queues/:id/complete — menyelesaikan antrean. */
export function selesaikanAntrean(id) {
  return permintaan(`/queues/${id}/complete`, {
    method: "POST",
  });
}