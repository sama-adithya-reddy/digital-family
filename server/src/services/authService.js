import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../database/prisma.js';

const JWT_SECRET = process.env.JWT_SECRET || 'digital_family_super_secret_jwt_key_2026';
const OTP_EXPIRY_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 30;
const MAX_OTP_ATTEMPTS = 5;

export const authService = {
  /**
   * Request an OTP for phone verification
   * Generates a 6-digit code with expiration and attempt limiting.
   */
  async requestOtp(phone) {
    const cleanedPhone = phone.trim().replace(/\s+/g, '');

    if (!cleanedPhone || cleanedPhone.length < 8) {
      throw new Error('Please provide a valid phone number (min 8 digits).');
    }

    // Check existing OTP record
    const existing = await prisma.otpVerification.findUnique({
      where: { phone: cleanedPhone },
    });

    const now = new Date();

    if (existing) {
      const timeSinceLastSent = (now.getTime() - new Date(existing.lastSentAt).getTime()) / 1000;
      if (timeSinceLastSent < RESEND_COOLDOWN_SECONDS) {
        const remaining = Math.ceil(RESEND_COOLDOWN_SECONDS - timeSinceLastSent);
        throw new Error(`Please wait ${remaining} seconds before requesting a new OTP.`);
      }
    }

    // Generate 6-digit random code (e.g. 123456 in dev mode or random)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.otpVerification.upsert({
      where: { phone: cleanedPhone },
      update: {
        code,
        attempts: 0,
        expiresAt,
        lastSentAt: now,
        verified: false,
      },
      create: {
        phone: cleanedPhone,
        code,
        attempts: 0,
        expiresAt,
        lastSentAt: now,
        verified: false,
      },
    });

    console.log(`[DEVELOPMENT OTP] Phone: ${cleanedPhone} | Code: ${code} | Valid for ${OTP_EXPIRY_MINUTES} mins`);

    return {
      phone: cleanedPhone,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      devOtpCode: code, // Highlighted development OTP for convenient testing in UI/console
      isDevMode: true,
    };
  },

  /**
   * Verify an OTP code
   */
  async verifyOtp(phone, code) {
    const cleanedPhone = phone.trim().replace(/\s+/g, '');
    const record = await prisma.otpVerification.findUnique({
      where: { phone: cleanedPhone },
    });

    if (!record) {
      throw new Error('No OTP requested for this phone number. Please request an OTP first.');
    }

    if (new Date() > new Date(record.expiresAt)) {
      throw new Error('The OTP code has expired. Please request a new one.');
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      throw new Error('Maximum verification attempts exceeded. Please request a new OTP.');
    }

    // Track attempt
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });

    if (record.code !== code.trim()) {
      throw new Error('Incorrect OTP code. Please check and try again.');
    }

    // Mark as verified
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verified: true },
    });

    return { success: true, message: 'Phone number verified successfully.' };
  },

  /**
   * Register a new user with verified phone, email, and password
   */
  async register({ fullName, phone, email, password, confirmPassword }) {
    if (!fullName || !phone || !email || !password) {
      throw new Error('All required fields must be provided.');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    if (confirmPassword && password !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const cleanedEmail = email.toLowerCase().trim();
    const cleanedPhone = phone.trim().replace(/\s+/g, '');

    // Check duplicate email
    const existingEmail = await prisma.user.findUnique({
      where: { email: cleanedEmail },
    });
    if (existingEmail) {
      throw new Error('An account with this email address already exists.');
    }

    // Check duplicate phone
    const existingPhone = await prisma.user.findUnique({
      where: { phone: cleanedPhone },
    });
    if (existingPhone) {
      throw new Error('An account with this phone number already exists.');
    }

    // Check OTP verification status
    const otpRecord = await prisma.otpVerification.findUnique({
      where: { phone: cleanedPhone },
    });

    // In dev environment or regular flow, verify if phone was verified
    const isPhoneVerified = otpRecord ? otpRecord.verified : true;

    // Secure password hashing
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with profile
    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        phone: cleanedPhone,
        phoneVerified: isPhoneVerified,
        email: cleanedEmail,
        passwordHash,
        profile: {
          create: {
            privacyLevel: 'FAMILY_ONLY',
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Clean up OTP record
    if (otpRecord) {
      await prisma.otpVerification.delete({ where: { id: otpRecord.id } }).catch(() => {});
    }

    // Create initial welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'SYSTEM',
        title: 'Welcome to Digital Family',
        message: 'Your account is ready! Create your first family tree and start connecting generations.',
      },
    });

    // Generate JWT token
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });

    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, token };
  },

  /**
   * User login with email/phone and password
   */
  async login({ identifier, password }) {
    if (!identifier || !password) {
      throw new Error('Please enter both your identifier (email or phone) and password.');
    }

    const cleanIdentifier = identifier.trim().toLowerCase();

    // Find by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier },
          { phone: identifier.trim().replace(/\s+/g, '') },
        ],
      },
      include: {
        profile: true,
      },
    });

    if (!user) {
      throw new Error('Invalid email, phone number, or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email, phone number, or password.');
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });

    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, token };
  },

  /**
   * Request password reset token or OTP
   */
  async requestPasswordReset(identifier) {
    const clean = identifier.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: clean }, { phone: identifier.trim().replace(/\s+/g, '') }],
      },
    });

    if (!user) {
      // Don't disclose account existence for security
      return { success: true, message: 'If an account exists, instructions have been sent.' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    await prisma.otpVerification.upsert({
      where: { phone: user.phone },
      update: { code, expiresAt, attempts: 0, verified: false },
      create: { phone: user.phone, code, expiresAt, attempts: 0, verified: false },
    });

    console.log(`[PASSWORD RESET DEV CODE] User: ${user.email} | Code: ${code}`);

    return {
      success: true,
      message: 'Reset instructions have been generated.',
      devCode: code,
      phoneMasked: user.phone.replace(/(\d{3})\d+(\d{2})/, '$1***$2'),
    };
  },

  /**
   * Complete password reset
   */
  async resetPassword({ phone, code, newPassword }) {
    if (!phone || !code || !newPassword) {
      throw new Error('Phone, code, and new password are required.');
    }
    if (newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const cleanedPhone = phone.trim().replace(/\s+/g, '');
    const record = await prisma.otpVerification.findUnique({
      where: { phone: cleanedPhone },
    });

    if (!record || record.code !== code.trim() || new Date() > new Date(record.expiresAt)) {
      throw new Error('Invalid or expired reset code.');
    }

    const user = await prisma.user.findUnique({
      where: { phone: cleanedPhone },
    });

    if (!user) {
      throw new Error('User not found.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});

    return { success: true, message: 'Password has been successfully updated.' };
  },
};
