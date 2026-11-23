import { connectionService } from '../services/connectionService.js';

export const connectionController = {
  async search(req, res, next) {
    try {
      const { q } = req.query;
      const results = await connectionService.searchMembers(req.user.id, q);
      res.status(200).json({ success: true, data: results });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async sendRequest(req, res, next) {
    try {
      const { targetUserId, familyTreeId, memberId, proposedRelationship, message } = req.body;
      const request = await connectionService.sendRequest(req.user.id, {
        targetUserId,
        familyTreeId,
        memberId,
        proposedRelationship,
        message,
      });
      res.status(201).json({
        success: true,
        message: 'Connection request sent successfully.',
        data: request,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async getRequests(req, res, next) {
    try {
      const requests = await connectionService.getUserRequests(req.user.id);
      res.status(200).json({ success: true, data: requests });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async respond(req, res, next) {
    try {
      const { requestId } = req.params;
      const { action } = req.body; // 'ACCEPT' or 'REJECT'
      const result = await connectionService.respondToRequest(req.user.id, requestId, action);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async cancel(req, res, next) {
    try {
      const { requestId } = req.params;
      const result = await connectionService.cancelRequest(req.user.id, requestId);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },
};
