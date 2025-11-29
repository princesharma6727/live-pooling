// Quick test script to verify MongoDB connection
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI;

console.log('Testing MongoDB connection...');
console.log('URI (without password):', uri?.replace(/:[^:@]+@/, ':****@'));

mongoose.connect(uri)
  .then(() => {
    console.log('✅ Connection successful!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Connection failed:', err.message);
    console.log('\nTroubleshooting:');
    console.log('1. Verify username: princesharma6727');
    console.log('2. Verify password: Prince@0009');
    console.log('3. Check MongoDB Atlas Network Access (IP whitelist)');
    console.log('4. Ensure database user was created with correct permissions');
    process.exit(1);
  });


