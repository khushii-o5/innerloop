import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rsjlitydlsgmtfzeimby.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzamxpdHlkbHNnbXRmemVpbWJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4OTA2MTMsImV4cCI6MjA5MTQ2NjYxM30.-mZ-iTK03VB7FFDB-o3ot_77OyviRdnUyP93ICbPYGw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
