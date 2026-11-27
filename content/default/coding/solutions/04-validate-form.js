const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ name = '', email = '', password = '', confirmPassword = '' }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';

  if (!email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Invalid email';

  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Z]/.test(password) || !/\d/.test(password))
    errors.password = 'Password must contain an uppercase letter and a number';

  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}
