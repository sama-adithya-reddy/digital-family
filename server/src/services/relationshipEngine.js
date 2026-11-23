/**
 * Digital Family Relationship Engine
 * Graph-based traversal and relationship resolution algorithm.
 * Uses Breadth-First Search (BFS) to find the shortest relational path between two members,
 * and interprets the path into natural, meaningful human-readable descriptions.
 */

export class RelationshipEngine {
  /**
   * Build an undirected/reciprocal relational graph from members and relationships
   */
  static buildGraph(members, relationships) {
    const graph = new Map();
    const memberMap = new Map();

    members.forEach((m) => {
      memberMap.set(m.id, m);
      graph.set(m.id, []);
    });

    relationships.forEach((rel) => {
      const src = rel.sourceMemberId;
      const tgt = rel.targetMemberId;
      const type = rel.relationshipType.toUpperCase();

      if (!graph.has(src) || !graph.has(tgt)) return;

      // Add direct and reciprocal relational edges
      if (type === 'PARENT_OF') {
        graph.get(src).push({ to: tgt, type: 'PARENT_OF', role: 'CHILD' });
        graph.get(tgt).push({ to: src, type: 'CHILD_OF', role: 'PARENT' });
      } else if (type === 'CHILD_OF') {
        graph.get(src).push({ to: tgt, type: 'CHILD_OF', role: 'PARENT' });
        graph.get(tgt).push({ to: src, type: 'PARENT_OF', role: 'CHILD' });
      } else if (type === 'SPOUSE_OF') {
        graph.get(src).push({ to: tgt, type: 'SPOUSE_OF', role: 'SPOUSE' });
        graph.get(tgt).push({ to: src, type: 'SPOUSE_OF', role: 'SPOUSE' });
      } else if (type === 'SIBLING_OF') {
        graph.get(src).push({ to: tgt, type: 'SIBLING_OF', role: 'SIBLING' });
        graph.get(tgt).push({ to: src, type: 'SIBLING_OF', role: 'SIBLING' });
      }
    });

    return { graph, memberMap };
  }

  /**
   * Breadth-First Search (BFS) to find the shortest relationship path
   */
  static findPath(graph, startId, targetId) {
    if (startId === targetId) return [];

    const queue = [[{ id: startId, role: 'SELF' }]];
    const visited = new Set([startId]);

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      const neighbors = graph.get(current.id) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor.to)) {
          visited.add(neighbor.to);
          const newPath = [...path, { id: neighbor.to, role: neighbor.role }];
          if (neighbor.to === targetId) {
            return newPath;
          }
          queue.push(newPath);
        }
      }
    }

    return null; // No connection found
  }

  /**
   * Interpret a graph path into human-readable relationship description
   */
  static describeRelationship(path, memberMap) {
    if (!path) {
      return {
        connected: false,
        summary: 'No direct relationship path found in this family tree.',
        details: [],
      };
    }

    if (path.length <= 1) {
      return {
        connected: true,
        summary: 'Self (Same person)',
        details: [],
      };
    }

    const steps = [];
    const roles = [];

    for (let i = 1; i < path.length; i++) {
      const member = memberMap.get(path[i].id);
      const role = path[i].role;
      roles.push(role);
      steps.push({
        memberId: member.id,
        name: member.fullName,
        gender: member.gender,
        role: role,
      });
    }

    const targetMember = memberMap.get(path[path.length - 1].id);
    const targetGender = targetMember?.gender?.toUpperCase() || '';
    const rolesSignature = roles.join('->');

    let summary = '';
    let explanation = '';

    // Direct mappings based on relational path signature
    switch (rolesSignature) {
      case 'PARENT':
        summary = targetGender === 'MALE' ? 'Father' : targetGender === 'FEMALE' ? 'Mother' : 'Parent';
        break;
      case 'CHILD':
        summary = targetGender === 'MALE' ? 'Son' : targetGender === 'FEMALE' ? 'Daughter' : 'Child';
        break;
      case 'SPOUSE':
        summary = targetGender === 'MALE' ? 'Husband' : targetGender === 'FEMALE' ? 'Wife' : 'Spouse';
        break;
      case 'SIBLING':
        summary = targetGender === 'MALE' ? 'Brother' : targetGender === 'FEMALE' ? 'Sister' : 'Sibling';
        break;
      case 'PARENT->PARENT':
        summary = targetGender === 'MALE' ? 'Grandfather' : targetGender === 'FEMALE' ? 'Grandmother' : 'Grandparent';
        explanation = `Connected through your parent ${steps[0].name}.`;
        break;
      case 'PARENT->PARENT->PARENT':
        summary = targetGender === 'MALE' ? 'Great-Grandfather' : targetGender === 'FEMALE' ? 'Great-Grandmother' : 'Great-Grandparent';
        explanation = `Connected through your grandparent ${steps[1].name}.`;
        break;
      case 'CHILD->CHILD':
        summary = targetGender === 'MALE' ? 'Grandson' : targetGender === 'FEMALE' ? 'Granddaughter' : 'Grandchild';
        explanation = `Connected through your child ${steps[0].name}.`;
        break;
      case 'PARENT->SIBLING':
        summary = targetGender === 'MALE' ? 'Uncle' : targetGender === 'FEMALE' ? 'Aunt' : 'Uncle / Aunt';
        explanation = `Your parent's sibling (${steps[0].name}'s ${summary.toLowerCase()}).`;
        break;
      case 'PARENT->SIBLING->CHILD':
        summary = 'Cousin';
        explanation = `Connected through your ${steps[0].name} and aunt/uncle ${steps[1].name}.`;
        break;
      case 'SIBLING->CHILD':
        summary = targetGender === 'MALE' ? 'Nephew' : targetGender === 'FEMALE' ? 'Niece' : 'Niece / Nephew';
        explanation = `Child of your sibling ${steps[0].name}.`;
        break;
      case 'PARENT->SPOUSE':
        summary = 'Stepparent / Parent';
        break;
      case 'SPOUSE->PARENT':
        summary = targetGender === 'MALE' ? 'Father-in-law' : targetGender === 'FEMALE' ? 'Mother-in-law' : 'Parent-in-law';
        break;
      case 'SPOUSE->SIBLING':
        summary = targetGender === 'MALE' ? 'Brother-in-law' : targetGender === 'FEMALE' ? 'Sister-in-law' : 'Sibling-in-law';
        break;
      default:
        // Multi-generational or extended connection
        const intermediate = steps.length > 2 ? steps[Math.floor(steps.length / 2)].name : steps[0].name;
        summary = `Related (${steps.length} degrees of connection)`;
        explanation = `Connected through ${intermediate} across ${steps.length} family branches.`;
        break;
    }

    return {
      connected: true,
      summary,
      explanation: explanation || `Connected in ${steps.length} step${steps.length > 1 ? 's' : ''}.`,
      pathSteps: steps,
      rolesSequence: roles,
    };
  }

  /**
   * Main entry point to calculate relationship between two members in a tree
   */
  static getRelationshipBetweenMembers(members, relationships, startId, targetId) {
    const { graph, memberMap } = RelationshipEngine.buildGraph(members, relationships);
    const path = RelationshipEngine.findPath(graph, startId, targetId);
    return RelationshipEngine.describeRelationship(path, memberMap);
  }
}
