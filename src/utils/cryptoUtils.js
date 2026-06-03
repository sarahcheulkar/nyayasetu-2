/**
 * Cryptography utilities for End-to-End Encryption (E2EE)
 * using the Web Cryptography API (window.crypto.subtle).
 */

/**
 * Derives an AES-GCM key from a 4-digit PIN using PBKDF2.
 * @param {string} pin - 4-digit numeric PIN
 * @param {Uint8Array} salt - Cryptographic salt (16 bytes)
 * @returns {Promise<CryptoKey>} - Derived AES-GCM key
 */
async function deriveKey(pin, salt) {
  const encoder = new TextEncoder();
  const pinData = encoder.encode(pin);

  // Import the raw PIN as key material
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    pinData,
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  // Derive a 256-bit AES-GCM key
  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Computes the SHA-256 hash of an ArrayBuffer.
 * @param {ArrayBuffer} buffer - The buffer to hash
 * @returns {Promise<string>} - Hexadecimal hash string
 */
export async function calculateHash(buffer) {
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Encrypts a file client-side using a 4-digit PIN.
 * Output packet format: [Salt (16 bytes)] [IV (12 bytes)] [Ciphertext]
 * @param {File} file - The file to encrypt
 * @param {string} pin - 4-digit PIN
 * @returns {Promise<{encryptedBlob: Blob, hash: string}>}
 */
export async function encryptFile(file, pin) {
  const arrayBuffer = await file.arrayBuffer();

  // 1. Calculate SHA-256 hash of the ORIGINAL (unencrypted) file
  const hash = await calculateHash(arrayBuffer);

  // 2. Generate cryptographically strong random salt (16 bytes) and IV (12 bytes)
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  // 3. Derive key using PBKDF2
  const key = await deriveKey(pin, salt);

  // 4. Encrypt the ArrayBuffer
  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    arrayBuffer
  );

  // 5. Prepend salt and IV to ciphertext
  const ciphertext = new Uint8Array(ciphertextBuffer);
  const combinedBuffer = new Uint8Array(salt.byteLength + iv.byteLength + ciphertext.byteLength);
  
  combinedBuffer.set(salt, 0);
  combinedBuffer.set(iv, salt.byteLength);
  combinedBuffer.set(ciphertext, salt.byteLength + iv.byteLength);

  // 6. Create the encrypted Blob
  const encryptedBlob = new Blob([combinedBuffer], { type: 'application/octet-stream' });

  return {
    encryptedBlob,
    hash,
  };
}

/**
 * Decrypts an encrypted Blob using a 4-digit PIN.
 * @param {Blob} encryptedBlob - The encrypted Blob containing [Salt][IV][Ciphertext]
 * @param {string} pin - 4-digit PIN
 * @returns {Promise<{decryptedBuffer: ArrayBuffer, hash: string}>}
 */
export async function decryptFile(encryptedBlob, pin) {
  const combinedBuffer = new Uint8Array(await encryptedBlob.arrayBuffer());

  if (combinedBuffer.byteLength < 28) {
    throw new Error('Invalid or corrupted encrypted data (too small).');
  }

  // 1. Unpack Salt (first 16 bytes), IV (next 12 bytes), and Ciphertext (remaining)
  const salt = combinedBuffer.slice(0, 16);
  const iv = combinedBuffer.slice(16, 28);
  const ciphertext = combinedBuffer.slice(28);

  // 2. Derive key using the PIN and the unpacked Salt
  const key = await deriveKey(pin, salt);

  // 3. Decrypt the ciphertext
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    ciphertext
  );

  // 4. Calculate SHA-256 of the decrypted data to verify integrity
  const hash = await calculateHash(decryptedBuffer);

  return {
    decryptedBuffer,
    hash,
  };
}
