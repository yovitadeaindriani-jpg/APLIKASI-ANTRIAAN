import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { ambilDaftarAntrean, buatAntrean } from "./api/queueApi.js";
import { findQueue } from "./queue.js";
import { muatNomorSaya, simpanNomorSaya } from "./storage.js";
const KonteksAntrean = createContext(null);
export function PenyediaAntrean({ children }) {
  const nilai = useNilaiAntrean();
  return (
    <KonteksAntrean.Provider value={nilai}>{children}</KonteksAntrean.Provider>
  );
}
export function useQueue() {
  const context = useContext(QueueContext);

  if (!context) {
    throw new Error("useQueue harus dipakai di dalam <PenyediaAntrean>.");
  }

  return context;
}
function useNilaiAntrean() {
  const [muatan, setMuatan] = useState({
    status: "memuat",
    antrean: [],
    galat: null,
  });
  /* Galat dari aksi terakhir, dan penanda bahwa sebuah aksi masih berjalan.
Yang kedua dipakai untuk mematikan tombol supaya satu ketukan tidak
terkirim dua kali — di layar sentuh ini lebih mudah terjadi daripada
dengan tetikus. */
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [idSaya, setIdSaya] = useState(null);
  const [nomorSayaSiap, setNomorSayaSiap] = useState(false);
  /* Dibaca sekali saat aplikasi dibuka. */
  useEffect(() => {
    let masihDipakai = true;
    muatNomorSaya().then((id) => {
      if (!masihDipakai) return;
      setIdSaya(id);
      setNomorSayaSiap(true);
    });
    /* Pembersihan: bila komponennya sudah dilepas sebelum pembacaan selesai,
hasilnya diabaikan. Tanpa ini React memperingatkan tentang pembaruan
state pada komponen yang sudah tidak ada. */
    return () => {
      masihDipakai = false;
    };
  }, []);
  const muatUlang = useCallback(async () => {
    setMuatan((sebelum) => ({ ...sebelum, status: "memuat" }));
    try {
      const antrean = await ambilDaftarAntrean();
      setMuatan({ status: "siap", antrean, galat: null });
    } catch (galat) {
      setMuatan({ status: "galat", antrean: [], galat });
    }
  }, []);
}
