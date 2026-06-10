import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = 'https://njimsuigkejbqidzrvpa.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qaW1zdWlna2VqYnFpZHpydnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5Nzc1NzksImV4cCI6MjA5NjU1MzU3OX0.RVk39zkAWeABbLgeFUcbMA6sA7mXCwOsQYArmUSA5OA'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
