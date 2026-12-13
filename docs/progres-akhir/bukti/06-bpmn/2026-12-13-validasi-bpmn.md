# Validasi BPMN 2.0 — 13 Desember 2026

**Tujuan:** memastikan lima berkas BPMN 2.0 dapat dibaca, valid secara sintaks,
dan dirender dengan lane serta anotasi yang benar sebelum dipakai pada laporan.

## 1. Berkas yang diperiksa

| Berkas                          | Ukuran | Gambar PNG (px) |
| ------------------------------- | -----: | --------------: |
| `Process_AsIs_Operasional.bpmn` |  13 KB |        2160×633 |
| `Process_AsIs_Pelaporan.bpmn`   |  10 KB |        1760×253 |
| `Process_AsIs_Perawatan.bpmn`   |  10 KB |        1760×580 |
| `Process_AsIs_Perencanaan.bpmn` |  10 KB |        1560×444 |
| `Process_ToBe_Operasional.bpmn` |  27 KB |       3160×1312 |

Ukuran berkas dibulatkan. Gambar PNG dan SVG ada di
[`../../bpmn/gambar/`](../../bpmn/gambar/).

## 2. Validasi sintaks

Alat: `bpmn-moddle` 10.4.0 dengan `BpmnModdle.fromXML()`.

```text
OK   Process_AsIs_Operasional.bpmn
OK   Process_AsIs_Pelaporan.bpmn
OK   Process_AsIs_Perawatan.bpmn
OK   Process_AsIs_Perencanaan.bpmn
OK   Process_ToBe_Operasional.bpmn
```

Tidak ada warning atau error. Setiap berkas memiliki satu `bpmn:process`, satu
`bpmn:laneSet`, node dengan `incoming`/`outgoing`, `sequenceFlow` yang mengarah
ke node yang ada, serta `BPMNShape`/`BPMNEdge` untuk setiap elemen yang
digambar.

## 3. Render dan pemeriksaan visual

Alat: `bpmn-js` 18 (`bpmn-navigated-viewer`) melalui Chromium headless.
Langkah yang dilakukan:

1. Memuat setiap `.bpmn` ke viewer.
2. Memanggil `viewer.saveSVG()` untuk memastikan diagram dapat diekspor.
3. Merender SVG pada ukuran aslinya dan menyimpan PNG.
4. Memeriksa lane, task, gateway, label, anotasi, dan garis balik.

Perbaikan yang dilakukan setelah pemeriksaan visual:

- Ukuran task diperbesar agar nama aktivitas tidak terpotong.
- Anotasi dipindahkan ke atas task (baris 0) atau ke pita bawah lane (baris
  berikutnya) agar tidak bertumpuk.
- Jalur balik tidak lagi melewati kotak task; jalur memakai celah antarkolom.
- Dua jalur balik yang menuju task yang sama memakai celah berbeda agar tidak
  terlihat sebagai satu garis.
- `Gateway_G1` diubah menjadi _inclusive gateway_ dan tiga _parallel join_
  ditambahkan agar semantik percabangan sesuai proses.

## 4. Batas validasi

Validasi ini hanya membuktikan bahwa berkas **valid secara sintaks dan dapat
dirender**. Validasi ini **bukan** bukti bahwa proses as-is sesuai kenyataan
mitra. Kesesuaian as-is tetap memerlukan Instrumen 2, dan BPMN to-be tetap
memerlukan validasi mitra pada 6.4.

## 5. Cara mengulang

1. Buka berkas di [bpmn.io](https://demo.bpmn.io/) atau Camunda Modeler.
2. Periksa bahwa tidak ada tanda error pada elemen.
3. Ekspor ulang PNG/SVG setelah perubahan.
4. Perbarui tabel ukuran dan gambar pada dokumen ini bila berkas berubah.
