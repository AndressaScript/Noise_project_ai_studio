export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Informe seu e-mail.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Digite um e-mail válido.';
  }

  if (!password) {
    errors.password = 'Informe sua senha.';
  } else if (password.length < 6) {
    errors.password = 'A senha deve ter pelo menos 6 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterInput(
  name: string,
  email: string,
  password: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) {
    errors.name = 'Informe seu nome ou vulgo.';
  } else if (trimmedName.length < 2) {
    errors.name = 'O nome deve ter pelo menos 2 caracteres.';
  }

  if (!trimmedEmail) {
    errors.email = 'Informe seu e-mail.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Digite um e-mail válido.';
  }

  if (!password) {
    errors.password = 'Crie uma senha.';
  } else if (password.length < 6) {
    errors.password = 'A senha deve ter no mínimo 6 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validatePlaylistName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Dê um nome para a playlist.';
  }
  if (trimmed.length > 48) {
    return 'O nome da playlist deve ter até 48 caracteres.';
  }
  return null;
}
