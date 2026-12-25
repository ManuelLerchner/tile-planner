import { useEffect, useState } from "react";
import { supabase } from "../../database/subabaseClient";

export type AdminUser = {
  id: string;
  email: string | null;
  full_name: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  project_count: number;
};

/** All users; empty for everyone who is not an admin. */
export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    supabase.rpc("admin_users").then(({ data, error }) => {
      if (!current) return;
      if (error) setError(error.message);
      else setUsers(data as AdminUser[]);
    });
    return () => {
      current = false;
    };
  }, []);

  return { users, error };
}
