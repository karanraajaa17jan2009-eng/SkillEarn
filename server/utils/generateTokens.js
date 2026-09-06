import jwt from 'jsonwebtoken';

function requireSecret(name) {
  if (!process.env[name]) {
    throw new Error(`${name} is required`);
  }
  return process.env[name];
}

export function generateAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    requireSecret('JWT_ACCESS_SECRET'),
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m' }
  );
}

export function generateRefreshToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    requireSecret('JWT_REFRESH_SECRET'),
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );
}
