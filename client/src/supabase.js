import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://bmmcjqvzcauaycikzuzb.supabase.co";

const supabaseKey = "sb_publishable__6OVy_HC5ZpCOrNPeOuAGQ_mLWbeGwO";

export const supabase = createClient(supabaseUrl, supabaseKey);