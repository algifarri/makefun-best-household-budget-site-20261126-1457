[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/algifarri/makefun-best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/algifarri/makefun-best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Dompet Mahesa

Situs anggaran rumah tangga untuk keluarga fiktif Mahesa — Raka, Sinta, Nara, dan Dita di Jakarta Selatan. Dasbor bulanan, pencatatan transaksi, amplop anggaran per kategori, tagihan rutin, tujuan menabung, dan laporan enam bulan, semuanya dengan angka contoh yang konsisten. Situs statis yang berjalan luring dari berkasnya sendiri, di desktop dan di ponsel.

## Yang ada di situs

- **Dasbor** — pemasukan Rp17.660.000 vs pengeluaran November, sisa tabungan, donat pengeluaran per kategori, tagihan berikutnya, dan transaksi terakhir.
- **Transaksi** — 25 pengeluaran tercatat; tambah transaksi baru, saring per kategori, ubah jumlah, atau hapus — semua tersimpan di localStorage dan ringkasan ikut berubah.
- **Anggaran** — delapan amplop (Belanja Harian, Makan di Luar, Transportasi, Tagihan & Utilitas, Pendidikan, Kesehatan, Hiburan, Lainnya) dengan bilah progres dan batas yang bisa diubah.
- **Tagihan** — 9 tagihan rutin Rp3.454.000/bulan dengan tanggal jatuh tempo; tandai lunas atau batalkan.
- **Tujuan** — 4 tujuan menabung (dana darurat, liburan Yogyakarta, laptop Nara, renovasi dapur) dengan setoran yang bisa ditambah.
- **Laporan** — grafik batang pengeluaran dan garis pemasukan Juni–November 2026, tiga pengeluaran terbesar, rekap bulanan, dan unduh CSV.
- **Pengaturan** — nama keluarga, tanggal gajian, bulan yang ditampilkan, dan kembalikan data contoh.

Semua angka adalah contoh fiktif untuk keluarga yang dibuat-buat. Tanpa permintaan jaringan, tanpa cookie, tanpa build step — HTML, CSS, dan JavaScript polos dengan grafik SVG dari data situs sendiri.

## Menjalankan

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

## Menyerahkan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry untuk bounty make.fun "Make the best household budget site" (best-household-budget-site-20261126-1457).
