/**
 * Security & Cryptographic PIN Management for PhysRefract Teacher Mode
 * Uses standard SHA-256 cryptographic hashing to ensure no plaintext PIN is ever stored.
 */

const PIN_STORAGE_KEY = 'physlab9_teacher_pin_hash';

// Default initial PIN hash (SHA-256 of '1234')
const DEFAULT_PIN_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

/**
 * Computes SHA-256 hash string for an input PIN
 */
export async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin.trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Retrieves the stored PIN hash from localStorage, or null if using default
 */
export function getStoredPinHash(): string | null {
  try {
    return localStorage.getItem(PIN_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Verifies if the provided PIN matches the active hash
 */
export async function verifyTeacherPin(inputPin: string): Promise<boolean> {
  if (!inputPin || inputPin.trim().length === 0) return false;
  const inputHash = await hashPin(inputPin);
  const storedHash = getStoredPinHash();

  if (storedHash) {
    return inputHash === storedHash;
  }

  // If no custom PIN set yet, accept default PIN (1234)
  return inputHash === DEFAULT_PIN_HASH;
}

/**
 * Updates teacher PIN after verifying the current PIN
 */
export async function updateTeacherPin(
  currentPin: string,
  newPin: string,
  confirmNewPin: string
): Promise<{ success: boolean; error?: string }> {
  if (!currentPin || !newPin || !confirmNewPin) {
    return { success: false, error: 'Vui lòng nhập đầy đủ các trường thông tin.' };
  }

  const isCurrentValid = await verifyTeacherPin(currentPin);
  if (!isCurrentValid) {
    return { success: false, error: 'Mã PIN hiện tại không chính xác.' };
  }

  if (newPin.length < 4) {
    return { success: false, error: 'Mã PIN mới phải có ít nhất 4 ký tự.' };
  }

  if (newPin !== confirmNewPin) {
    return { success: false, error: 'Xác nhận mã PIN mới không trùng khớp.' };
  }

  const newHash = await hashPin(newPin);
  try {
    localStorage.setItem(PIN_STORAGE_KEY, newHash);
    return { success: true };
  } catch {
    return { success: false, error: 'Không thể lưu mã PIN mới. Vui lòng thử lại.' };
  }
}
