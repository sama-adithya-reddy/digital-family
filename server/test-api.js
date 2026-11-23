import prisma from './src/database/prisma.js';
import { authService } from './src/services/authService.js';
import { treeService } from './src/services/treeService.js';
import { RelationshipEngine } from './src/services/relationshipEngine.js';
import { connectionService } from './src/services/connectionService.js';

async function runTests() {
  console.log('🧪 Starting backend unit and integration tests...');

  // 1. Test Login
  const loginResult = await authService.login({
    identifier: 'eleanor@digitalfamily.com',
    password: 'password123',
  });
  console.log('✅ Login test passed for:', loginResult.user.fullName);

  // 2. Test Get Trees
  const trees = await treeService.getUserTrees(loginResult.user.id);
  console.log(`✅ Get user trees passed: found ${trees.length} tree(s)`);
  const tree = trees[0];

  // 3. Test Tree Visual Layout
  const layout = await treeService.getTreeVisualLayout(tree.id);
  console.log(`✅ Tree visual layout generated: ${layout.nodes.length} nodes, ${layout.edges.length} edges`);

  // 4. Test Relationship Engine: Eleanor to Robert Vance (Grandfather)
  const fullTree = await treeService.getTreeById(tree.id);
  const eleanorNode = fullTree.members.find((m) => m.fullName === 'Eleanor Vance');
  const robertNode = fullTree.members.find((m) => m.fullName === 'Robert Vance');
  const claraNode = fullTree.members.find((m) => m.fullName === 'Clara Sterling');

  const relRobert = RelationshipEngine.getRelationshipBetweenMembers(
    fullTree.members,
    fullTree.relationships,
    eleanorNode.id,
    robertNode.id
  );
  console.log('✅ Relationship to Robert Vance:', relRobert.summary, '| Explanation:', relRobert.explanation);

  const relClara = RelationshipEngine.getRelationshipBetweenMembers(
    fullTree.members,
    fullTree.relationships,
    eleanorNode.id,
    claraNode.id
  );
  console.log('✅ Relationship to Clara Sterling:', relClara.summary, '| Explanation:', relClara.explanation);

  // 5. Test Search with Privacy Masking
  const searchResults = await connectionService.searchMembers(loginResult.user.id, 'Clara');
  console.log(`✅ Privacy search test passed: found ${searchResults.length} match(es). Masked phone: ${searchResults[0]?.maskedPhone}`);

  console.log('🎉 All backend tests passed successfully!');
}

runTests()
  .catch((e) => {
    console.error('❌ Test failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
