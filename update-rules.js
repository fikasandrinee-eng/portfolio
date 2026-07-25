/* eslint-disable */

 * update-rules.js
 * Run this script to update Firestore security rules via the Firebase REST API.
 * Usage: node update-rules.js <ACCESS_TOKEN>
 * 
 * Get access token from: https://firebase.google.com/docs/firestore/security/get-started
 * Or run: gcloud auth print-access-token
 */

const https = require('https');
const fs = require('fs');

const PROJECT_ID = 'my-portfolio-8fa0d';
const RULES_FILE = 'firestore.rules';
const ACCESS_TOKEN = process.argv[2];

if (!ACCESS_TOKEN) {
  console.error('Usage: node update-rules.js <ACCESS_TOKEN>');
  console.error('\nTo get your access token:');
  console.error('1. Go to https://console.firebase.google.com');
  console.error('2. Open your project: my-portfolio-8fa0d');
  console.error('3. Go to Firestore Database > Rules');
  console.error('4. Copy and paste the contents of firestore.rules manually');
  process.exit(1);
}

const rulesContent = fs.readFileSync(RULES_FILE, 'utf8');

const body = JSON.stringify({
  source: { files: [{ content: rulesContent, name: 'firestore.rules' }] }
});

const options = {
  hostname: 'firebaserules.googleapis.com',
  path: `/v1/projects/${PROJECT_ID}/releases/cloud.firestore`,
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('✅ Firestore rules deployed successfully!');
    } else {
      console.error('❌ Failed to deploy rules:', res.statusCode, data);
    }
  });
});

req.on('error', console.error);
req.write(body);
req.end();
