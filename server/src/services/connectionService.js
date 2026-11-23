import prisma from '../database/prisma.js';

export const connectionService = {
  /**
   * Search registered accounts with strict privacy protection.
   * Private phone numbers and sensitive contact details are never exposed unmasked.
   */
  async searchMembers(currentUserId, query) {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const cleanQuery = query.trim();
    const cleanPhone = cleanQuery.replace(/\D/g, '');

    const users = await prisma.user.findMany({
      where: {
        id: { not: currentUserId }, // Exclude self
        OR: [
          { fullName: { contains: cleanQuery } },
          cleanPhone.length >= 3 ? { phone: { contains: cleanPhone } } : {},
        ],
      },
      select: {
        id: true,
        fullName: true,
        phone: true,
        profile: {
          select: {
            profilePhoto: true,
            bio: true,
            privacyLevel: true,
          },
        },
        _count: {
          select: {
            ownedTrees: true,
          },
        },
      },
      take: 20,
    });

    // Check existing connection request statuses with current user
    const userIds = users.map((u) => u.id);
    const existingRequests = await prisma.connectionRequest.findMany({
      where: {
        OR: [
          { requesterUserId: currentUserId, targetUserId: { in: userIds } },
          { requesterUserId: { in: userIds }, targetUserId: currentUserId },
        ],
      },
    });

    return users.map((u) => {
      // Mask phone number for privacy: e.g. +123****7890
      const phoneDigits = u.phone;
      const maskedPhone =
        phoneDigits.length > 5
          ? `${phoneDigits.slice(0, 3)}****${phoneDigits.slice(-2)}`
          : 'Protected';

      // Find any active request between current user and target
      const request = existingRequests.find(
        (r) =>
          (r.requesterUserId === currentUserId && r.targetUserId === u.id) ||
          (r.requesterUserId === u.id && r.targetUserId === currentUserId)
      );

      return {
        id: u.id,
        fullName: u.fullName,
        maskedPhone,
        profilePhoto: u.profile?.profilePhoto || null,
        bio: u.profile?.privacyLevel !== 'PRIVATE' ? u.profile?.bio : null,
        treeCount: u._count.ownedTrees,
        connectionStatus: request ? request.status : 'NONE',
        requestId: request ? request.id : null,
        isRequester: request ? request.requesterUserId === currentUserId : false,
      };
    });
  },

  /**
   * Send a new connection request to a registered user
   */
  async sendRequest(requesterUserId, { targetUserId, familyTreeId, memberId, proposedRelationship, message }) {
    if (requesterUserId === targetUserId) {
      throw new Error('You cannot send a connection request to yourself.');
    }

    if (!proposedRelationship) {
      throw new Error('Proposed relationship is required (e.g. Brother, Cousin, Mother).');
    }

    // Verify target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!targetUser) {
      throw new Error('Target user does not exist.');
    }

    // Verify requester
    const requester = await prisma.user.findUnique({
      where: { id: requesterUserId },
    });

    // Verify family tree
    const tree = await prisma.familyTree.findUnique({
      where: { id: familyTreeId },
    });
    if (!tree) {
      throw new Error('Family tree not found.');
    }

    // Check for duplicate pending requests
    const existing = await prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { requesterUserId, targetUserId, status: 'PENDING' },
          { requesterUserId: targetUserId, targetUserId: requesterUserId, status: 'PENDING' },
        ],
      },
    });

    if (existing) {
      throw new Error('A connection request between these accounts is already pending.');
    }

    // Create request
    const request = await prisma.connectionRequest.create({
      data: {
        requesterUserId,
        targetUserId,
        familyTreeId,
        sourceMemberId: memberId || null,
        proposedRelationship: proposedRelationship.trim(),
        message: message?.trim() || `I would like to connect as your ${proposedRelationship}.`,
        status: 'PENDING',
      },
      include: {
        requesterUser: {
          select: { id: true, fullName: true, email: true, profile: true },
        },
        familyTree: {
          select: { id: true, name: true },
        },
      },
    });

    // If a member node was specified on requester's tree, update verification status to PENDING
    if (memberId) {
      await prisma.familyMember.update({
        where: { id: memberId },
        data: {
          linkedUserId: targetUserId,
          verificationStatus: 'PENDING',
        },
      }).catch(() => {});
    }

    // Create in-app notification for the recipient
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'CONNECTION_REQUEST',
        title: 'New Family Connection Request',
        message: `${requester.fullName} has requested to connect with you as ${proposedRelationship} in "${tree.name}".`,
        relatedEntityId: request.id,
      },
    });

    return request;
  },

  /**
   * Get all incoming, sent, and accepted connection requests for current user
   */
  async getUserRequests(userId) {
    const [incoming, sent, accepted] = await Promise.all([
      prisma.connectionRequest.findMany({
        where: { targetUserId: userId, status: 'PENDING' },
        include: {
          requesterUser: {
            select: { id: true, fullName: true, phone: true, profile: true },
          },
          familyTree: { select: { id: true, name: true } },
          sourceMember: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.connectionRequest.findMany({
        where: { requesterUserId: userId, status: 'PENDING' },
        include: {
          targetUser: {
            select: { id: true, fullName: true, phone: true, profile: true },
          },
          familyTree: { select: { id: true, name: true } },
          sourceMember: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.connectionRequest.findMany({
        where: {
          OR: [{ requesterUserId: userId }, { targetUserId: userId }],
          status: 'ACCEPTED',
        },
        include: {
          requesterUser: {
            select: { id: true, fullName: true, profile: true },
          },
          targetUser: {
            select: { id: true, fullName: true, profile: true },
          },
          familyTree: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    return { incoming, sent, accepted };
  },

  /**
   * Respond to connection request (Accept or Reject)
   */
  async respondToRequest(userId, requestId, action) {
    const request = await prisma.connectionRequest.findUnique({
      where: { id: requestId },
      include: {
        requesterUser: true,
        targetUser: true,
        familyTree: true,
      },
    });

    if (!request) {
      throw new Error('Connection request not found.');
    }

    if (request.targetUserId !== userId) {
      throw new Error('You are not authorized to respond to this connection request.');
    }

    if (request.status !== 'PENDING') {
      throw new Error(`This request has already been ${request.status.toLowerCase()}.`);
    }

    if (action === 'ACCEPT') {
      const updated = await prisma.$transaction(async (tx) => {
        // Update request status
        const reqResult = await tx.connectionRequest.update({
          where: { id: requestId },
          data: { status: 'ACCEPTED' },
        });

        // If sourceMemberId exists in tree, mark it as verified
        if (request.sourceMemberId) {
          await tx.familyMember.update({
            where: { id: request.sourceMemberId },
            data: {
              linkedUserId: userId,
              verificationStatus: 'VERIFIED',
            },
          });

          // Mark connected relationships as verified
          await tx.relationship.updateMany({
            where: {
              familyTreeId: request.familyTreeId,
              OR: [
                { sourceMemberId: request.sourceMemberId },
                { targetMemberId: request.sourceMemberId },
              ],
            },
            data: {
              verificationStatus: 'VERIFIED',
            },
          });
        }

        // Add collaborator permission for the connected relative
        await tx.treePermission.upsert({
          where: {
            familyTreeId_userId: {
              familyTreeId: request.familyTreeId,
              userId,
            },
          },
          update: { role: 'COLLABORATOR' },
          create: {
            familyTreeId: request.familyTreeId,
            userId,
            role: 'COLLABORATOR',
          },
        });

        // Notify requester that their request was accepted
        await tx.notification.create({
          data: {
            userId: request.requesterUserId,
            type: 'REQUEST_ACCEPTED',
            title: 'Connection Request Accepted!',
            message: `${request.targetUser.fullName} accepted your connection request as ${request.proposedRelationship}. Your family tree is now collaboratively verified.`,
            relatedEntityId: requestId,
          },
        });

        return reqResult;
      });

      return { success: true, message: 'Connection request accepted.', request: updated };
    } else if (action === 'REJECT') {
      const updated = await prisma.$transaction(async (tx) => {
        const reqResult = await tx.connectionRequest.update({
          where: { id: requestId },
          data: { status: 'REJECTED' },
        });

        if (request.sourceMemberId) {
          await tx.familyMember.update({
            where: { id: request.sourceMemberId },
            data: {
              verificationStatus: 'UNVERIFIED',
            },
          });
        }

        await tx.notification.create({
          data: {
            userId: request.requesterUserId,
            type: 'REQUEST_REJECTED',
            title: 'Connection Request Update',
            message: `${request.targetUser.fullName} declined the connection request for "${request.familyTree.name}".`,
            relatedEntityId: requestId,
          },
        });

        return reqResult;
      });

      return { success: true, message: 'Connection request rejected.', request: updated };
    } else {
      throw new Error('Invalid action. Must be ACCEPT or REJECT.');
    }
  },

  /**
   * Cancel a pending connection request (requester only)
   */
  async cancelRequest(userId, requestId) {
    const request = await prisma.connectionRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new Error('Request not found.');
    }

    if (request.requesterUserId !== userId) {
      throw new Error('You can only cancel requests you created.');
    }

    await prisma.connectionRequest.update({
      where: { id: requestId },
      data: { status: 'CANCELLED' },
    });

    if (request.sourceMemberId) {
      await prisma.familyMember.update({
        where: { id: request.sourceMemberId },
        data: { verificationStatus: 'UNVERIFIED' },
      }).catch(() => {});
    }

    return { success: true, message: 'Connection request cancelled.' };
  },
};
