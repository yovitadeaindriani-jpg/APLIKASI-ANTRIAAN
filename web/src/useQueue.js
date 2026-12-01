import { useState, useEffect, useCallback } from "react";

import {
  ambilDaftarAntrean,
  buatAntrean,
  panggilAntreanBerikutnya as apiPanggilBerikutnya,
  selesaikanAntrean as apiSelesaikan,
} from "./api/queueApi.js";

import {
  muatNomorSaya,
  simpanNomorSaya,
} from "./storage.js";

export function useQueue() {
  const [antrean, setAntrean] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [galat, setGalat] = useState(null);

  const [nomorSaya, setNomorSaya] = useState(() => muatNomorSaya());
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  // Mengambil data antrean langsung dari backend API.
  const muatUlang = useCallback(async () => {
    setStatus("memuat");
    setGalat(null);

    try {
      const data = await ambilDaftarAntrean();

      setAntrean(data ?? []);
      setStatus("siap");

      return data;
    } catch (kesalahan) {
      setGalat(kesalahan);
      setStatus("galat");

      return null;
    }
  }, []);

  // Memuat data saat halaman pertama kali dibuka.
  useEffect(() => {
    muatUlang();
  }, [muatUlang]);

  // Mengambil nomor antrean baru dari server.
  const ambilNomor = useCallback(async () => {
    setSibuk(true);
    setPesan("");

    try {
      const dibuat = await buatAntrean();

      setNomorSaya(dibuat.id);
      simpanNomorSaya(dibuat.id);

      await muatUlang();

      return dibuat;
    } catch (kesalahan) {
      setPesan(kesalahan.message);

      return null;
    } finally {
      setSibuk(false);
    }
  }, [muatUlang]);

  // Memanggil antrean berikutnya melalui backend.
  const panggilBerikutnya = useCallback(async () => {
    setSibuk(true);
    setPesan("");

    try {
      await apiPanggilBerikutnya();

      await muatUlang();
    } catch (kesalahan) {
      setPesan(kesalahan.message);
    } finally {
      setSibuk(false);
    }
  }, [muatUlang]);

  // Menyelesaikan antrean berdasarkan ID.
  const selesaikan = useCallback(async (id) => {
    setSibuk(true);
    setPesan("");

    try {
      await apiSelesaikan(id);

      await muatUlang();
    } catch (kesalahan) {
      setPesan(kesalahan.message);
    } finally {
      setSibuk(false);
    }
  }, [muatUlang]);

  return {
    status,
    antrean,
    galat,

    nomorSaya:
      nomorSaya === null
        ? null
        : antrean.find((queue) => queue.id === nomorSaya) ?? null,

    pesan,
    sibuk,
    muatUlang,
    ambilNomor,
    panggilBerikutnya,
    selesaikan,
  };
}