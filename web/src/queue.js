/* =============================================================================
queue.js — fungsi pembacaan dan pengolahan antrean

File ini hanya bertugas membaca dan mengolah data antrean.
Perubahan data dilakukan melalui API backend.
============================================================================= */

export const STATUS = Object.freeze({
  WAITING: "WAITING",
  CALLED: "CALLED",
  COMPLETED: "COMPLETED",
});

/* Mengambil antrean yang sedang dipanggil. */
export function currentCalled(queues) {
  return queues.find((queue) => queue.status === STATUS.CALLED) ?? null;
}

/* Mengambil antrean WAITING paling awal. */
export function nextInLine(queues) {
  return queues.find((queue) => queue.status === STATUS.WAITING) ?? null;
}

/* Mengambil semua antrean yang masih menunggu. */
export function waitingQueues(queues) {
  return queues.filter((queue) => queue.status === STATUS.WAITING);
}

/* Mencari antrean berdasarkan ID. */
export function findQueue(queues, id) {
  return queues.find((queue) => queue.id === id) ?? null;
}

/* Menghitung jumlah antrean berdasarkan status. */
export function summary(queues) {
  return {
    waiting: queues.filter((queue) => queue.status === STATUS.WAITING).length,
    called: queues.filter((queue) => queue.status === STATUS.CALLED).length,
    completed: queues.filter((queue) => queue.status === STATUS.COMPLETED).length,
    total: queues.length,
  };
}