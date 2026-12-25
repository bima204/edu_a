import crypto from 'crypto';
import { getActiveIntegrationConfig } from '../controllers/systemController.js';

/**
 * Middleware validasi header `X-API-Key` untuk endpoint integrasi EduA Management.
 * Membaca live dari system_settings.json (fallback ke .env).
 */
export function verifyIntegrationApiKey(req, res, next) {
  const { apiKey: configuredKey } = getActiveIntegrationConfig();
  const providedKey = String(req.headers['x-api-key'] || '');

  if (!configuredKey || !providedKey) {
    return res.status(401).json({ message: 'Invalid API key' });
  }

  const configuredBuf = Buffer.from(configuredKey, 'utf8');
  const providedBuf = Buffer.from(providedKey, 'utf8');

  if (
    configuredBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(configuredBuf, providedBuf)
  ) {
    return res.status(401).json({ message: 'Invalid API key' });
  }

  return next();
}
