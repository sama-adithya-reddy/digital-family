import { Router } from 'express';
import { treeController } from '../controllers/treeController.js';
import { authenticate } from '../middleware/auth.js';
import { requireTreeAccess } from '../middleware/permissions.js';

const router = Router();

// All tree routes require authentication
router.use(authenticate);

router.get('/my-trees', treeController.getMyTrees);
router.post('/', treeController.createTree);

// Tree-scoped routes
router.get('/:treeId', requireTreeAccess('VIEWER'), treeController.getTreeDetails);
router.get('/:treeId/layout', requireTreeAccess('VIEWER'), treeController.getVisualLayout);
router.get('/:treeId/relationship', requireTreeAccess('VIEWER'), treeController.calculateRelationship);

router.post('/:treeId/members', requireTreeAccess('COLLABORATOR'), treeController.addMember);
router.put('/:treeId/members/:memberId', requireTreeAccess('COLLABORATOR'), treeController.updateMember);
router.delete('/:treeId/members/:memberId', requireTreeAccess('COLLABORATOR'), treeController.deleteMember);

export default router;
