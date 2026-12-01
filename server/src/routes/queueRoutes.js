import { Router } from "express";
import {
  getQueues,
  getQueue,
  postQueue,
  patchQueue,
  deleteQueueById,
  postCallNext,
  postComplete,
} from "../controllers/queueController.js";
import {
  validateQueueQuery,
  validateQueueId,
  validateQueueBody,
} from "../middleware/validateQueue.js";
export const queueRoutes = Router();
/* Aksi petugas. Didaftarkan lebih dulu — lihat catatan urutan di atas. */
queueRoutes.post("/next", postCallNext);
/* Antrean sebagai resource. */
queueRoutes.get("/", validateQueueQuery, getQueues);
queueRoutes.post("/", postQueue);
queueRoutes.get("/:id", validateQueueId, getQueue);
queueRoutes.patch("/:id", validateQueueId, validateQueueBody, patchQueue);
queueRoutes.delete("/:id", validateQueueId, deleteQueueById);
queueRoutes.post("/:id/complete", validateQueueId, postComplete);
