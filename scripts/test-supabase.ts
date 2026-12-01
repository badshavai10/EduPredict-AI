import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

console.log('Testing connection to Supabase:', url);
const client = createClient(url, key);

async function run() {
  try {
    const { data, error } = await client.from('students').select('*').limit(1);
    if (error) {
      console.log('Supabase Response Code:', error.code, '| Message:', error.message);
    } else {
      console.log('Connection Successful! Found students:', data);
    }
  } catch (err: any) {
    console.error('Error connecting:', err.message);
  }
}

run();
