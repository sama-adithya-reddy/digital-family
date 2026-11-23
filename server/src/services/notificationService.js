import prisma from '../database/prisma.js';

export const notificationService = {
  /**
   * Get notifications for a user
   */
  async getUserNotifications(userId) {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, read: false },
    });

    return { notifications, unreadCount };
  },

  /**
   * Mark a specific notification as read
   */
  async markAsRead(userId, notificationId) {
    const notification = await prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new Error('Notification not found.');
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    return updated;
  },

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId) {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    return { success: true, message: 'All notifications marked as read.' };
  },
};
