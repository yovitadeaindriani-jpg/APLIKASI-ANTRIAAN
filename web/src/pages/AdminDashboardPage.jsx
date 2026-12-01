/* =============================================================================
AdminDashboardPage — Dashboard Petugas (/admin/dashboard)
============================================================================= */

import { currentCalled, nextInLine, summary } from "../queue.js";
import Layout from "../components/Layout.jsx";
import DataState from "../components/DataState.jsx";
import AdminPreview from "../components/AdminPreview.jsx";
import QueueTable from "../components/QueueTable.jsx";

export default function AdminDashboardPage({
  status,
  galat,
  antrean,
  pesan,
  sibuk,
  onPanggil,
  onSelesaikan,
  onMuatUlang,
}) {
  // Pastikan data antrean selalu berbentuk Array.
  // API dapat mengirim data langsung atau melalui properti data.
  const queues = Array.isArray(antrean)
    ? antrean
    : Array.isArray(antrean?.data)
      ? antrean.data
      : [];

  return (
    <Layout
      judul="Dashboard Petugas"
      petugas
      catatan="Dashboard pengelolaan antrean QueueApp."
    >
      <DataState
        status={status}
        galat={galat}
        onCobaLagi={onMuatUlang}
      >
        <AdminPreview
          ringkasan={summary(queues)}
          dipanggil={currentCalled(queues)}
          berikutnya={nextInLine(queues)}
          pesan={pesan}
          sibuk={sibuk}
          onPanggil={onPanggil}
        />

        <QueueTable
          antrean={queues}
          sibuk={sibuk}
          onSelesaikan={onSelesaikan}
        />
      </DataState>
    </Layout>
  );
}
