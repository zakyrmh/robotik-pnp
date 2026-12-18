# Rancangan Database Manajemen Tugas Oprec

## Status dan cakupan

Dokumen ini adalah rancangan database untuk fitur Manajemen Tugas Open Recruitment (Oprec). Dokumen ini belum menerapkan migrasi, perubahan kebijakan RLS, perubahan kode, atau perubahan halaman.

Keputusan yang disepakati:

- Tugas terikat pada `membership_periods`.
- Pendaftaran caang memiliki relasi periode yang eksplisit.
- Hasil dipublikasikan per caang.
- Riwayat setiap versi kiriman dan permintaan revisi disimpan.

## Kondisi skema saat ini

- `tasks` memiliki `id`, `title`, `description`, `due_date`, `created_by`, dan `created_at`.
- `task_submissions` menghubungkan tugas dan profil, serta menyimpan URL kiriman, catatan, status, nilai, umpan balik, penilai, dan timestamp.
- `registrations` belum memiliki `period_id`; tabel tersebut menyimpan `entry_year` dan `status`.
- `membership_periods` memiliki `period_name` dan `is_active`.
- Policy RLS lama pada `tasks` dan `task_submissions` memberi akses lebih luas daripada kebutuhan fitur. Policy permisif PostgreSQL dapat memperluas akses efektif, sehingga policy lama harus ditinjau dan diganti saat implementasi.
- Workspace saat dokumen ini dibuat memiliki perubahan implementasi parsial yang belum selesai pada migrasi tugas, actions, types, dan dokumentasi Oprec. Perubahan tersebut bukan keputusan skema final dan perlu direkonsiliasi sebelum implementasi.

## Model data yang diusulkan

### Periode pendaftaran dan tugas

Tambahkan `registrations.period_id` sebagai FK ke `membership_periods.id`, lalu tambahkan `tasks.period_id` dengan FK ke tabel yang sama.

- Pendaftaran caang dipetakan ke periode rekrutmen secara eksplisit.
- Tugas baru hanya dapat menggunakan periode aktif. `membership_periods.is_active` menjadi sumber status aktif dan harus menjamin hanya satu periode aktif.
- Jangan menyimpulkan periode pendaftaran dari `entry_year` tanpa pemetaan yang ditinjau.
- Pemetaan data pendaftaran lama perlu diperiksa sebelum `registrations.period_id` diwajibkan. Data yang tidak dapat dipetakan harus dilaporkan untuk penyelesaian manual.

### Target tugas

Buat tabel `task_targets` dengan kolom:

| Kolom        | Tipe yang disarankan | Aturan                                           |
| ------------ | -------------------- | ------------------------------------------------ |
| `task_id`    | UUID                 | FK ke `tasks.id`, cascade saat tugas dihapus     |
| `profile_id` | UUID                 | FK ke `profiles.id`, cascade saat profil dihapus |
| `created_at` | timestamptz          | Waktu target ditetapkan                          |

Gunakan primary key gabungan `(task_id, profile_id)`. Target valid hanya jika profil ber-role `caang`, pendaftaran berstatus `verified` dan belum dihapus, serta `registrations.period_id` sama dengan `tasks.period_id`. Semua caang valid dipilih secara default; admin OR dapat memilih subset sebelum tugas dipublikasikan. Perubahan target setelah tugas berjalan dibatasi dan diaudit.

### Tugas

Pertahankan `tasks` dan tambahkan:

| Kolom                 | Tipe yang disarankan     | Tujuan                                           |
| --------------------- | ------------------------ | ------------------------------------------------ |
| `period_id`           | UUID, FK                 | Periode Oprec pemilik tugas                      |
| `submission_required` | boolean, default `true`  | Menentukan apakah caang harus mengirim hasil     |
| `published`           | boolean, default `false` | Mencegah caang melihat tugas sebelum diterbitkan |

Judul, instruksi, tenggat, pembuat, dan timestamp tetap disimpan pada `tasks`.

### Penilaian per caang

Pertahankan `task_submissions` sebagai satu record per pasangan tugas dan caang dengan unique constraint `(task_id, profile_id)`. Walaupun namanya `task_submissions`, record ini juga menjadi wadah penilaian langsung untuk tugas yang tidak memerlukan kiriman.

- `grade`: integer 0–100, nullable sampai dinilai.
- `feedback`: umpan balik penilai.
- `graded_by`: FK ke profil penilai.
- `published`: boolean per caang, default `false`; caang hanya dapat membaca nilai setelah publikasi.
- `status`: selaraskan definisi enum dengan status proses tugas/revisi yang sudah ada sebelum migrasi.
- Untuk tugas tanpa kiriman, tim OR membuat record penilaian per target tanpa URL berkas.
- Nilai dan umpan balik tetap draf sampai diterbitkan.

Simpan publikasi di record caang agar hasil dapat diterbitkan satu per satu tanpa membuka nilai peserta lain.

### Riwayat versi kiriman

Buat tabel `task_submission_versions` agar revisi tidak menimpa kiriman sebelumnya:

| Kolom                   | Tipe yang disarankan | Tujuan                            |
| ----------------------- | -------------------- | --------------------------------- |
| `id`                    | UUID                 | Primary key versi                 |
| `task_submission_id`    | UUID                 | FK ke `task_submissions.id`       |
| `version_number`        | integer              | Nomor versi per penilaian         |
| `submission_url`        | text                 | Object path di storage privat     |
| `notes`                 | text                 | Catatan caang saat mengirim versi |
| `submitted_at`          | timestamptz          | Waktu kirim server                |
| `revision_requested_by` | UUID                 | FK ke penilai, nullable           |
| `revision_requested_at` | timestamptz          | Waktu permintaan revisi, nullable |
| `revision_feedback`     | text                 | Instruksi revisi, nullable        |

Gunakan unique constraint `(task_submission_id, version_number)` dan check agar nomor versi positif. Versi lama tidak dihapus. Tenggat berlaku untuk kiriman dan revisi baru; permintaan revisi tidak memperpanjang tenggat. Database menyimpan object path, bukan URL bertanda tangan.

## Relasi utama

```text
membership_periods
  ├── registrations ── profiles
  └── tasks
        ├── task_targets ── profiles
        └── task_submissions ── profiles
              └── task_submission_versions
```

Validasi status pendaftaran dan kecocokan periode memerlukan pemeriksaan terkoordinasi saat target ditulis; constraint lintas tabel biasa tidak cukup menjamin aturan tersebut.

## RLS yang direncanakan

### Tugas dan target

- `super-admin` dan `admin-or` dapat membuat dan mengelola tugas serta target.
- Caang hanya dapat membaca tugas yang sudah dipublikasikan dan menargetkan `auth.uid()`.
- Caang hanya dapat membaca baris target miliknya dan tidak dapat menulis atau menghapus target.
- Target hanya dapat ditulis admin jika profil caang tervalidasi dan periode pendaftaran cocok dengan periode tugas.

### Penilaian dan kiriman

- `super-admin` dan `admin-or` dapat membaca seluruh penilaian, memberi/memperbarui nilai, meminta revisi, dan memublikasikan hasil.
- Caang hanya dapat membaca record penilaian miliknya jika `published = true`.
- Caang tidak dapat mengubah nilai, umpan balik penilai, penilai, status publikasi, atau identitas profil.
- Caang dapat menambahkan versi kiriman hanya untuk tugas targetnya yang mewajibkan kiriman, tenggatnya belum lewat, dan statusnya menerima kiriman/revisi.
- Caang tidak dapat mengubah atau menghapus versi yang sudah tercatat.
- Berkas tetap privat; pembacaan harus diotorisasi berdasarkan pemilik kiriman atau role admin yang berwenang.

RLS baris saja tidak membatasi kolom yang bisa diubah. Untuk melindungi nilai dan metadata penilaian, gunakan tabel versi yang terpisah serta cabut grant kolom sensitif atau sediakan fungsi database dengan hak terbatas.

### Mengganti policy lama

Sebelum menambahkan policy baru, inventarisasi seluruh policy pada `tasks` dan `task_submissions`, termasuk policy legacy untuk `admin-komdis`. Hapus atau ubah policy yang memperluas akses efektif. Policy baru yang lebih ketat tidak membatasi policy permisif lain karena policy permisif digabungkan dengan OR.

## Integritas, indeks, dan audit

- Terapkan rentang nilai 0–100, nomor versi positif, FK yang sesuai, serta unique constraint pasangan tugas-peserta dan pasangan penilaian-nomor versi.
- Indeks yang disarankan: `registrations(period_id, status)`, `tasks(period_id, published, due_date)`, `task_targets(profile_id, task_id)`, `task_submissions(task_id, profile_id)`, dan `task_submission_versions(task_submission_id, version_number)`.
- Catat pembuatan/perubahan tugas, perubahan target, penilaian, permintaan revisi, dan publikasi pada `system_audit_logs` sesuai konvensi proyek.
- Audit hanya menyimpan detail yang diperlukan; jangan mencatat sandi, token, URL bertanda tangan, atau PII yang tidak perlu.
- Tetapkan retensi versi dan objek storage agar penghapusan profil/tugas tidak meninggalkan objek privat tanpa kebijakan pembersihan.

## Strategi migrasi

1. Tambahkan `registrations.period_id` nullable, petakan data lama dengan tinjauan pemilik proses, dan laporkan baris yang belum terpetakan.
2. Tambahkan relasi periode dan tabel/kolom baru tanpa menghapus kiriman lama.
3. Backfill `task_targets` untuk tugas lama hanya berdasarkan aturan yang disetujui; jangan menganggap semua caang saat ini sebagai target historis.
4. Tandai nilai lama sebagai sudah dipublikasikan hanya jika pemilik proses mengonfirmasi bahwa nilai pernah terlihat caang. Jika tidak dapat dipastikan, siapkan kompatibilitas sementara dan putuskan sebelum RLS ketat diaktifkan.
5. Inventarisasi dan ganti policy lama sebelum mengaktifkan policy baru, lalu uji akses positif dan negatif.
6. Setelah semua data periode terpetakan, pertimbangkan `NOT NULL` untuk periode pada pendaftaran dan tugas baru.

## Kriteria verifikasi implementasi

- Admin OR dan super-admin dapat mengelola tugas; role lain tidak dapat mengelola tugas atau nilai.
- Caang tervalidasi hanya membaca tugas terbit yang menargetkannya pada periode yang sama.
- Caang tidak tervalidasi, caang periode lain, dan non-target tidak dapat membaca tugas atau menulis kiriman.
- Kiriman/revisi sebelum tenggat berhasil dan setelah tenggat ditolak pada aplikasi serta database.
- Tugas tanpa kiriman mendukung penilaian per caang tanpa berkas.
- Nilai draf tidak terbaca caang; publikasi satu caang tidak membuka nilai caang lain.
- Revisi membuat versi baru dan mempertahankan semua versi terdahulu.
- Tes RLS memastikan policy legacy tidak memberikan akses tambahan.

## Referensi

- [Spesifikasi Tugas dan Penilaian Oprec](01-scenarios/oprec-task-assignment-and-assessment.md)
- [Peta Modul, Halaman, dan Basis Data](02-logical-view/peta-modul-halaman-dan-database.md)
- [Strategi audit trail](07-compliance-security/audit-trails/logging-strategy.md)
