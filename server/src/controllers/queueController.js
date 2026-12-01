import { ApiError } from "../apiError.js";
import {
  listQueues,
  findQueue,
  createQueue,
  updateQueueStatus,
  deleteQueue,
  callNext,
  completeQueue,
  STATUS,
} from "../services/queueService.js";

/* GET /api/queues — daftar antrean hari ini (FR-01).
Query string `status` sudah dipastikan sah oleh validateQueueQuery, jadi
di sini ia tinggal dipakai. */
export async function getQueues(req, res) {
  const queues = await listQueues({ status: req.query.status });
  res.status(200).json({ data: queues });
}

const STATUS_HTTP = Object.freeze({
  QUEUE_NOT_FOUND: 404,
  NO_WAITING_QUEUE: 409,
  QUEUE_ALREADY_CALLED: 409,
  INVALID_TRANSITION: 409,
});

/* Meneruskan hasil service: yang berhasil menjadi response, yang ditolak
menjadi galat yang ditangani errorHandler.
Kode yang tidak dikenal menjadi 500, bukan 400. */
function kirim(res, hasil, statusSukses = 200) {
  if (!hasil.ok) {
    throw new ApiError(
      STATUS_HTTP[hasil.code] ?? 500,
      hasil.code,
      hasil.message,
    );
  }

  res.status(statusSukses).json({ data: hasil.queue });
}

/* GET /api/queues/:id — satu antrean. */
export async function getQueue(req, res) {
  const queue = await findQueue(req.params.id);

  if (!queue) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  res.status(200).json({ data: queue });
}

/* POST /api/queues — mengambil nomor baru (FR-02).
201, bukan 200: sesuatu yang baru dibuat. */
export async function postQueue(req, res) {
  const queue = await createQueue();
  res.status(201).json({ data: queue });
}

/* PATCH /api/queues/:id — mengubah status antrean.
Transisi yang diperbolehkan: WAITING -> CALLED -> COMPLETED. */
export async function patchQueue(req, res) {
  const queue = await findQueue(req.params.id);

  if (!queue) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  const statusBaru = req.body.status;

  const TRANSISI_SAH = {
    [STATUS.WAITING]: [STATUS.CALLED],
    [STATUS.CALLED]: [STATUS.COMPLETED],
    [STATUS.COMPLETED]: [],
  };

  if (!TRANSISI_SAH[queue.status]?.includes(statusBaru)) {
    throw new ApiError(
      409,
      "INVALID_TRANSITION",
      `Antrean berstatus ${queue.status} tidak dapat diubah menjadi ${statusBaru}.`,
    );
  }

  const queueBaru = await updateQueueStatus(req.params.id, statusBaru);

  if (!queueBaru) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  res.status(200).json({ data: queueBaru });
}

/* DELETE /api/queues/:id — menghapus antrean. */
export async function deleteQueueById(req, res) {
  const berhasil = await deleteQueue(req.params.id);

  if (!berhasil) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  res.status(200).json({
    data: { message: "Antrean berhasil dihapus." },
  });
}

/* POST /api/queues/next — memanggil antrean WAITING tertua (FR-06).
Jika masih ada antrean CALLED, service mengembalikan penolakan. */
export async function postCallNext(req, res) {
  const hasil = await callNext();

  /* Service mengembalikan queue langsung ketika berhasil.
  Bentuk penolakan memiliki ok:false dan code. */
  if (hasil?.ok === false) {
    kirim(res, hasil);
    return;
  }

  res.status(200).json({ data: hasil });
}

/* POST /api/queues/:id/complete — menyelesaikan antrean (FR-07).
Hanya antrean CALLED yang boleh diselesaikan. */
export async function postComplete(req, res) {
  const queue = await findQueue(req.params.id);

  if (!queue) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  if (queue.status !== STATUS.CALLED) {
    throw new ApiError(
      409,
      "INVALID_TRANSITION",
      `Antrean berstatus ${queue.status} tidak dapat diselesaikan.`,
    );
  }

  const queueBaru = await completeQueue(req.params.id);

  if (!queueBaru) {
    throw new ApiError(404, "QUEUE_NOT_FOUND", "Antrean tidak ditemukan.");
  }

  res.status(200).json({ data: queueBaru });
}