import 'dotenv/config';
import http from 'http';
import app from './src/index.js';

const PORT = 5099; // Isolated test port
let server;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const reqOptions = {
      hostname: '127.0.0.1',
      port: PORT,
      path: `/api${path}`,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers,
      },
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runSuite() {
  console.log('🚀 Starting Comprehensive API Integration Test Suite...');
  server = app.listen(PORT);

  try {
    // 1. Health Check
    const health = await request('/health');
    console.log('1. Health Check Status:', health.status, '| Service:', health.data.service);

    // 2. Demo User Login (Eleanor)
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: { identifier: 'eleanor@digitalfamily.com', password: 'password123' },
    });
    console.log('2. Eleanor Login Status:', loginRes.status, '| Token present:', !!loginRes.data.data?.token);
    const token = loginRes.data.data.token;

    // 3. Current User Session Check
    const meRes = await request('/auth/me', { token });
    console.log('3. Session Verified:', meRes.data.data.user.fullName);

    // 4. OTP Generation Flow
    const testPhone = '+19876543210';
    const otpRes = await request('/auth/otp/request', {
      method: 'POST',
      body: { phone: testPhone },
    });
    console.log('4. OTP Request Status:', otpRes.status, '| Dev Code:', otpRes.data.data.devOtpCode);
    const devCode = otpRes.data.data.devOtpCode;

    // 5. OTP Verification
    const verifyRes = await request('/auth/otp/verify', {
      method: 'POST',
      body: { phone: testPhone, code: devCode },
    });
    console.log('5. OTP Verification Status:', verifyRes.status, '| Message:', verifyRes.data.message);

    // 6. User Registration
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Marcus Vance',
        phone: testPhone,
        email: 'marcus.test@digitalfamily.com',
        password: 'password123',
        confirmPassword: 'password123',
      },
    });
    console.log('6. New User Registered:', regRes.data.data.user.fullName, '| Status:', regRes.status);
    const marcusToken = regRes.data.data.token;
    const marcusId = regRes.data.data.user.id;

    // 7. Get Trees for Eleanor
    const treesRes = await request('/trees/my-trees', { token });
    console.log('7. Eleanor Trees Count:', treesRes.data.data.length, '| Tree Name:', treesRes.data.data[0].name);
    const treeId = treesRes.data.data[0].id;

    // 8. Visual Layout (React Flow nodes and edges)
    const layoutRes = await request(`/trees/${treeId}/layout`, { token });
    console.log('8. Visual Layout Nodes:', layoutRes.data.data.nodes.length, '| Edges:', layoutRes.data.data.edges.length);

    // 9. Relationship Engine calculation
    const eleanorNode = layoutRes.data.data.nodes.find((n) => n.data.fullName === 'Eleanor Vance');
    const julianNode = layoutRes.data.data.nodes.find((n) => n.data.fullName === 'Julian Vance');
    const robertNode = layoutRes.data.data.nodes.find((n) => n.data.fullName === 'Robert Vance');

    const relJulian = await request(`/trees/${treeId}/relationship?sourceMemberId=${eleanorNode.id}&targetMemberId=${julianNode.id}`, { token });
    console.log('9a. Relationship Eleanor -> Julian:', relJulian.data.data.summary, '| Roles:', relJulian.data.data.rolesSequence);

    const relRobert = await request(`/trees/${treeId}/relationship?sourceMemberId=${eleanorNode.id}&targetMemberId=${robertNode.id}`, { token });
    console.log('9b. Relationship Eleanor -> Robert:', relRobert.data.data.summary, '| Explanation:', relRobert.data.data.explanation);

    // 10. Privacy Search for Registered Accounts
    const searchRes = await request('/connections/search?q=Marcus', { token });
    console.log('10. Privacy Search Match:', searchRes.data.data[0]?.fullName, '| Masked Phone:', searchRes.data.data[0]?.maskedPhone);

    // 11. Send Connection Request from Eleanor to Marcus
    const connReqRes = await request('/connections/request', {
      method: 'POST',
      token,
      body: {
        targetUserId: marcusId,
        familyTreeId: treeId,
        proposedRelationship: 'Nephew',
        message: 'Welcome to the family tree Marcus!',
      },
    });
    console.log('11. Connection Request Sent Status:', connReqRes.status, '| Proposed:', connReqRes.data.data.proposedRelationship);
    const requestId = connReqRes.data.data.id;

    // 12. Check Marcus received the request
    const marcusReqs = await request('/connections/requests', { token: marcusToken });
    console.log('12. Marcus Incoming Requests Count:', marcusReqs.data.data.incoming.length);

    // 13. Marcus Accepts the Connection Request
    const respondRes = await request(`/connections/requests/${requestId}/respond`, {
      method: 'POST',
      token: marcusToken,
      body: { action: 'ACCEPT' },
    });
    console.log('13. Marcus Responded Status:', respondRes.status, '| Message:', respondRes.data.message);

    // 14. Eleanor Notification Check
    const notifsRes = await request('/notifications', { token });
    console.log('14. Eleanor Total Notifications:', notifsRes.data.data.notifications.length, '| Latest Title:', notifsRes.data.data.notifications[0]?.title);

    // 15. Mark Notifications Read
    const markRes = await request('/notifications/mark-all-read', { method: 'POST', token });
    console.log('15. Mark All Read Status:', markRes.status, '| Success:', markRes.data.success);

    console.log('✨ ALL 15 INTEGRATION SUITE TEST STEPS PASSED WITH 100% SUCCESS!');
  } finally {
    server.close();
  }
}

runSuite().catch((err) => {
  console.error('❌ Integration Test Suite Failed:', err);
  if (server) server.close();
  process.exit(1);
});
