# Spesifikasi: Tugas dan Penilaian Open Recruitment

## Status dan cakupan

Dokumen ini menetapkan alur yang diharapkan untuk tugas Oprec pada `/tugas`. Ini adalah spesifikasi, bukan klaim bahwa seluruh perilaku telah tersedia pada implementasi sekarang. Perubahan ini hanya dokumentasi; skema database dan kode tidak diubah.

## Aktor dan istilah

- **Tim OR**: `admin-or` dan `super-admin` yang mengelola tugas dan penilaian.
- **Caang**: calon anggota tervalidasi pada periode Oprec aktif yang menjadi sasaran tugas.
- **Pembuat tugas**: anggota tim OR yang membuat instruksi. Peran ini tidak berarti orang tersebut adalah peserta atau pengerja tugas.
- **Kiriman**: hasil tugas yang diserahkan caang apabila pengumpulan diwajibkan.
- **Nilai draf**: nilai dan umpan balik tersimpan yang belum dipublikasikan dan tidak terlihat caang.

## Aturan dan alur utama

1. Tim OR membuat tugas dengan judul, instruksi, tenggat, periode Oprec, serta pilihan apakah caang harus mengirimkan hasil.
2. Sistem hanya menawarkan caang yang diterima/tervalidasi dalam periode tersebut. Semua caang yang memenuhi syarat dipilih secara default. Tim OR dapat memilih subset atau membatalkan pilihan sebelum tugas ditetapkan. Caang yang belum tervalidasi tidak dapat menjadi target.
3. Tugas memiliki dua jalur yang eksplisit:
   - **Dengan kiriman**: caang terpilih menyerahkan hasil hingga tenggat. Kiriman setelah tenggat ditolak. Tim OR memberi nilai holistik 0–100 dan umpan balik. Tim OR dapat meminta revisi berulang; caang mengirim revisi sebelum tenggat dan penilai memperbarui penilaian.
   - **Tanpa kiriman**: tidak ada pekerjaan yang dikumpulkan melalui sistem. Tim OR memberi nilai holistik 0–100 dan umpan balik langsung untuk setiap caang terpilih.
4. Penilaian disimpan per caang. Anggota tim OR yang berwenang dapat berkolaborasi dalam penilaian. Nilai tetap draf sampai tim OR menerbitkannya.
5. Setelah publikasi, caang terpilih dapat melihat nilai dan umpan baliknya. Sebelum publikasi, caang tidak dapat melihat nilai atau umpan balik draf.
6. Perubahan tugas, target, status kiriman/revisi, penilaian, dan publikasi dicatat dalam audit trail sesuai kebijakan audit proyek. Catatan tidak boleh memuat sandi atau token rahasia.

## Status yang diharapkan

| Entitas             | Status                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------- |
| Tugas               | Draf → Aktif → Ditutup; publikasi hasil dicatat terpisah dari status pengerjaan           |
| Kiriman per caang   | Belum dikirim → Terkirim → Revisi diminta → Revisi terkirim; dapat berulang, lalu dinilai |
| Penilaian per caang | Belum dinilai → Draf → Dipublikasikan                                                     |

Status di atas adalah kosakata proses yang diharapkan; pemetaan ke enum atau kolom database belum ditetapkan oleh spesifikasi ini.

## Hak akses

| Aktor                                               | Hak                                                                                                                                     |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `admin-or`, `super-admin`                           | Membuat dan mengubah tugas, memilih caang tervalidasi, menilai, meminta revisi, dan mempublikasikan hasil; seluruh perubahan diaudit.   |
| Caang yang ditargetkan                              | Melihat instruksi; mengirim atau merevisi hasil jika diwajibkan sebelum tenggat; melihat nilai dan umpan balik hanya setelah publikasi. |
| Caang yang tidak ditargetkan atau belum tervalidasi | Tidak dapat mengakses tugas atau mengirim kiriman untuk tugas tersebut.                                                                 |
| Peran lain                                          | Tidak memiliki akses pengelolaan tugas atau penilaian kecuali diberi wewenang eksplisit melalui kebijakan sistem.                       |

## Skenario penerimaan

1. Saat tugas dibuat, semua caang tervalidasi pada periode aktif dipilih otomatis; tim OR dapat mempertahankan semua pilihan atau menetapkan hanya sebagian.
2. Caang yang belum tervalidasi dan caang dari periode lain tidak muncul sebagai target dan tidak dapat mengakses tugas.
3. Untuk tugas dengan kiriman, caang terpilih dapat mengirim sebelum tenggat; pengiriman setelah tenggat ditolak.
4. Tim OR dapat meminta revisi, caang dapat mengirim revisi selama tenggat belum lewat, dan siklus permintaan revisi dapat berulang.
5. Untuk tugas tanpa kiriman, tim OR dapat memasukkan nilai dan umpan balik langsung untuk setiap caang terpilih tanpa menunggu atau membuat kiriman.
6. Penilai hanya dapat memberi nilai 0–100; nilai dan umpan balik tersimpan terpisah untuk setiap caang.
7. Caang tidak melihat nilai atau umpan balik draf. Setelah publikasi, setiap caang hanya melihat hasil miliknya.
8. Aksi administratif dan penilaian tercatat pada audit trail.

## Batas implementasi

Halaman `/tugas` dan tabel `tasks`/`task_submissions` telah tercatat dalam peta modul. Dokumen ini tidak menyatakan bahwa pemilihan target, jalur tanpa kiriman, tenggat, revisi berulang, pembatasan visibilitas draf, ataupun publikasi telah diterapkan; perilaku aktual perlu diverifikasi sebelum implementasi atau klaim kesesuaian.
