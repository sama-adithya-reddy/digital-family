import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from './prisma.js';

async function seed() {
  console.log('🌱 Starting Digital Family database seed...');

  // Clean existing tables in proper order
  await prisma.notification.deleteMany({});
  await prisma.connectionRequest.deleteMany({});
  await prisma.relationship.deleteMany({});
  await prisma.familyMember.deleteMany({});
  await prisma.treePermission.deleteMany({});
  await prisma.familyTree.deleteMany({});
  await prisma.userProfile.deleteMany({});
  await prisma.otpVerification.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultPassword = 'password123';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(defaultPassword, salt);

  // 1. Create Demo Users
  console.log('Creating demo registered users...');

  // Eleanor Vance (Main user)
  const eleanor = await prisma.user.create({
    data: {
      fullName: 'Eleanor Vance',
      email: 'eleanor@digitalfamily.com',
      phone: '+1234567890',
      phoneVerified: true,
      passwordHash,
      profile: {
        create: {
          profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
          bio: 'Preserving our family legacy and collecting ancestral photographs across four generations.',
          dateOfBirth: '1990-05-14',
          privacyLevel: 'FAMILY_ONLY',
        },
      },
    },
  });

  // Julian Harrison (Eleanor's brother - connected & verified)
  const julian = await prisma.user.create({
    data: {
      fullName: 'Julian Vance',
      email: 'julian@digitalfamily.com',
      phone: '+1234567891',
      phoneVerified: true,
      passwordHash,
      profile: {
        create: {
          profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          bio: 'Architect, outdoor enthusiast, Eleanor’s younger brother.',
          dateOfBirth: '1993-08-22',
          privacyLevel: 'FAMILY_ONLY',
        },
      },
    },
  });

  // Clara Sterling (Eleanor's cousin - pending connection request)
  const clara = await prisma.user.create({
    data: {
      fullName: 'Clara Sterling',
      email: 'clara@digitalfamily.com',
      phone: '+1234567892',
      phoneVerified: true,
      passwordHash,
      profile: {
        create: {
          profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          bio: 'Historian and cousin on the Harrison branch.',
          dateOfBirth: '1994-11-03',
          privacyLevel: 'FAMILY_ONLY',
        },
      },
    },
  });

  // 2. Create Eleanor's Family Tree
  console.log('Creating Eleanor’s multi-generational family tree...');
  const tree = await prisma.familyTree.create({
    data: {
      ownerUserId: eleanor.id,
      name: 'The Vance & Harrison Family Tree',
      description: 'Generations of stories, heritage, and treasured connections.',
      visibility: 'FAMILY_ONLY',
      permissions: {
        create: [
          { userId: eleanor.id, role: 'OWNER' },
          { userId: julian.id, role: 'COLLABORATOR' },
        ],
      },
    },
  });

  // 3. Create Family Member Nodes across 4 Generations
  console.log('Populating 4 generations of family members...');

  // Generation -2 (Grandparents)
  const mRobert = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Robert Vance',
      gender: 'MALE',
      dateOfBirth: '1928-03-12',
      livingStatus: 'DECEASED',
      biography: 'Civil engineer and veteran. Loved gardening and wood carving.',
      profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: -2,
    },
  });

  const mEvelyn = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Evelyn Vance (née Hayes)',
      gender: 'FEMALE',
      dateOfBirth: '1932-07-19',
      livingStatus: 'DECEASED',
      biography: 'School librarian and poet. Kept the original family recipe collections.',
      profilePhoto: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: -2,
    },
  });

  // Generation -1 (Parents & Uncle)
  const mArthur = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Arthur Vance',
      gender: 'MALE',
      dateOfBirth: '1958-09-10',
      livingStatus: 'LIVING',
      biography: 'Eleanor and Julian’s father. Passionate landscape painter and mentor.',
      profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: -1,
    },
  });

  const mMargaret = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Margaret Vance (née Harrison)',
      gender: 'FEMALE',
      dateOfBirth: '1962-01-25',
      livingStatus: 'LIVING',
      biography: 'Eleanor and Julian’s mother. Pediatrician and family chronicler.',
      profilePhoto: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: -1,
    },
  });

  const mUncleThomas = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Thomas Harrison',
      gender: 'MALE',
      dateOfBirth: '1965-06-14',
      livingStatus: 'LIVING',
      biography: 'Margaret’s younger brother, Clara’s father.',
      profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: -1,
    },
  });

  // Generation 0 (Self, Sibling, Spouse, Cousin)
  const mEleanor = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      linkedUserId: eleanor.id,
      fullName: 'Eleanor Vance',
      gender: 'FEMALE',
      dateOfBirth: '1990-05-14',
      livingStatus: 'LIVING',
      biography: 'Family tree founder. Working on generational digital archive.',
      profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'VERIFIED',
      generation: 0,
    },
  });

  const mJulian = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      linkedUserId: julian.id,
      fullName: 'Julian Vance',
      gender: 'MALE',
      dateOfBirth: '1993-08-22',
      livingStatus: 'LIVING',
      biography: 'Eleanor’s brother. Verified connected account.',
      profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'VERIFIED',
      generation: 0,
    },
  });

  const mDavid = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'David Miller',
      gender: 'MALE',
      dateOfBirth: '1988-12-04',
      livingStatus: 'LIVING',
      biography: 'Eleanor’s husband. Software architect and photographer.',
      profilePhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: 0,
    },
  });

  const mClara = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      linkedUserId: clara.id,
      fullName: 'Clara Sterling',
      gender: 'FEMALE',
      dateOfBirth: '1994-11-03',
      livingStatus: 'LIVING',
      biography: 'Cousin on the Harrison side. Connection request pending.',
      profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'PENDING',
      generation: 0,
    },
  });

  // Generation +1 (Children)
  const mOliver = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Oliver Vance-Miller',
      gender: 'MALE',
      dateOfBirth: '2018-04-16',
      livingStatus: 'LIVING',
      biography: 'Eleanor and David’s curious son. Loves space and dinosaurs.',
      profilePhoto: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: 1,
    },
  });

  const mSophie = await prisma.familyMember.create({
    data: {
      familyTreeId: tree.id,
      fullName: 'Sophie Vance-Miller',
      gender: 'FEMALE',
      dateOfBirth: '2021-09-08',
      livingStatus: 'LIVING',
      biography: 'Eleanor and David’s youngest daughter. Full of energy and laughter.',
      profilePhoto: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=400&q=80',
      createdByUserId: eleanor.id,
      verificationStatus: 'UNVERIFIED',
      generation: 1,
    },
  });

  // 4. Create Relationships
  console.log('Establishing relational links in the graph...');

  // Grandparents -> Arthur
  await prisma.relationship.createMany({
    data: [
      {
        familyTreeId: tree.id,
        sourceMemberId: mRobert.id,
        targetMemberId: mEvelyn.id,
        relationshipType: 'SPOUSE_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mRobert.id,
        targetMemberId: mArthur.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mEvelyn.id,
        targetMemberId: mArthur.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Parents Marriage
      {
        familyTreeId: tree.id,
        sourceMemberId: mArthur.id,
        targetMemberId: mMargaret.id,
        relationshipType: 'SPOUSE_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Parents -> Eleanor
      {
        familyTreeId: tree.id,
        sourceMemberId: mArthur.id,
        targetMemberId: mEleanor.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mMargaret.id,
        targetMemberId: mEleanor.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Parents -> Julian
      {
        familyTreeId: tree.id,
        sourceMemberId: mArthur.id,
        targetMemberId: mJulian.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'VERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mMargaret.id,
        targetMemberId: mJulian.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'VERIFIED',
      },
      // Siblings: Eleanor & Julian
      {
        familyTreeId: tree.id,
        sourceMemberId: mEleanor.id,
        targetMemberId: mJulian.id,
        relationshipType: 'SIBLING_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'VERIFIED',
      },
      // Margaret & Thomas (Siblings)
      {
        familyTreeId: tree.id,
        sourceMemberId: mMargaret.id,
        targetMemberId: mUncleThomas.id,
        relationshipType: 'SIBLING_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Thomas -> Clara (Father -> Daughter)
      {
        familyTreeId: tree.id,
        sourceMemberId: mUncleThomas.id,
        targetMemberId: mClara.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Eleanor & David (Spouses)
      {
        familyTreeId: tree.id,
        sourceMemberId: mEleanor.id,
        targetMemberId: mDavid.id,
        relationshipType: 'SPOUSE_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Eleanor & David -> Oliver
      {
        familyTreeId: tree.id,
        sourceMemberId: mEleanor.id,
        targetMemberId: mOliver.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mDavid.id,
        targetMemberId: mOliver.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Eleanor & David -> Sophie
      {
        familyTreeId: tree.id,
        sourceMemberId: mEleanor.id,
        targetMemberId: mSophie.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      {
        familyTreeId: tree.id,
        sourceMemberId: mDavid.id,
        targetMemberId: mSophie.id,
        relationshipType: 'PARENT_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
      // Oliver & Sophie (Siblings)
      {
        familyTreeId: tree.id,
        sourceMemberId: mOliver.id,
        targetMemberId: mSophie.id,
        relationshipType: 'SIBLING_OF',
        createdByUserId: eleanor.id,
        verificationStatus: 'UNVERIFIED',
      },
    ],
  });

  // 5. Create Connection Requests
  console.log('Creating demo connection requests...');

  // Accepted connection between Eleanor and Julian
  await prisma.connectionRequest.create({
    data: {
      requesterUserId: eleanor.id,
      targetUserId: julian.id,
      familyTreeId: tree.id,
      sourceMemberId: mJulian.id,
      proposedRelationship: 'Brother',
      message: 'Hey Julian, I added you to our family tree! Confirm so we can build it together.',
      status: 'ACCEPTED',
    },
  });

  // Pending connection request to Clara Sterling
  const reqClara = await prisma.connectionRequest.create({
    data: {
      requesterUserId: eleanor.id,
      targetUserId: clara.id,
      familyTreeId: tree.id,
      sourceMemberId: mClara.id,
      proposedRelationship: 'Cousin',
      message: 'Hi Clara! I have mapped our grandparents and Uncle Thomas. Connect with me so we can link the Harrison branch.',
      status: 'PENDING',
    },
  });

  // 6. Create Notifications
  console.log('Creating demo in-app notifications...');

  // Notification for Eleanor (Accepted request from Julian)
  await prisma.notification.create({
    data: {
      userId: eleanor.id,
      type: 'REQUEST_ACCEPTED',
      title: 'Connection Request Accepted!',
      message: 'Julian Vance accepted your connection request as Brother. Your family tree is verified.',
      read: true,
    },
  });

  // Notification for Clara (Incoming request from Eleanor)
  await prisma.notification.create({
    data: {
      userId: clara.id,
      type: 'CONNECTION_REQUEST',
      title: 'New Family Connection Request',
      message: 'Eleanor Vance has requested to connect with you as Cousin in "The Vance & Harrison Family Tree".',
      relatedEntityId: reqClara.id,
      read: false,
    },
  });

  console.log('✅ Digital Family Seed completed successfully!');
  console.log('========================================================');
  console.log('DEMO ACCOUNTS READY:');
  console.log('1. Primary: eleanor@digitalfamily.com / password123');
  console.log('2. Brother: julian@digitalfamily.com  / password123 (Verified)');
  console.log('3. Cousin:  clara@digitalfamily.com   / password123 (Pending)');
  console.log('========================================================');
}

seed()
  .catch((e) => {
    console.error('Seed Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
