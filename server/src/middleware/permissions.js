import prisma from '../database/prisma.js';

/**
 * Middleware to ensure the authenticated user has access to a specific family tree.
 * Roles: OWNER, COLLABORATOR, VIEWER
 */
export const requireTreeAccess = (minRole = 'VIEWER') => {
  return async (req, res, next) => {
    try {
      const treeId = req.params.treeId || req.body.familyTreeId || req.params.id;
      const userId = req.user.id;

      if (!treeId) {
        return res.status(400).json({
          success: false,
          message: 'Family tree identifier is required.',
        });
      }

      const tree = await prisma.familyTree.findUnique({
        where: { id: treeId },
        include: {
          permissions: true,
        },
      });

      if (!tree) {
        return res.status(404).json({
          success: false,
          message: 'Family tree not found.',
        });
      }

      // Check if user is tree owner
      if (tree.ownerUserId === userId) {
        req.tree = tree;
        req.userTreeRole = 'OWNER';
        return next();
      }

      // Check explicit permissions
      const permission = tree.permissions.find((p) => p.userId === userId);
      if (permission) {
        if (minRole === 'OWNER') {
          return res.status(403).json({
            success: false,
            message: 'Only the tree owner has permission to perform this action.',
          });
        }
        if (minRole === 'COLLABORATOR' && permission.role === 'VIEWER') {
          return res.status(403).json({
            success: false,
            message: 'You have view-only access to this family tree.',
          });
        }
        req.tree = tree;
        req.userTreeRole = permission.role;
        return next();
      }

      // Check public visibility if viewer is sufficient
      if (minRole === 'VIEWER' && tree.visibility === 'PUBLIC') {
        req.tree = tree;
        req.userTreeRole = 'PUBLIC_VIEWER';
        return next();
      }

      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this private family tree.',
      });
    } catch (error) {
      console.error('Tree access permission check failed:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal permission check error.',
      });
    }
  };
};
