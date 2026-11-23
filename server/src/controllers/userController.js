import prisma from '../database/prisma.js';

export const userController = {
  async getProfile(req, res, next) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { profile: true },
      });
      const { passwordHash, ...safe } = user;
      res.status(200).json({ success: true, data: safe });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async updateProfile(req, res, next) {
    try {
      const { fullName, bio, dateOfBirth, profilePhoto, privacyLevel } = req.body;

      const updated = await prisma.$transaction(async (tx) => {
        if (fullName) {
          await tx.user.update({
            where: { id: req.user.id },
            data: { fullName: fullName.trim() },
          });
        }

        const profile = await tx.userProfile.upsert({
          where: { userId: req.user.id },
          update: {
            bio: bio !== undefined ? bio?.trim() : undefined,
            dateOfBirth: dateOfBirth !== undefined ? dateOfBirth : undefined,
            profilePhoto: profilePhoto !== undefined ? profilePhoto : undefined,
            privacyLevel: privacyLevel !== undefined ? privacyLevel : undefined,
          },
          create: {
            userId: req.user.id,
            bio: bio?.trim(),
            dateOfBirth,
            profilePhoto,
            privacyLevel: privacyLevel || 'FAMILY_ONLY',
          },
        });

        return profile;
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async deleteAccount(req, res, next) {
    try {
      await prisma.user.delete({
        where: { id: req.user.id },
      });
      res.status(200).json({
        success: true,
        message: 'Your account and personal data have been completely deleted.',
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};
