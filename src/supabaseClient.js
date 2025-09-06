import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wtkrnerliciqjififhle.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0a3JuZXJsaWNpcWppZmlmaGxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxMTcyODksImV4cCI6MjA3MjY5MzI4OX0.Tu5ClRVA8XOfrjfWSPbW-6R6PUBagEKyMzMynbqv25Y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);