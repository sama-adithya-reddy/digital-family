import { notificationService } from '../services/notificationService.js';

export const notificationController = {
  async getNotifications(req, res, next) {
    try {
      const data = await notificationService.getUserNotifications(req.user.id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async markOne(req, res, next) {
    try {
      const { notificationId } = req.params;
      const updated = await notificationService.markAsRead(req.user.id, notificationId);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async markAll(req, res, next) {
    try {
      const result = await notificationService.markAllAsRead(req.user.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};
