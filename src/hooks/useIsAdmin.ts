import { useEffect, useState } from "react";
import { supabase } from "../database/subabaseClient";
import { useAuth } from "./useAuth";

/**
 * Only decides which links to show. The database itself refuses other people's
 * data to everyone who is not an admin.
 */
export function useIsAdmin(): boolean {
  const { user } = useAuth();
  const [admin, setAdmin] = useState(false);
  const id = user?.id;

  useEffect(() => {
    setAdmin(false);
    if (!id) return;
    let current = true;
    supabase.rpc("is_admin").then(({ data }) => {
      if (current) setAdmin(data === true);
    });
    return () => {
      current = false;
    };
  }, [id]);

  return admin;
}
