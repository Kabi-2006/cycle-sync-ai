import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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

const ANON_USER_ID = "anonymous";

export function useHealthData(source: string = 'google_fit') {
  const queryClient = useQueryClient();

  const { data: healthData, isLoading, error } = useQuery({
    queryKey: ["health-data", ANON_USER_ID, source],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("health_data")
        .select("*")
        .eq("user_id", ANON_USER_ID)
        .eq("source", source)
        .maybeSingle();

      if (error) throw error;
      return data as HealthData | null;
    },
  });

  const saveHealthDataMutation = useMutation({
    mutationFn: async (summary: ParsedHealthSummary & { rawData?: any }) => {
      const { data, error } = await supabase
        .from("health_data")
        .upsert(
          {
            user_id: ANON_USER_ID,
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
      queryClient.invalidateQueries({ queryKey: ["health-data", ANON_USER_ID, source] });
    },
  });

  const deleteHealthDataMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("health_data")
        .delete()
        .eq("user_id", ANON_USER_ID)
        .eq("source", source);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-data", ANON_USER_ID, source] });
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