import { authService } from '../services/authService.js';

export const authController = {
  async requestOtp(req, res, next) {
    try {
      const { phone } = req.body;
      const result = await authService.requestOtp(phone);
      res.status(200).json({
        success: true,
        message: 'OTP sent successfully (Development code included).',
        data: result,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async verifyOtp(req, res, next) {
    try {
      const { phone, code } = req.body;
      const result = await authService.verifyOtp(phone, code);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async register(req, res, next) {
    try {
      const { fullName, phone, email, password, confirmPassword } = req.body;
      const result = await authService.register({
        fullName,
        phone,
        email,
        password,
        confirmPassword,
      });
      res.status(201).json({
        success: true,
        message: 'Registration successful! Welcome to Digital Family.',
        data: result,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async login(req, res, next) {
    try {
      const { identifier, password } = req.body;
      const result = await authService.login({ identifier, password });
      res.status(200).json({
        success: true,
        message: 'Login successful.',
        data: result,
      });
    } catch (error) {
      res.status(401).json({ success: false, message: error.message });
    }
  },

  async getMe(req, res, next) {
    try {
      res.status(200).json({
        success: true,
        data: { user: req.user },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async requestPasswordReset(req, res, next) {
    try {
      const { identifier } = req.body;
      const result = await authService.requestPasswordReset(identifier);
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { phone, code, newPassword } = req.body;
      const result = await authService.resetPassword({ phone, code, newPassword });
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
};
