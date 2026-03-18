import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  user_id: string;
  name: string | null;
  cycle_length: number | null;
  last_period_start: string | null;
  preferred_hours: string | null;
  work_style: string | null;
  created_at: string;
  updated_at: string;
};

const ANON_USER_ID = "anonymous";

export function useProfile() {
  const queryClient = useQueryClient();
  const queryKey = ["profile", ANON_USER_ID];

  const profileQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", ANON_USER_ID)
        .maybeSingle();

      if (error) throw error;
      return (data ?? null) as Profile | null;
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      const { data, error } = await supabase
        .from("profiles")
        .upsert(
          {
            user_id: ANON_USER_ID,
            ...updates,
          },
          { onConflict: 'user_id' }
        )
        .select("*")
        .single();

      if (error) throw error;
      return data as Profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    profile: profileQuery.data ?? null,
    isLoading: profileQuery.isLoading,
    error: profileQuery.error,
    refetch: profileQuery.refetch,
    updateProfile: updateProfileMutation.mutateAsync,
    isSaving: updateProfileMutation.isPending,
  };
}