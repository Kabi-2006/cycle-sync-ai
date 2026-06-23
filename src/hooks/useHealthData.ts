import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ParsedHealthSummary } from "@/lib/googleFitParser";
import { useAuth } from "@/contexts/AuthContext";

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

export function useHealthData(source: string = "google_fit") {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;
  const queryKey = ["health-data", userId, source];

  const { data: healthData, isLoading, error } = useQuery({
    queryKey,
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("health_data")
        .select("*")
        .eq("user_id", userId!)
        .eq("source", source)
        .maybeSingle();

      if (error) throw error;
      return data as HealthData | null;
    },
  });

  const saveHealthDataMutation = useMutation({
    mutationFn: async (summary: ParsedHealthSummary & { rawData?: any }) => {
      if (!userId) throw new Error("Not signed in");
      const { data, error } = await supabase
        .from("health_data")
        .upsert(
          {
            user_id: userId,
            source,
            avg_sleep: summary.avgSleep,
            avg_steps: summary.avgSteps,
            avg_heart_rate: summary.avgHeartRate,
            days_of_data: summary.daysOfData,
            readiness_score: summary.readinessScore,
            raw_data: summary.rawData || null,
          },
          { onConflict: "user_id,source" }
        )
        .select("*")
        .single();

      if (error) throw error;
      return data as HealthData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteHealthDataMutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase
        .from("health_data")
        .delete()
        .eq("user_id", userId)
        .eq("source", source);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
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
