import readline from 'readline';
import bcrypt from 'bcryptjs';
import { connectToDatabase, disconnectDatabase } from '../server/src/utils/db.js';
import { User } from '../server/src/models/User.js';
import { AuditLog } from '../server/src/models/Operations.js';

function prompt(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function createOwner() {
  console.log('====================================================');
  console.log('FORME — Provision Store Owner Account');
  console.log('====================================================');

  await connectToDatabase();

  // Check command line arguments first for automated pipelines or environment variables
  const args = process.argv.slice(2);
  let name = process.env.ADMIN_NAME || '';
  let email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  let password = process.env.ADMIN_PASSWORD || '';
  let resetPassword = args.includes('--reset-password');

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--name' && args[i + 1]) name = args[i + 1];
    if (args[i] === '--email' && args[i + 1]) email = args[i + 1].toLowerCase().trim();
    if (args[i] === '--password' && args[i + 1]) password = args[i + 1];
  }

  // Support positional arguments as well (e.g. tsx scripts/owner-create.ts "Sagar Kotak" kotaksagar32@gmail.com 123456pP@)
  const nonFlagArgs = args.filter((a) => !a.startsWith('--'));
  if (!email && nonFlagArgs.length >= 2) {
    if (nonFlagArgs[0].includes('@')) {
      email = nonFlagArgs[0].toLowerCase().trim();
      password = nonFlagArgs[1];
      if (nonFlagArgs[2]) name = nonFlagArgs[2];
    } else if (nonFlagArgs[1].includes('@')) {
      name = nonFlagArgs[0];
      email = nonFlagArgs[1].toLowerCase().trim();
      if (nonFlagArgs[2]) password = nonFlagArgs[2];
    }
  }

  if (!email) {
    name = await prompt('Enter Admin/Owner Name (default: Store Director): ');
    if (!name) name = 'Store Director';
    email = (await prompt('Enter Admin/Owner Email: ')).toLowerCase().trim();
  }

  if (!email || !email.includes('@')) {
    console.error('Error: A valid email address is mandatory.');
    await disconnectDatabase();
    process.exit(1);
  }

  if (!password) {
    password = await prompt('Enter Secure Password (min 6 characters): ');
  }

  if (!password || password.length < 6) {
    console.error('Error: Password must be at least 6 characters.');
    await disconnectDatabase();
    process.exit(1);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role === 'OWNER') {
      if (resetPassword) {
        const salt = await bcrypt.genSalt(12);
        existing.passwordHash = await bcrypt.hash(password, salt);
        await existing.save();
        await AuditLog.create({
          action: 'OWNER_PASSWORD_RESET',
          actorEmail: email,
          actorRole: 'SYSTEM',
          resourceType: 'User',
          resourceId: existing._id.toString(),
          details: { email, message: 'Password reset via admin CLI' },
        });
        console.log(`✓ Password successfully updated for OWNER account: ${email}`);
      } else {
        console.log(`====================================================`);
        console.log(`ℹ Notice: Admin/Owner account ${email} already exists.`);
        console.log(`  Role: OWNER (Privileged access already active)`);
        console.log(`  To update password, pass --reset-password flag.`);
        console.log(`====================================================`);
      }
    } else {
      if (resetPassword) {
        console.log(`Promoting customer user ${email} to OWNER role with new password...`);
        existing.role = 'OWNER';
        existing.isEmailVerified = true;
        const salt = await bcrypt.genSalt(12);
        existing.passwordHash = await bcrypt.hash(password, salt);
        await existing.save();
        console.log(`✓ User ${email} promoted to OWNER.`);
      } else {
        console.log(`====================================================`);
        console.log(`ℹ User ${email} already exists as a CUSTOMER.`);
        console.log(`  To promote to OWNER, re-run with --reset-password.`);
        console.log(`====================================================`);
      }
    }
    await disconnectDatabase();
    return;
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const owner = await User.create({
    name: name || 'Store Director',
    email,
    passwordHash,
    role: 'OWNER',
    isEmailVerified: true,
    mfaEnabled: false,
  });

  await AuditLog.create({
    action: 'OWNER_PROVISIONED',
    actorEmail: email,
    actorRole: 'SYSTEM',
    resourceType: 'User',
    resourceId: owner._id.toString(),
    details: { email, name: owner.name },
  });

  console.log(`====================================================`);
  console.log(`✓ Owner account created successfully!`);
  console.log(`  Name:  ${owner.name}`);
  console.log(`  Email: ${owner.email}`);
  console.log(`  Role:  OWNER`);
  console.log(`  Login: http://localhost:5173/owner/login`);
  console.log(`====================================================`);

  await disconnectDatabase();
}

createOwner().catch((err) => {
  console.error('Owner provisioning failed:', err);
  process.exit(1);
});
