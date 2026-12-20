import bcrypt from 'bcryptjs';
import pool from '../database.js';
import { signAdminToken, signStudentToken } from '../middleware/authAdmin.js';

/** Unified Login: Admin -> /admin, Siswa -> /siswa */
export async function loginAdmin(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // 1. Check Admin accounts first
    const [adminRows] = await pool.query(
      'SELECT id, nama_lengkap, email, kata_sandi, peran FROM pengguna_admin WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (adminRows.length > 0) {
      const admin = adminRows[0];
      const match = await bcrypt.compare(String(password), admin.kata_sandi);
      if (match) {
        const token = signAdminToken(admin);
        return res.json({
          success: true,
          message: 'Login berhasil.',
          token,
          user: {
            id: admin.id,
            nama_lengkap: admin.nama_lengkap,
            email: admin.email,
            peran: 'admin',
          },
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi tidak sesuai.',
      });
    }

    // 2. Check Student accounts
    const [studentRows] = await pool.query(
      'SELECT id, nama_lengkap, email, kata_sandi, telepon, jenjang, cabang, nama_ortu FROM akun_siswa WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (studentRows.length > 0) {
      const student = studentRows[0];
      const match = await bcrypt.compare(String(password), student.kata_sandi);
      if (match) {
        const token = signStudentToken(student);
        return res.json({
          success: true,
          message: 'Login berhasil.',
          token,
          user: {
            id: student.id,
            nama_lengkap: student.nama_lengkap,
            email: student.email,
            telepon: student.telepon,
            jenjang: student.jenjang,
            cabang: student.cabang,
            nama_ortu: student.nama_ortu,
            peran: 'siswa',
          },
        });
      }
    }

    return res.status(401).json({
      success: false,
      message: 'Email atau kata sandi tidak sesuai.',
    });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat login.',
    });
  }
}

/** Public Student Registration */
export async function registerStudent(req, res) {
  try {
    const {
      nama_lengkap,
      email,
      password,
      telepon = '',
      jenjang = 'SMA / SMK',
      cabang = 'Bandung Pusat',
      nama_ortu = '',
    } = req.body || {};

    if (!nama_lengkap || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap, email, dan kata sandi wajib diisi.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Kata sandi minimal 6 karakter.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Prevent colliding with admin email
    const [adminCheck] = await pool.query(
      'SELECT id FROM pengguna_admin WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );
    if (adminCheck.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email tersebut sudah terdaftar.',
      });
    }

    const hash = await bcrypt.hash(String(password), 10);
    const [result] = await pool.query(
      `INSERT INTO akun_siswa (nama_lengkap, email, kata_sandi, telepon, jenjang, cabang, nama_ortu)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(nama_lengkap).trim(),
        normalizedEmail,
        hash,
        String(telepon).trim(),
        String(jenjang).trim(),
        String(cabang).trim(),
        String(nama_ortu).trim(),
      ]
    );

    const newStudent = {
      id: result.insertId,
      nama_lengkap: String(nama_lengkap).trim(),
      email: normalizedEmail,
      telepon: String(telepon).trim(),
      jenjang: String(jenjang).trim(),
      cabang: String(cabang).trim(),
      nama_ortu: String(nama_ortu).trim(),
      peran: 'siswa',
    };

    const token = signStudentToken(newStudent);

    return res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil! Selamat datang di EduA Indonesia.',
      token,
      user: newStudent,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Email tersebut sudah terdaftar. Silakan masuk.',
      });
    }
    console.error('registerStudent error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal mendaftarkan akun siswa.',
    });
  }
}

export async function getAdminProfile(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama_lengkap, email, peran, dibuat_pada, diperbarui_pada FROM pengguna_admin WHERE id = ? LIMIT 1',
      [req.admin.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Akun admin tidak ditemukan.',
      });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('getAdminProfile error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat profil admin.' });
  }
}

export async function updateAdminProfile(req, res) {
  try {
    const { nama_lengkap, email, password_lama, password_baru } = req.body || {};

    const [rows] = await pool.query(
      'SELECT * FROM pengguna_admin WHERE id = ? LIMIT 1',
      [req.admin.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Akun tidak ditemukan.' });
    }

    const current = rows[0];
    const nextNama = nama_lengkap ? String(nama_lengkap).trim() : current.nama_lengkap;
    const nextEmail = email ? String(email).trim().toLowerCase() : current.email;

    if (!nextNama || !nextEmail) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap dan email tidak boleh kosong.',
      });
    }

    let nextHash = current.kata_sandi;
    if (password_baru && String(password_baru).trim().length > 0) {
      if (!password_lama) {
        return res.status(400).json({
          success: false,
          message: 'Masukkan kata sandi lama untuk mengganti kata sandi.',
        });
      }
      const validOld = await bcrypt.compare(String(password_lama), current.kata_sandi);
      if (!validOld) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi lama tidak sesuai.',
        });
      }
      if (String(password_baru).length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi baru minimal 6 karakter.',
        });
      }
      nextHash = await bcrypt.hash(String(password_baru), 10);
    }

    await pool.query(
      'UPDATE pengguna_admin SET nama_lengkap = ?, email = ?, kata_sandi = ? WHERE id = ?',
      [nextNama, nextEmail, nextHash, req.admin.id]
    );

    return res.json({
      success: true,
      message: 'Profil admin berhasil diperbarui.',
      data: {
        id: current.id,
        nama_lengkap: nextNama,
        email: nextEmail,
        peran: current.peran,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Email tersebut sudah digunakan.',
      });
    }
    console.error('updateAdminProfile error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil admin.' });
  }
}
