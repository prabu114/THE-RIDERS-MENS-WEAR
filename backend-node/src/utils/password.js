import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function comparePassword(plainPassword, hashedPassword) {
  if (!hashedPassword) return false;
  // Normalize Spring Security $2a$ / $2y$ prefixes if needed; bcryptjs/bcrypt handles $2a$ and $2b$ natively
  const normalized = hashedPassword.startsWith('$2y$')
    ? `$2b$${hashedPassword.slice(4)}`
    : hashedPassword;
  return bcrypt.compare(plainPassword, normalized);
}
