import pool from '../database.js';

/* ===================== STUDENT PORTAL ENDPOINTS ===================== */

export async function getStudentPortalData(req, res) {
  try {
    const siswaId = req.student.id;

    const [profileRows] = await pool.query(
      'SELECT id, nama_lengkap, email, telepon, jenjang, cabang, nama_ortu, dibuat_pada FROM akun_siswa WHERE id = ? LIMIT 1',
      [siswaId]
    );
    if (profileRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Akun siswa tidak ditemukan.' });
    }

    const [reports] = await pool.query(
      `SELECT id, mata_pelajaran, nama_tutor, tanggal, skor, kehadiran, catatan, dibuat_pada
       FROM laporan_belajar
       WHERE siswa_id = ?
       ORDER BY tanggal DESC, id DESC`,
      [siswaId]
    );

    const [bills] = await pool.query(
      `SELECT id, judul_tagihan, periode, nominal, status, bukti_url, jatuh_tempo, dibayar_pada, dibuat_pada
       FROM tagihan_siswa
       WHERE siswa_id = ?
       ORDER BY status ASC, jatuh_tempo DESC, id DESC`,
      [siswaId]
    );

    const totalPertemuan = reports.length;
    const hadirCount = reports.filter((r) => r.kehadiran === 'Hadir').length;
    const rataSkor =
      totalPertemuan > 0
        ? Math.round(reports.reduce((acc, r) => acc + Number(r.skor || 0), 0) / totalPertemuan)
        : 0;
    const tagihanBelumLunas = bills.filter((b) => b.status === 'belum_bayar').length;

    return res.json({
      success: true,
      data: {
        profile: profileRows[0],
        summary: {
          totalPertemuan,
          hadirCount,
          rataSkor,
          tagihanBelumLunas,
        },
        reports,
        bills,
      },
    });
  } catch (err) {
    console.error('getStudentPortalData error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat data portal siswa.' });
  }
}

export async function updateStudentProfile(req, res) {
  try {
    const siswaId = req.student.id;
    const { nama_lengkap, telepon, jenjang, cabang, nama_ortu } = req.body || {};
    if (!nama_lengkap) {
      return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
    }

    await pool.query(
      `UPDATE akun_siswa
       SET nama_lengkap = ?, telepon = ?, jenjang = ?, cabang = ?, nama_ortu = ?
       WHERE id = ?`,
      [
        String(nama_lengkap).trim(),
        String(telepon || '').trim(),
        String(jenjang || 'SMA / SMK').trim(),
        String(cabang || '').trim(),
        String(nama_ortu || '').trim(),
        siswaId,
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, nama_lengkap, email, telepon, jenjang, cabang, nama_ortu FROM akun_siswa WHERE id = ?',
      [siswaId]
    );
    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: rows[0],
    });
  } catch (err) {
    console.error('updateStudentProfile error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil.' });
  }
}

export async function uploadPaymentProof(req, res) {
  try {
    const siswaId = req.student.id;
    const billId = Number(req.params.id);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Silakan unggah foto/screenshot bukti transfer.',
      });
    }

    const buktiUrl = `/static/uploads/${req.file.filename}`;
    const [result] = await pool.query(
      `UPDATE tagihan_siswa
       SET bukti_url = ?, status = 'menunggu_verifikasi', dibayar_pada = NOW()
       WHERE id = ? AND siswa_id = ?`,
      [buktiUrl, billId, siswaId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Tagihan tidak ditemukan.' });
    }

    return res.json({
      success: true,
      message: 'Bukti pembayaran terkirim! Menunggu verifikasi admin EduA.',
      bukti_url: buktiUrl,
    });
  } catch (err) {
    console.error('uploadPaymentProof error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengunggah bukti pembayaran.' });
  }
}

/* ===================== ADMIN MANAGEMENT ENDPOINTS ===================== */

export async function adminListStudents(_req, res) {
  try {
    const [students] = await pool.query(
      `SELECT id, nama_lengkap, email, telepon, jenjang, cabang, nama_ortu, dibuat_pada
       FROM akun_siswa
       ORDER BY dibuat_pada DESC`
    );

    const [reports] = await pool.query(
      `SELECT r.*, s.nama_lengkap AS nama_siswa
       FROM laporan_belajar r
       JOIN akun_siswa s ON s.id = r.siswa_id
       ORDER BY r.tanggal DESC, r.id DESC`
    );

    const [bills] = await pool.query(
      `SELECT b.*, s.nama_lengkap AS nama_siswa
       FROM tagihan_siswa b
       JOIN akun_siswa s ON s.id = b.siswa_id
       ORDER BY b.status ASC, b.id DESC`
    );

    return res.json({
      success: true,
      data: { students, reports, bills },
    });
  } catch (err) {
    console.error('adminListStudents error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat data siswa.' });
  }
}

export async function adminCreateReport(req, res) {
  try {
    const {
      siswa_id,
      mata_pelajaran,
      nama_tutor,
      tanggal,
      skor = 85,
      kehadiran = 'Hadir',
      catatan = '',
    } = req.body || {};

    if (!siswa_id || !mata_pelajaran || !nama_tutor || !tanggal) {
      return res.status(400).json({
        success: false,
        message: 'Siswa, mata pelajaran, tutor, dan tanggal wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO laporan_belajar (siswa_id, mata_pelajaran, nama_tutor, tanggal, skor, kehadiran, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(siswa_id),
        String(mata_pelajaran).trim(),
        String(nama_tutor).trim(),
        tanggal,
        Math.min(100, Math.max(0, Number(skor) || 0)),
        kehadiran,
        String(catatan).trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Laporan perkembangan belajar berhasil ditambahkan.',
      id: result.insertId,
    });
  } catch (err) {
    console.error('adminCreateReport error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan laporan.' });
  }
}

export async function adminDeleteReport(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM laporan_belajar WHERE id = ?', [Number(id)]);
    return res.json({ success: true, message: 'Laporan berhasil dihapus.' });
  } catch (err) {
    console.error('adminDeleteReport error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus laporan.' });
  }
}

export async function adminCreateBill(req, res) {
  try {
    const { siswa_id, judul_tagihan, periode, nominal, jatuh_tempo = null } = req.body || {};
    if (!siswa_id || !judul_tagihan || !periode || !nominal) {
      return res.status(400).json({
        success: false,
        message: 'Siswa, judul tagihan, periode, dan nominal wajib diisi.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO tagihan_siswa (siswa_id, judul_tagihan, periode, nominal, status, jatuh_tempo)
       VALUES (?, ?, ?, ?, 'belum_bayar', ?)`,
      [
        Number(siswa_id),
        String(judul_tagihan).trim(),
        String(periode).trim(),
        Number(nominal),
        jatuh_tempo || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Tagihan siswa berhasil dibuat.',
      id: result.insertId,
    });
  } catch (err) {
    console.error('adminCreateBill error:', err);
    return res.status(500).json({ success: false, message: 'Gagal membuat tagihan.' });
  }
}

export async function adminUpdateBillStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!['belum_bayar', 'menunggu_verifikasi', 'lunas'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status tidak valid.' });
    }

    await pool.query(
      `UPDATE tagihan_siswa
       SET status = ?, dibayar_pada = CASE WHEN ? = 'lunas' THEN COALESCE(dibayar_pada, NOW()) ELSE dibayar_pada END
       WHERE id = ?`,
      [status, status, Number(id)]
    );

    return res.json({ success: true, message: 'Status tagihan berhasil diperbarui.' });
  } catch (err) {
    console.error('adminUpdateBillStatus error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status tagihan.' });
  }
}

export async function adminDeleteBill(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM tagihan_siswa WHERE id = ?', [Number(id)]);
    return res.json({ success: true, message: 'Tagihan berhasil dihapus.' });
  } catch (err) {
    console.error('adminDeleteBill error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus tagihan.' });
  }
}
