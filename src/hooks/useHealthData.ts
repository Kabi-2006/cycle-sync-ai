import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ParsedHealthSummary } from "@/lib/googleFitParser";

export interface HealthData {
  id: string;
  user_id: string;
  source: string;
  avg_sleep: number | null;
  avg_steps: number | null;
  avg_heart_rate: number | null;
  days_of_data: number | null;
  readiness_score: number | null;
  raw_data: any;
  created_at: string;
  updated_at: string;
}

export function useHealthData(source: string = 'google_fit') {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: healthData, isLoading, error } = useQuery({
    queryKey: ["health-data", user?.id, source],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from("health_data")
        .select("*")
        .eq("user_id", user.id)
        .eq("source", source)
        .maybeSingle();

      if (error) throw error;
      return data as HealthData | null;
    },
    enabled: !!user,
  });

  const saveHealthDataMutation = useMutation({
    mutationFn: async (summary: ParsedHealthSummary & { rawData?: any }) => {
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("health_data")
        .upsert(
          {
            user_id: user.id,
            source,
            avg_sleep: summary.avgSleep,
            avg_steps: summary.avgSteps,
            avg_heart_rate: summary.avgHeartRate,
            days_of_data: summary.daysOfData,
            readiness_score: summary.readinessScore,
            raw_data: summary.rawData || null,
          },
          { onConflict: 'user_id,source' }
        )
        .select("*")
        .single();

      if (error) throw error;
      return data as HealthData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-data", user?.id, source] });
    },
  });

  const deleteHealthDataMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from("health_data")
        .delete()
        .eq("user_id", user.id)
        .eq("source", source);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-data", user?.id, source] });
    },
  });

  return {
    healthData,
    isLoading,
    error,
    saveHealthData: saveHealthDataMutation.mutateAsync,
    deleteHealthData: deleteHealthDataMutation.mutateAsync,
    isSaving: saveHealthDataMutation.isPending,
    isDeleting: deleteHealthDataMutation.isPending,
  };
}
