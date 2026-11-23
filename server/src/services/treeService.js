import prisma from '../database/prisma.js';
import { RelationshipEngine } from './relationshipEngine.js';

export const treeService = {
  /**
   * Get all trees accessible by the user (owned or collaborator)
   */
  async getUserTrees(userId) {
    const trees = await prisma.familyTree.findMany({
      where: {
        OR: [
          { ownerUserId: userId },
          { permissions: { some: { userId } } },
        ],
      },
      include: {
        owner: {
          select: { id: true, fullName: true, email: true },
        },
        _count: {
          select: {
            members: true,
            relationships: true,
            connectionRequests: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return trees;
  },

  /**
   * Get complete details of a family tree
   */
  async getTreeById(treeId) {
    const tree = await prisma.familyTree.findUnique({
      where: { id: treeId },
      include: {
        owner: {
          select: { id: true, fullName: true, email: true },
        },
        members: {
          include: {
            linkedUser: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                profile: true,
              },
            },
          },
        },
        relationships: {
          include: {
            sourceMember: { select: { id: true, fullName: true } },
            targetMember: { select: { id: true, fullName: true } },
          },
        },
        permissions: {
          include: {
            user: { select: { id: true, fullName: true, email: true } },
          },
        },
      },
    });

    return tree;
  },

  /**
   * Create a new family tree with the current user as the starting node
   */
  async createTree(userId, { name, description, visibility = 'PRIVATE' }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) throw new Error('User not found.');

    const treeName = name?.trim() || `${user.fullName}'s Family Tree`;

    // Create tree in transaction
    const result = await prisma.$transaction(async (tx) => {
      const tree = await tx.familyTree.create({
        data: {
          ownerUserId: userId,
          name: treeName,
          description: description?.trim() || 'Our multi-generational family tree.',
          visibility,
          permissions: {
            create: {
              userId,
              role: 'OWNER',
            },
          },
        },
      });

      // Automatically create root member for the authenticated user
      const rootMember = await tx.familyMember.create({
        data: {
          familyTreeId: tree.id,
          linkedUserId: userId,
          fullName: user.fullName,
          profilePhoto: user.profile?.profilePhoto || null,
          dateOfBirth: user.profile?.dateOfBirth || null,
          gender: null,
          livingStatus: 'LIVING',
          biography: user.profile?.bio || 'Family tree root member.',
          createdByUserId: userId,
          verificationStatus: 'VERIFIED',
          generation: 0,
        },
      });

      return { tree, rootMember };
    });

    return result;
  },

  /**
   * Add a family member to the tree with relationships
   */
  async addFamilyMember(userId, treeId, memberData) {
    const {
      fullName,
      gender,
      dateOfBirth,
      livingStatus = 'LIVING',
      biography,
      profilePhoto,
      linkedUserId,
      relatedToMemberId,
      relationshipType, // 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Spouse', 'Grandfather', 'Grandmother', etc.
    } = memberData;

    if (!fullName || !fullName.trim()) {
      throw new Error('Family member name is required.');
    }

    const tree = await prisma.familyTree.findUnique({
      where: { id: treeId },
    });
    if (!tree) throw new Error('Family tree not found.');

    // Calculate generation level
    let targetGeneration = 0;
    let relatedMember = null;

    if (relatedToMemberId) {
      relatedMember = await prisma.familyMember.findFirst({
        where: { id: relatedToMemberId, familyTreeId: treeId },
      });
      if (!relatedMember) {
        throw new Error('The referenced relative does not exist in this family tree.');
      }

      const relUpper = (relationshipType || '').toUpperCase();
      if (['FATHER', 'MOTHER', 'PARENT'].includes(relUpper)) {
        targetGeneration = relatedMember.generation - 1;
      } else if (['SON', 'DAUGHTER', 'CHILD'].includes(relUpper)) {
        targetGeneration = relatedMember.generation + 1;
      } else if (['GRANDFATHER', 'GRANDMOTHER', 'GRANDPARENT'].includes(relUpper)) {
        targetGeneration = relatedMember.generation - 2;
      } else if (['GRANDSON', 'GRANDDAUGHTER', 'GRANDCHILD'].includes(relUpper)) {
        targetGeneration = relatedMember.generation + 2;
      } else {
        // SPOUSE, SIBLING, BROTHER, SISTER
        targetGeneration = relatedMember.generation;
      }
    }

    // Determine verification status
    let verificationStatus = 'UNVERIFIED';
    if (linkedUserId) {
      verificationStatus = 'PENDING';
    }

    // Create member and relationships in transaction
    const newMember = await prisma.$transaction(async (tx) => {
      const createdMember = await tx.familyMember.create({
        data: {
          familyTreeId: treeId,
          linkedUserId: linkedUserId || null,
          fullName: fullName.trim(),
          gender: gender || null,
          dateOfBirth: dateOfBirth || null,
          livingStatus: livingStatus || 'LIVING',
          biography: biography?.trim() || null,
          profilePhoto: profilePhoto || null,
          createdByUserId: userId,
          verificationStatus,
          generation: targetGeneration,
        },
      });

      if (relatedMember && relationshipType) {
        const relType = relationshipType.toUpperCase();

        if (['FATHER', 'MOTHER', 'PARENT'].includes(relType)) {
          // New member is parent of relatedMember
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: createdMember.id,
              targetMemberId: relatedMember.id,
              relationshipType: 'PARENT_OF',
              createdByUserId: userId,
            },
          });
        } else if (['SON', 'DAUGHTER', 'CHILD'].includes(relType)) {
          // New member is child of relatedMember (relatedMember is parent)
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: relatedMember.id,
              targetMemberId: createdMember.id,
              relationshipType: 'PARENT_OF',
              createdByUserId: userId,
            },
          });
        } else if (['SPOUSE', 'HUSBAND', 'WIFE'].includes(relType)) {
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: createdMember.id,
              targetMemberId: relatedMember.id,
              relationshipType: 'SPOUSE_OF',
              createdByUserId: userId,
            },
          });
        } else if (['BROTHER', 'SISTER', 'SIBLING'].includes(relType)) {
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: createdMember.id,
              targetMemberId: relatedMember.id,
              relationshipType: 'SIBLING_OF',
              createdByUserId: userId,
            },
          });

          // Connect to the same parents if relatedMember has parents in tree
          const existingParents = await tx.relationship.findMany({
            where: {
              familyTreeId: treeId,
              targetMemberId: relatedMember.id,
              relationshipType: 'PARENT_OF',
            },
          });

          for (const p of existingParents) {
            await tx.relationship.create({
              data: {
                familyTreeId: treeId,
                sourceMemberId: p.sourceMemberId,
                targetMemberId: createdMember.id,
                relationshipType: 'PARENT_OF',
                createdByUserId: userId,
              },
            }).catch(() => {});
          }
        } else if (['GRANDFATHER', 'GRANDMOTHER', 'GRANDPARENT'].includes(relType)) {
          // Create parent relationship if direct parent exists, or intermediate relation
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: createdMember.id,
              targetMemberId: relatedMember.id,
              relationshipType: 'PARENT_OF',
              createdByUserId: userId,
            },
          }).catch(() => {});
        } else {
          // Default generic sibling / relative
          await tx.relationship.create({
            data: {
              familyTreeId: treeId,
              sourceMemberId: createdMember.id,
              targetMemberId: relatedMember.id,
              relationshipType: 'SIBLING_OF',
              createdByUserId: userId,
            },
          }).catch(() => {});
        }
      }

      return createdMember;
    });

    return newMember;
  },

  /**
   * Update details of a family member
   */
  async updateFamilyMember(userId, treeId, memberId, data) {
    const member = await prisma.familyMember.findFirst({
      where: { id: memberId, familyTreeId: treeId },
    });
    if (!member) throw new Error('Member not found.');

    const updated = await prisma.familyMember.update({
      where: { id: memberId },
      data: {
        fullName: data.fullName !== undefined ? data.fullName.trim() : member.fullName,
        gender: data.gender !== undefined ? data.gender : member.gender,
        dateOfBirth: data.dateOfBirth !== undefined ? data.dateOfBirth : member.dateOfBirth,
        livingStatus: data.livingStatus !== undefined ? data.livingStatus : member.livingStatus,
        biography: data.biography !== undefined ? data.biography?.trim() : member.biography,
        profilePhoto: data.profilePhoto !== undefined ? data.profilePhoto : member.profilePhoto,
      },
    });

    return updated;
  },

  /**
   * Delete a family member from tree
   */
  async deleteFamilyMember(userId, treeId, memberId) {
    const member = await prisma.familyMember.findFirst({
      where: { id: memberId, familyTreeId: treeId },
    });
    if (!member) throw new Error('Member not found.');

    await prisma.familyMember.delete({
      where: { id: memberId },
    });

    return { success: true, message: 'Family member removed from tree.' };
  },

  /**
   * Compute full React Flow nodes and edges layout with generational coordinates
   */
  async getTreeVisualLayout(treeId) {
    const tree = await treeService.getTreeById(treeId);
    if (!tree) throw new Error('Tree not found.');

    const { members, relationships } = tree;

    // Group members by generation level
    const generationsMap = new Map();
    members.forEach((m) => {
      const gen = m.generation || 0;
      if (!generationsMap.has(gen)) {
        generationsMap.set(gen, []);
      }
      generationsMap.get(gen).push(m);
    });

    // Sort generation levels from top (oldest/ancestors) to bottom (descendants)
    const sortedGens = Array.from(generationsMap.keys()).sort((a, b) => a - b);

    const HORIZONTAL_SPACING = 280;
    const VERTICAL_SPACING = 200;

    const nodes = [];

    sortedGens.forEach((gen, rowIdx) => {
      const genMembers = generationsMap.get(gen);
      const totalInGen = genMembers.length;
      const startX = -((totalInGen - 1) * HORIZONTAL_SPACING) / 2;

      genMembers.forEach((member, colIdx) => {
        const x = startX + colIdx * HORIZONTAL_SPACING + 400; // Centered offset
        const y = rowIdx * VERTICAL_SPACING + 100;

        nodes.push({
          id: member.id,
          type: 'familyMember',
          position: { x, y },
          data: {
            id: member.id,
            fullName: member.fullName,
            gender: member.gender,
            dateOfBirth: member.dateOfBirth,
            livingStatus: member.livingStatus,
            biography: member.biography,
            profilePhoto: member.profilePhoto,
            verificationStatus: member.verificationStatus,
            linkedUserId: member.linkedUserId,
            generation: member.generation,
            linkedUser: member.linkedUser,
          },
        });
      });
    });

    // Edges
    const edges = relationships.map((rel) => {
      let strokeColor = '#1B3B2B'; // Forest Green
      let strokeDasharray = undefined;
      let label = '';

      if (rel.relationshipType === 'PARENT_OF') {
        label = 'Parent of';
        strokeColor = '#1B3B2B';
      } else if (rel.relationshipType === 'SPOUSE_OF') {
        label = 'Spouse';
        strokeColor = '#C59B27'; // Gold
        strokeDasharray = '5,5';
      } else if (rel.relationshipType === 'SIBLING_OF') {
        label = 'Sibling';
        strokeColor = '#4B7B61';
        strokeDasharray = '3,3';
      }

      return {
        id: `edge-${rel.id}`,
        source: rel.sourceMemberId,
        target: rel.targetMemberId,
        type: 'smoothstep',
        animated: rel.verificationStatus === 'VERIFIED',
        label,
        style: {
          stroke: strokeColor,
          strokeWidth: 2,
          strokeDasharray,
        },
        data: {
          relationshipType: rel.relationshipType,
          verificationStatus: rel.verificationStatus,
        },
      };
    });

    return {
      tree: {
        id: tree.id,
        name: tree.name,
        description: tree.description,
        visibility: tree.visibility,
        owner: tree.owner,
      },
      nodes,
      edges,
    };
  },
};
