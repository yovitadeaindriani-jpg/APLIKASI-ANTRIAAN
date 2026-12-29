
import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { useQueue } from '../useQueue.js';
import { waitingQueues } from '../queue.js';
import StatusBadge from '../components/StatusBadge.js';
import TombolUtama from '../components/TombolUtama.js';
import { warna, ruang, teks, lengkung } from '../theme.js';

export default function TakeQueueScreen({ navigation }) {
  const {
    antrean,
    nomorSaya,
    nomorSayaSiap,
    pesan,
    sibuk,
    ambilNomor,
  } = useQueue();

  const [baruSaja, setBaruSaja] = useState(null);
  const menunggu = waitingQueues(antrean);

  async function tekanAmbil() {
    const dibuat = await ambilNomor();
    if (dibuat) setBaruSaja(dibuat);
  }

  /* Sudah punya nomor yang masih berjalan? Tawarkan melihatnya, bukan
     mengambil lagi. Satu orang satu nomor. */
  const sudahPunya = nomorSaya !== null;

  return (
    <ScrollView
      style={gaya.layar}
      contentContainerStyle={gaya.isi}
    >
      {baruSaja ? (
        <View style={gaya.kartuBerhasil}>
          <Text style={gaya.label}>Nomor Anda</Text>
          <Text style={gaya.nomorBesar}>
            {baruSaja.queueNumber}
          </Text>

          <StatusBadge status={baruSaja.status} />

          <Text style={gaya.keterangan}>
            Simpan layar ini, atau buka kapan saja lewat menu Nomor Saya.
          </Text>

          <TombolUtama
            label="Lihat Nomor Saya"
            onPress={() => navigation.navigate('Nomor Saya')}
          />
        </View>
      ) : sudahPunya ? (
        <View style={gaya.kartuBerhasil}>
          <Text style={gaya.label}>
            Anda sudah memiliki nomor antrean
          </Text>

          <Text style={gaya.keterangan}>
            Silakan lihat nomor antrean Anda sebelum mengambil nomor baru.
          </Text>

          <TombolUtama
            label="Lihat Nomor Saya"
            onPress={() => navigation.navigate('Nomor Saya')}
          />
        </View>
      ) : (
        <View style={gaya.kartuBerhasil}>
          <Text style={gaya.label}>Ambil Nomor Antrean</Text>

          <Text style={gaya.keterangan}>
            Jumlah antrean yang sedang menunggu: {menunggu.length}
          </Text>

          {pesan ? (
            <Text style={gaya.keterangan}>{pesan}</Text>
          ) : null}

          <TombolUtama
            label={sibuk ? 'Memproses...' : 'Ambil Nomor Sekarang'}
            onPress={tekanAmbil}
            disabled={sibuk || !nomorSayaSiap}
          />
        </View>
      )}
    </ScrollView>
  );
}

const gaya = StyleSheet.create({
  layar: {
    flex: 1,
    backgroundColor: warna.latar,
  },
  isi: {
    padding: ruang.s3,
    flexGrow: 1,
  },
  kartuBerhasil: {
    backgroundColor: warna.kartu,
    padding: ruang.s4,
    borderRadius: lengkung,
    alignItems: 'center',
    gap: ruang.s3,
  },
  label: {
    fontSize: teks.ukuranNormal,
    color: warna.teks,
    fontWeight: '600',
    textAlign: 'center',
  },
  nomorBesar: {
    fontSize: 40,
    fontWeight: 'bold',
    color: warna.utama,
  },
  keterangan: {
    fontSize: teks.ukuranKecil,
    color: warna.teksSekunder,
    textAlign: 'center',
  },
});
