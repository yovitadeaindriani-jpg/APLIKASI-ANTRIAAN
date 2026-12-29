
import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useQueue } from '../useQueue.js';
import { currentCalled, waitingQueues, summary } from '../queue.js';
import StatusBadge from '../components/StatusBadge.js';
import DataState from '../components/DataState.js';
import TombolUtama from '../components/TombolUtama.js';
import { warna, ruang, teks, lengkung } from '../theme.js';

export default function QueueHomeScreen({ navigation }) {
  const { status, antrean, galat, muatUlang } = useQueue();

  const dipanggil = currentCalled(antrean);
  const menunggu = waitingQueues(antrean);
  const ringkasan = summary(antrean);

  return (
    <View style={gaya.layar}>
      <DataState
        status={status}
        galat={galat}
        onMuatUlang={muatUlang}
        kosong={antrean.length === 0}
        pesanKosong="Belum ada antrean hari ini. Jadilah yang pertama."
      >
        <FlatList
          data={menunggu}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={gaya.isi}

          /* Gerakan tarik-untuk-menyegarkan. `refreshing` sengaja hanya true
             saat pemuatan ulang, bukan saat pemuatan pertama — pemuatan
             pertama sudah ditangani DataState. */
          refreshControl={
            <RefreshControl
              refreshing={status === 'memuat'}
              onRefresh={muatUlang}
              colors={[warna.utama]}
              tintColor={warna.utama}
            />
          }

          ListHeaderComponent={
            <View style={gaya.kepala}>
              <View style={gaya.kartuSorot}>
                <Text style={gaya.labelSorot}>Sedang dipanggil</Text>

                <Text style={gaya.nomorSorot}>
                  {dipanggil ? dipanggil.queueNumber : '—'}
                </Text>

                <Text style={gaya.keteranganSorot}>
                  {dipanggil
                    ? 'Silakan menuju loket.'
                    : 'Belum ada antrean yang dipanggil.'}
                </Text>
              </View>

              <View style={gaya.barisRingkasan}>
                <Ringkasan angka={ringkasan.waiting} label="Menunggu" />
                <Ringkasan angka={ringkasan.completed} label="Selesai" />
                <Ringkasan angka={ringkasan.total} label="Total" />
              </View>

              <TombolUtama
                label="Ambil Nomor Antrean"
                onPress={() => navigation.navigate('Ambil Nomor')}
              />

              <TombolUtama
                label="Nomor Saya"
                kedua
                onPress={() => navigation.navigate('Nomor Saya')}
              />

              <Text style={gaya.judulDaftar}>
                {menunggu.length > 0
                  ? 'Daftar tunggu'
                  : 'Tidak ada yang menunggu'}
              </Text>
            </View>
          }

          renderItem={({ item, index }) => (
            <View style={gaya.baris}>
              <Text style={gaya.urutan}>{index + 1}</Text>
              <Text style={gaya.nomor}>{item.queueNumber}</Text>
              <StatusBadge status={item.status} />
            </View>
          )}
        />
      </DataState>
    </View>
  );
}
