import jwt from 'jsonwebtoken';

const JWT_SECRET =
  process.env.JWT_SECRET || 'edua_ind_local_dev_jwt_secret_2026';

export function verifyAdminToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token autentikasi tidak ditemukan.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.peran !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Hak akses admin diperlukan.',
      });
    }
    req.admin = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Sesi telah berakhir atau token tidak valid.',
    });
  }
}

export function verifyStudentToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Silakan login terlebih dahulu.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.peran !== 'siswa') {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Halaman ini khusus akun siswa.',
      });
    }
    req.student = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Sesi telah berakhir. Silakan login kembali.',
    });
  }
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      nama_lengkap: admin.nama_lengkap,
      peran: 'admin',
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function signStudentToken(student) {
  return jwt.sign(
    {
      id: student.id,
      email: student.email,
      nama_lengkap: student.nama_lengkap,
      jenjang: student.jenjang,
      peran: 'siswa',
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}
