/* Membaca satu variabel yang WAJIB ada. Tidak ada nilai bawaan yang masuk akal
untuk nama database atau kata sandi — menebaknya hanya menunda kegagalan
sampai permintaan pertama, ketika penyebabnya sudah jauh lebih sulit dikenali
daripada saat server dinyalakan. */
function wajib(nama) {
    const nilai = process.env[nama];

    if (!nilai) {
        throw new Error(
            `Environment variable ${nama} belum diisi. Salin .env.example menjadi .env, ` +
            'lalu jalankan ulang. Lihat README bagian "Menjalankan Proyek".'
        );
    }

    return nilai;
}

/* Membaca angka dari environment variable dengan nilai bawaan. */
function angka(nilai, bawaan) {
    const hasil = Number(nilai || bawaan);

    if (!Number.isFinite(hasil)) {
        throw new Error(`Nilai "${nilai}" bukan angka yang valid.`);
    }

    return hasil;
}

export const config = Object.freeze({
    /* development | production. Dipakai error handler untuk memutuskan seberapa
    banyak detail galat yang boleh ikut terkirim ke klien. */
    environment: process.env.NODE_ENV || 'development',

    /* Port DI DALAM container. Port yang diketik di browser (3001) adalah
    pemetaannya di host — urusan docker-compose.yml, bukan urusan server. */
    port: angka(process.env.PORT, 3000),

    /* Bentuk objeknya sengaja sama persis dengan yang diminta mysql2, sehingga
    dapat diteruskan apa adanya tanpa disusun ulang di tempat lain.
    DB_HOST bernilai "mysql" — nama service pada docker-compose.yml, yang oleh
    Docker disediakan sebagai hostname di dalam network. Bukan localhost:
    di dalam container, localhost berarti container itu sendiri. */
    database: Object.freeze({
        host: process.env.DB_HOST || 'localhost',
        port: angka(process.env.DB_PORT, 3306),
        database: wajib('DB_NAME'),
        user: wajib('DB_USER'),
        password: wajib('DB_PASSWORD'),
    }),
})

import mysql from 'mysql2/promise';


let koneksi = null;

/* Berapa banyak sambungan yang boleh hidup bersamaan. Sepuluh jauh lebih dari
    cukup untuk aplikasi sebesar ini; angkanya diberi nama supaya terbaca sebagai
    keputusan, bukan kebetulan. */
const BATAS_KONEKSI = 10;

let pool = null;
export function getPool() {
  if (!pool) {
    throw new Error("Database belum terhubung.");
  }

  return pool;
}

export function getConnection() {
  return getPool();
}

export async function connectDatabase() {
    pool = mysql.createPool({
        ...config.database,

        /* Mengizinkan MySQL mengirim public key untuk autentikasi
        caching_sha2_password saat development. */
        allowPublicKeyRetrieval: true,

        /* Kolom waktu dibaca sebagai UTC, apa pun zona waktu komputer yang
        menjalankan container.
        Tanpa baris ini mysql2 menerjemahkan '2026-09-04 08:02:00' memakai zona
        waktu proses Node — sehingga response bisa berbeda jam di komputer yang
        berbeda, padahal isinya database sama. Bug semacam itu tidak muncul di
        mesin sendiri dan baru terlihat ketika orang lain menjalankannya.
        Hasilnya objek Date, yang oleh JSON.stringify ditulis sebagai ISO 8601:
        "2026-09-04T08:02:00.000Z" — bentuk yang dibaca web client. */
        timezone: 'Z',

        connectionLimit: BATAS_KONEKSI,

        /* Ketika kesepuluh sambungan sedang terpakai, permintaan berikutnya
        MENUNGGU giliran — bukan langsung ditolak. Untuk API antrean, menunggu
        sebentar jauh lebih baik daripada galat. */
        waitForConnections: true,
        queueLimit: 0,
    });

    /* createPool tidak menyambung apa pun sampai query pertama datang — ia hanya
    menyiapkan wadahnya. Karena itu satu sambungan diambil dan diuji di sini,
    supaya kesalahan kredensial atau host ketahuan SEKARANG, saat server
    menyala, bukan pada permintaan pertama pengguna. */
    const sambunganTes = await pool.getConnection();

    try {
        await sambunganTes.ping();
    } finally {
        sambunganTes.release();
    }

    const { host, port, database } = config.database;

    console.log(
        `[queueapp] terhubung ke MySQL ${host}:${port}/${database} ` +
        `(pool, maksimum $BATAS_KONEKSI)`
    );

    return pool;
}

export async function closeDatabase() {
    if (pool) {
        await pool.end();
        pool = null;
        koneksi = null;
    }
        }