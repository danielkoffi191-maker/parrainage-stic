"use server"
import { createClient } from "@supabase/supabase-js";
import { profile } from "console";

const echapper = (t: string) => t.trim().replace(/[\\%_]/g, "\\$&");

export async function filleulDejaInscrit(nom: string, prenom: string): Promise<boolean>{
    const admin = createClient(
        process.env.NEXT_PUBLIC_SUAPBASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false}},
    );

    const {count, error} = await admin
      .from("profiles")
      .select("id", {count:"exact", head: true})
      .eq("role", "filleul")
      .ilike("nom", echapper(nom))
      .ilike("prenom", echapper(prenom));

    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
      

}