import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from '../server/node_modules/pdfkit/js/pdfkit.js';

const output = path.resolve('SkillEarn-Free-Deployment-Guide.pdf');
const document = new PDFDocument({ size: 'A4', margins: { top: 54, bottom: 54, left: 58, right: 58 }, info: { Title: 'SkillEarn Free Deployment Guide', Author: 'SkillEarn' } });
const stream = fs.createWriteStream(output);
document.pipe(stream);

const colors = { ink: '#143642', muted: '#52656b', flame: '#c85b2e', pale: '#f4eee8', mint: '#dfeee6', line: '#d9dfe0' };
const width = document.page.width - document.page.margins.left - document.page.margins.right;

function pageNumber() { document.fontSize(8).fillColor(colors.muted).text(`SkillEarn deployment guide  |  ${document.page.number}`, document.page.margins.left, document.page.height - 32, { width, align: 'right' }); }
function ensureSpace(height = 70) { if (document.y + height > document.page.height - document.page.margins.bottom) { document.addPage(); pageNumber(); } }
function title(text, subtitle = '') { ensureSpace(100); document.moveDown(0.5); document.font('Helvetica-Bold').fontSize(23).fillColor(colors.ink).text(text); document.moveDown(0.25); document.moveTo(document.x, document.y).lineTo(document.x + width, document.y).lineWidth(1.5).strokeColor(colors.ink).stroke(); if (subtitle) { document.moveDown(0.55); document.font('Helvetica').fontSize(10.5).fillColor(colors.muted).text(subtitle, { lineGap: 3 }); } document.moveDown(0.5); }
function heading(text) { ensureSpace(55); document.moveDown(0.8); document.font('Helvetica-Bold').fontSize(15).fillColor(colors.ink).text(text); document.moveDown(0.3); }
function para(text) { ensureSpace(45); document.font('Helvetica').fontSize(10.2).fillColor('#252b2d').text(text, { lineGap: 4, paragraphGap: 5 }); }
function bullet(text) { ensureSpace(30); document.font('Helvetica').fontSize(10.2).fillColor('#252b2d').text(`- ${text}`, { indent: 12, hanging: 5, lineGap: 3, paragraphGap: 3 }); }
function numbered(number, text) { ensureSpace(30); document.font('Helvetica').fontSize(10.2).fillColor('#252b2d').text(`${number}. ${text}`, { indent: 15, hanging: 8, lineGap: 3, paragraphGap: 3 }); }
function code(value) { const text = Array.isArray(value) ? value.join('\n') : value; ensureSpace(45); document.moveDown(0.2); document.roundedRect(document.x, document.y, width, Math.max(34, text.split('\n').length * 14 + 16), 4).fillColor('#f1f3f2').fill(); document.font('Courier').fontSize(8.5).fillColor(colors.ink).text(text, document.x + 10, document.y + 8, { width: width - 20, lineGap: 3 }); document.moveDown(0.6); }
function note(label, text, color = colors.pale) { ensureSpace(60); const start = document.y; document.roundedRect(document.x, start, width, 10).fillColor(color).fill(); document.font('Helvetica-Bold').fontSize(9).fillColor(colors.flame).text(label.toUpperCase(), document.x + 10, start + 10); document.font('Helvetica').fontSize(9.5).fillColor('#30383a').text(text, document.x + 10, start + 26, { width: width - 20, lineGap: 3 }); document.y = start + Math.max(55, document.heightOfString(text, { width: width - 20 }) + 40); }
function envBlock(lines) { code(lines.join('\n')); }
function next() { document.addPage(); pageNumber(); }

pageNumber();
document.rect(0, 0, document.page.width, document.page.height).fill('#103c48');
document.fillColor('#e8f0ed').font('Helvetica-Bold').fontSize(11).text('DEPLOYMENT GUIDE  |  BEGINNER FRIENDLY', 58, 170, { characterSpacing: 2 });
document.font('Helvetica-Bold').fontSize(38).text('SkillEarn\nFree Deployment Guide', 58, 205, { lineGap: 3 });
document.font('Helvetica').fontSize(15).fillColor('#c9dcda').text('A complete step-by-step path from your Windows computer to a free staging website, including payments, email, uploads, security, and production checks.', 58, 315, { width: 400, lineGap: 7 });
document.moveTo(58, 530).lineTo(537, 530).strokeColor('#5b8588').stroke();
document.fontSize(10).fillColor('#c9dcda').text('Frontend: Vercel  |  Backend: Render  |  Database: MongoDB Atlas  |  Images: Cloudinary\nEmail: Gmail SMTP  |  Login: Google OAuth  |  Payments: Razorpay Test Mode', 58, 548, { lineGap: 5 });
next();

title('Important: what this guide delivers', 'Use this guide for a free staging or demo deployment.');
para('This project can be hosted for free using Vercel, Render, MongoDB Atlas, Cloudinary, Gmail, Google OAuth, and Razorpay Test Mode. The result will be a real public website, but free hosting is not the same as guaranteed high availability.');
note('Free staging is possible', 'You can deploy the website and test the complete application without spending money. Render may sleep when idle, Gmail has sending limits, and free database storage is limited.', colors.mint);
note('Live money is different', 'Real Razorpay payments require business verification and transaction fees. Real Helper payouts require Razorpay Route approval, KYC, linked accounts, and a licensed payout arrangement. Keep payouts disabled until those steps are complete.');
heading('Current safe settings');
envBlock(['PAYOUT_PROVIDER=disabled', 'RAZORPAY_ROUTE_ENABLED=false']);
heading('What you will create');
bullet('A frontend URL from Vercel.'); bullet('A backend API URL from Render.'); bullet('A MongoDB Atlas database.'); bullet('Cloudinary image storage.'); bullet('Gmail email sending.'); bullet('Google OAuth login.'); bullet('Razorpay Test Mode INR payments.');
next();

title('Part 1 - Accounts and software', 'Create these accounts before beginning the deployment.');
heading('Free accounts');
['GitHub - stores your code', 'MongoDB Atlas - stores your database', 'Cloudinary - stores uploaded images', 'Gmail - sends OTP and reset emails', 'Google Cloud Console - provides Google login', 'Razorpay - provides INR Test Mode payments', 'Render - hosts the backend', 'Vercel - hosts the frontend'].forEach((item) => bullet(item));
heading('Install on Windows');
bullet('Node.js 20 or newer from nodejs.org.'); bullet('Git from git-scm.com.'); bullet('VS Code from code.visualstudio.com.');
code(['node -v', 'git --version']);
note('Keep secrets private', 'Use a private notes file outside the project if needed. Never put passwords or API secrets in GitHub, chat, screenshots, or frontend environment variables.');
next();

title('Step 1 - Check the project locally', 'Do this before creating deployment services.');
code(['cd E:\\SkillEarn', 'npm run install:all', 'npm --prefix server test', 'npm --prefix client run build']);
para('The server test command checks the automated safety tests. The client build command creates the production frontend bundle. Both must finish without errors before deploying.');
heading('Run a full server syntax check');
code(["$files = Get-ChildItem -Path server -Recurse -Filter *.js | Where-Object { $_.FullName -notmatch '\\\\node_modules\\\\' }", '$files | ForEach-Object { node --check $_.FullName }']);
heading('What is already protected in this project');
bullet('INR amounts are converted to Razorpay paise.'); bullet('Password reset codes are hashed and expire.'); bullet('Authentication and uploads are rate limited.'); bullet('Payment, refund, milestone, withdrawal, and dispute ledger paths use transactions.'); bullet('Production configuration validation fails fast on insecure or missing settings.');
next();

title('Step 2 - Push the project to GitHub', 'Render and Vercel deploy from your GitHub repository.');
heading('Create the ignore file');
para('In E:\\SkillEarn, create a file named .gitignore with this content:');
code(['node_modules/', '.env', '.env.*', '!.env.example', 'dist/', 'uploads/', '*.log']);
heading('Create the repository');
numbered(1, 'Create a new private repository on GitHub.'); numbered(2, 'Open PowerShell in E:\\SkillEarn.');
code(['git init', 'git add .', 'git commit -m "Initial SkillEarn deployment"', 'git branch -M main', 'git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git', 'git push -u origin main']);
note('Check before push', 'Run Get-ChildItem -Recurse -Force -Filter .env. Only .env.example files should be committed. If a real .env was ever pushed, rotate every secret immediately.');
next();

title('Step 3 - Create MongoDB Atlas', 'This is where users, tasks, wallets, bookings, and messages are stored.');
numbered(1, 'Create a free MongoDB Atlas account.'); numbered(2, 'Create an M0 free cluster in a nearby region.'); numbered(3, 'Create a database user with a strong password.'); numbered(4, 'Add a database named skillearn, or let the first write create it.'); numbered(5, 'Open Network Access and add 0.0.0.0/0 for a free Render deployment.');
para('Render free services do not provide a stable outbound IP to allow-list. The broad network rule is therefore common for this setup. Protect it with a long random database password and do not reuse that password elsewhere.');
code(['MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/skillearn?retryWrites=true&w=majority']);
note('Password characters', 'If your database password contains @, #, %, slash, or other special characters, URL-encode them. A letters-and-numbers-only random password is simpler for a first deployment.');
heading('Backups');
code(['mongodump --uri="YOUR_MONGO_URI" --out=backup', 'mongorestore --uri="YOUR_TEST_MONGO_URI" backup']);
para('Run exports regularly and test restoration. Automated Atlas backups generally require a paid tier, so free deployment needs a manual backup habit.');
next();

title('Step 4 - Cloudinary image storage', 'Do not rely on Render local disk for permanent files.');
numbered(1, 'Create a free Cloudinary account.'); numbered(2, 'Open the Cloudinary dashboard.'); numbered(3, 'Copy the cloud name, API key, and API secret.');
envBlock(['CLOUDINARY_CLOUD_NAME=', 'CLOUDINARY_API_KEY=', 'CLOUDINARY_API_SECRET=']);
para('SkillEarn uses Cloudinary for student ID cards, portfolio images, and invoice files. Never expose CLOUDINARY_API_SECRET in the frontend.');
heading('Gmail email sending');
numbered(1, 'Use or create a Gmail account for SkillEarn.'); numbered(2, 'Enable two-factor authentication.'); numbered(3, 'Create a Google App Password.'); numbered(4, 'Use the App Password, never your normal Gmail password.');
envBlock(['EMAIL_HOST=smtp.gmail.com', 'EMAIL_PORT=465', 'EMAIL_SECURE=true', 'EMAIL_USER=your-email@gmail.com', 'EMAIL_PASS=your-app-password', 'EMAIL_FROM=SkillEarn <your-email@gmail.com>']);
next();

title('Step 5 - Google OAuth login', 'OAuth lets users sign in without giving SkillEarn their Google password.');
numbered(1, 'Open Google Cloud Console and create a project.'); numbered(2, 'Configure the OAuth consent screen.'); numbered(3, 'Create OAuth credentials and choose Web application.'); numbered(4, 'Add the local callback while developing.');
code(['http://localhost:5000/api/auth/google/callback']);
para('After the backend is deployed, add the exact production callback. It must match character-for-character, including HTTPS and the path.');
code(['GOOGLE_CLIENT_ID=', 'GOOGLE_CLIENT_SECRET=', 'GOOGLE_CALLBACK_URL=https://YOUR-API.onrender.com/api/auth/google/callback']);
next();

title('Step 6 - Razorpay Test Mode', 'Use Test Mode first. No real money should move during staging.');
numbered(1, 'Create or open your Razorpay account.'); numbered(2, 'Switch to Test Mode.'); numbered(3, 'Create test API keys.'); numbered(4, 'Copy the test key ID and secret.');
envBlock(['RAZORPAY_KEY_ID=', 'RAZORPAY_KEY_SECRET=', 'RAZORPAY_WEBHOOK_SECRET=', 'PLATFORM_COMMISSION_PERCENT=10', 'REFUND_AFTER_START_PERCENT=50', 'REFERRAL_REWARD_AMOUNT=100', 'PAYOUT_PROVIDER=disabled', 'RAZORPAY_ROUTE_ENABLED=false']);
para('The frontend may use only the public VITE_RAZORPAY_KEY_ID. Never put RAZORPAY_KEY_SECRET in Vercel or frontend code.');
note('Do not enable payouts', 'Razorpay Route is not a free shortcut. It requires business approval, KYC, linked accounts, and provider testing. Keep it disabled during the free deployment.');
next();

title('Step 7 - Deploy the backend to Render', 'This publishes the API and starts the scheduled jobs.');
numbered(1, 'Create a Render account and choose New Web Service.'); numbered(2, 'Connect the GitHub repository.'); numbered(3, 'Set Root Directory to server.'); numbered(4, 'Set Build Command to npm install.'); numbered(5, 'Set Start Command to npm start.'); numbered(6, 'Choose the free instance.');
heading('Generate JWT secrets');
code(['node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"']);
para('Run it twice and use different outputs for JWT_ACCESS_SECRET and JWT_REFRESH_SECRET.');
heading('Render environment variables');
envBlock(['NODE_ENV=production', 'PORT=10000', 'CLIENT_URL=https://YOUR-VERCEL-APP.vercel.app', 'MONGO_URI=mongodb+srv://...', 'JWT_ACCESS_SECRET=your-long-random-secret', 'JWT_REFRESH_SECRET=your-other-long-random-secret', 'ACCESS_TOKEN_EXPIRES_IN=15m', 'REFRESH_TOKEN_EXPIRES_IN=7d']);
para('Also add the Email, Cloudinary, Razorpay, and Google variables from the previous steps. Add RAZORPAY_ROUTE_ENABLED=false. Production validation will reject missing credentials, non-HTTPS URLs, and short JWT secrets.');
next();

title('Step 8 - Check the backend and seed data', 'Do not continue until the API health endpoint works.');
para('After Render deploys, open the URL it gives you:');
code(['https://YOUR-API.onrender.com/api/health']);
para('Expected response:');
code(['{"success":true,"service":"skillearn-api","status":"ok"}']);
heading('Seed templates');
para('Temporarily create server/.env containing only your production MONGO_URI, run the seed command, and delete the file immediately afterward.');
code(['npm --prefix server run seed']);
note('Do not seed real user credentials', 'The seed command creates templates and categories only. Create real test accounts through the website.');
next();

title('Step 9 - Deploy the frontend to Vercel', 'This publishes the React website.');
numbered(1, 'Create a Vercel account and import the GitHub repository.'); numbered(2, 'Set Root Directory to client.'); numbered(3, 'Set Build Command to npm run build.'); numbered(4, 'Set Output Directory to dist.');
heading('Vercel environment variables');
envBlock(['VITE_API_BASE_URL=https://YOUR-API.onrender.com/api', 'VITE_SOCKET_URL=https://YOUR-API.onrender.com', 'VITE_RAZORPAY_KEY_ID=your-public-test-key']);
para('Deploy and copy the Vercel URL. Then return to Render and set CLIENT_URL to the exact Vercel origin with no trailing slash. Redeploy the backend after changing it.');
next();

title('Step 10 - Test the complete staging website', 'Use separate Client, Helper, and Admin test accounts.');
heading('Authentication');
bullet('Create a Client and Helper account.'); bullet('Verify email OTP.'); bullet('Log in and log out.'); bullet('Use Forgot Password and confirm the old session is invalid.'); bullet('Test Google login.');
heading('Marketplace');
bullet('Create a task with a future deadline and valid INR budget range.'); bullet('Browse Helpers and place a bid.'); bullet('Create a direct booking.'); bullet('Start, deliver, revise, and complete work.');
heading('Payments');
bullet('Create an INR Razorpay Test Mode payment.'); bullet('Verify escrow balance and payment status.'); bullet('Test a milestone payment, approval, commission, and release.'); bullet('Test a refund.'); bullet('Submit a duplicate payment and confirm it is rejected.'); bullet('Confirm payouts remain disabled.');
heading('Admin and communication');
bullet('Approve student verification.'); bullet('Assign only a real approved Route account ID when Route is enabled.'); bullet('Review and resolve a test dispute.'); bullet('Test chat, notifications, and offline notifications with two accounts.');
next();

title('Step 11 - Real payouts later', 'This section cannot be completed for free or only from code.');
numbered(1, 'Complete Razorpay business verification.'); numbered(2, 'Apply for Razorpay Route.'); numbered(3, 'Complete platform KYC and compliance review.'); numbered(4, 'Onboard and verify each Helper linked account.'); numbered(5, 'Use the admin-only endpoint to assign the approved account ID.');
code(['PATCH /api/admin/helpers/:userId/route-account', '{', '  "razorpayRouteAccountId": "acc_REAL_APPROVED_ID"', '}']);
numbered(6, 'Test transfers using Razorpay staging/test credentials.'); numbered(7, 'Verify processed, failed, and reversed transfer states.'); numbered(8, 'Configure provider webhooks or scheduled reconciliation.'); numbered(9, 'Only then set PAYOUT_PROVIDER=razorpay_route and RAZORPAY_ROUTE_ENABLED=true.');
note('Never invent account IDs', 'A fake acc_ value will not make a payout work. Use only the real linked-account ID returned by Razorpay after approval.');
next();

title('Step 12 - Security, monitoring, and backups', 'Free deployment is possible, but you still need operational habits.');
heading('Already implemented in the project');
bullet('Helmet security headers.'); bullet('CORS restricted to CLIENT_URL.'); bullet('Rate limits for auth, password reset, and uploads.'); bullet('Request IDs and structured JSON request logs.'); bullet('Fail-fast production configuration validation.'); bullet('Transactional financial ledger paths.'); bullet('Zero vulnerabilities in the last npm audits.');
heading('You must configure externally');
bullet('MongoDB Atlas backup exports and a tested restore.'); bullet('Render logs connected to a monitoring or alerting service.'); bullet('Alerts for server downtime, payment errors, failed emails, and failed payouts.'); bullet('HTTPS URLs in Render, Vercel, Google OAuth, and Razorpay settings.'); bullet('A private process for rotating leaked credentials.');
code(['mongodump --uri="YOUR_MONGO_URI" --out=backup', 'mongorestore --uri="YOUR_TEST_MONGO_URI" backup']);
next();

title('Troubleshooting', 'Most first deployments fail because of configuration mismatch.');
heading('Frontend loads but API requests fail'); para('Check CLIENT_URL on Render, VITE_API_BASE_URL on Vercel, HTTPS, and the browser Network tab. Redeploy after changing environment variables.');
heading('Cannot connect to MongoDB'); para('Check Atlas Network Access, database username/password, URL encoding, and that MONGO_URI includes the skillearn database.');
heading('Google login redirects incorrectly'); para('The Google callback URL, GOOGLE_CALLBACK_URL, and Render URL must match exactly. Check http versus https and trailing slashes.');
heading('Email does not arrive'); para('Use a Gmail App Password, confirm 2FA is enabled, check spam, and inspect Render logs for SMTP errors.');
heading('Razorpay checkout does not open'); para('Use the public VITE_RAZORPAY_KEY_ID, use matching Test Mode server keys, and confirm the browser can load Razorpay Checkout.');
heading('Server refuses to start in production'); para('Read the startup error. The validator requires MongoDB, JWT, Razorpay, email, Cloudinary, Google, and HTTPS configuration.');
next();

title('Environment variable checklist', 'Backend variables go on Render. VITE variables go on Vercel.');
para('Backend: NODE_ENV, PORT, CLIENT_URL, MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN, EMAIL_HOST, EMAIL_PORT, EMAIL_SECURE, EMAIL_USER, EMAIL_PASS, EMAIL_FROM, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, PLATFORM_COMMISSION_PERCENT, REFUND_AFTER_START_PERCENT, REFERRAL_REWARD_AMOUNT, PAYOUT_PROVIDER, RAZORPAY_ROUTE_ENABLED, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL.');
para('Frontend: VITE_API_BASE_URL, VITE_SOCKET_URL, VITE_RAZORPAY_KEY_ID. Never place backend secrets in Vercel.');
note('Free deployment final settings', 'Use Razorpay Test Mode, PAYOUT_PROVIDER=disabled, and RAZORPAY_ROUTE_ENABLED=false. This is a real staging website, not a commercial live-money marketplace.');
heading('Final answer');
para('Yes, this guide can be used to deploy SkillEarn as a free staging or demo website. It cannot make live payment processing, regulated payouts, paid backups, monitoring, or guaranteed uptime free. Complete the external provider and compliance steps before publicly launching real-money features.');

document.end();
stream.on('finish', () => console.log(`Created ${output}`));
