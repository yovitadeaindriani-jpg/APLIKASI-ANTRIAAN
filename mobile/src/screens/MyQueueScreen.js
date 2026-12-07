
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';

import { useQueue } from '../useQueue.js';
import { findByNumber, berapaDiDepan, STATUS } from '../queue.js';
import StatusBadge from '../components/StatusBadge.js';
import TombolUtama from '../components/TombolUtama.js';
import { warna, ruang, teks, lengkung } from '../theme.js';

export default function MyQueueScreen() {
  const {
    antrean,
    nomorSaya,
    nomorSayaSiap,
    status,
    muatUlang,
    ingatNomor,
  } = useQueue();

  const [ketikan, setKetikan] = useState('');
  const [galatCari, setGalatCari] = useState('');

  function cari() {
    const dicari = ketikan.trim();

    /* Validasi bentuk lebih dulu, sebelum mencari. Pesannya menyebutkan
       contoh, karena "format tidak valid" tidak memberi tahu apa pun tentang
       apa yang seharusnya diketik. */
    if (dicari === '') {
      setGalatCari('Masukkan nomor antrean Anda, misalnya A004.');
      return;
    }

    const ketemu = findByNumber(antrean, dicari);

    if (!ketemu) {
      setGalatCari(
        `Nomor ${dicari.toUpperCase()} tidak ada dalam antrean hari ini.`
      );
      return;
    }

    setGalatCari('');
    setKetikan('');
    ingatNomor(ketemu.id);
  }

  const antreanSaya = nomorSaya
    ? findByNumber(antrean, nomorSaya.queueNumber)
    : null;

  const dataSaya = antreanSaya || nomorSaya;

  return (
    <KeyboardAvoidingView
      style={gaya.layar}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={gaya.isi}>
        <View style={gaya.kartu}>
          <Text style={gaya.judul}>Nomor Antrean Saya</Text>

          {dataSaya ? (
            <>
              <Text style={gaya.label}>Nomor Anda</Text>

              <Text style={gaya.nomorBesar}>
                {dataSaya.queueNumber}
              </Text>

              <StatusBadge status={dataSaya.status} />

              <Text style={gaya.keterangan}>
                {dataSaya.status === STATUS.WAITING
                  ? `Masih ada ${berapaDiDepan(antrean, dataSaya)} antrean di depan Anda.`
                  : dataSaya.status === STATUS.CALLED
                    ? 'Nomor Anda sedang dipanggil. Silakan menuju loket.'
                    : 'Antrean Anda sudah selesai.'}
              </Text>

              <TombolUtama
                label="Muat Ulang"
                kedua
                onPress={muatUlang}
              />
            </>
          ) : (
            <>
              <Text style={gaya.keterangan}>
                Masukkan nomor antrean Anda untuk melihat status antrean.
              </Text>

              <TextInput
                style={gaya.input}
                value={ketikan}
                onChangeText={(nilai) => {
                  setKetikan(nilai);
                  setGalatCari('');
                }}
                placeholder="Contoh: A004"
                autoCapitalize="characters"
              />

              {galatCari ? (
                <Text style={gaya.galat}>{galatCari}</Text>
              ) : null}

              <TombolUtama
                label="Cari Nomor"
                onPress={cari}
                disabled={!nomorSayaSiap || status === 'memuat'}
              />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const gaya = StyleSheet.create({
  layar: {
    flex: 1,
    backgroundColor: warna.latar,
  },
  isi: {
    flexGrow: 1,
    padding: ruang.s3,
  },
  kartu: {
    padding: ruang.s4,
    backgroundColor: warna.kartu,
    borderRadius: lengkung,
    gap: ruang.s3,
    alignItems: 'center',
  },
  judul: {
    fontSize: teks.ukuranNormal,
    fontWeight: 'bold',
    color: warna.teks,
  },
  label: {
    fontSize: teks.ukuranKecil,
    color: warna.teksSekunder,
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
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: warna.utama,
    borderRadius: lengkung,
    padding: ruang.s3,
    color: warna.teks,
  },
  galat: {
    color: warna.galat,
    fontSize: teks.ukuranKecil,
    textAlign: 'center',
  },
});
