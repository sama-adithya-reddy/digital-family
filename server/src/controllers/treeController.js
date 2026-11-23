import { treeService } from '../services/treeService.js';
import { RelationshipEngine } from '../services/relationshipEngine.js';

export const treeController = {
  async getMyTrees(req, res, next) {
    try {
      const trees = await treeService.getUserTrees(req.user.id);
      res.status(200).json({ success: true, data: trees });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async createTree(req, res, next) {
    try {
      const { name, description, visibility } = req.body;
      const result = await treeService.createTree(req.user.id, {
        name,
        description,
        visibility,
      });
      res.status(201).json({
        success: true,
        message: 'Family tree created successfully.',
        data: result,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async getTreeDetails(req, res, next) {
    try {
      const { treeId } = req.params;
      const tree = await treeService.getTreeById(treeId);
      if (!tree) {
        return res.status(404).json({ success: false, message: 'Tree not found.' });
      }
      res.status(200).json({ success: true, data: tree });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async getVisualLayout(req, res, next) {
    try {
      const { treeId } = req.params;
      const layout = await treeService.getTreeVisualLayout(treeId);
      res.status(200).json({ success: true, data: layout });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async addMember(req, res, next) {
    try {
      const { treeId } = req.params;
      const newMember = await treeService.addFamilyMember(req.user.id, treeId, req.body);
      res.status(201).json({
        success: true,
        message: `${newMember.fullName} was added to the family tree.`,
        data: newMember,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async updateMember(req, res, next) {
    try {
      const { treeId, memberId } = req.params;
      const updated = await treeService.updateFamilyMember(req.user.id, treeId, memberId, req.body);
      res.status(200).json({
        success: true,
        message: 'Family member profile updated.',
        data: updated,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async deleteMember(req, res, next) {
    try {
      const { treeId, memberId } = req.params;
      const result = await treeService.deleteFamilyMember(req.user.id, treeId, memberId);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async calculateRelationship(req, res, next) {
    try {
      const { treeId } = req.params;
      const { sourceMemberId, targetMemberId } = req.query;

      if (!sourceMemberId || !targetMemberId) {
        return res.status(400).json({
          success: false,
          message: 'Both sourceMemberId and targetMemberId are required query parameters.',
        });
      }

      const tree = await treeService.getTreeById(treeId);
      if (!tree) {
        return res.status(404).json({ success: false, message: 'Tree not found.' });
      }

      const relationship = RelationshipEngine.getRelationshipBetweenMembers(
        tree.members,
        tree.relationships,
        sourceMemberId,
        targetMemberId
      );

      res.status(200).json({ success: true, data: relationship });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};
