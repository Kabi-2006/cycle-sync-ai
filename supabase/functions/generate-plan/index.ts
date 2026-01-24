import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PlanRequest {
  cyclePhase: string;
  cycleDay: number;
  energyLevel: number;
  focusLevel: number;
  readinessScore: number;
  recommendedWorkload: string;
  healthData?: {
    avgSleep: number;
    avgSteps: number;
    avgHeartRate: number;
    daysOfData: number;
  };
  constraints?: string;
  userName?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: PlanRequest = await req.json();
    console.log("Generating plan for:", JSON.stringify(body, null, 2));

    const {
      cyclePhase,
      cycleDay,
      energyLevel,
      focusLevel,
      readinessScore,
      recommendedWorkload,
      healthData,
      constraints,
      userName
    } = body;

    // Build a personalized prompt based on user data
    let healthContext = "";
    if (healthData && healthData.daysOfData > 0) {
      healthContext = `
Based on ${healthData.daysOfData} days of health tracking data:
- Average sleep: ${healthData.avgSleep.toFixed(1)} hours/night
- Average daily steps: ${healthData.avgSteps.toLocaleString()}
- Average resting heart rate: ${healthData.avgHeartRate} BPM

${healthData.avgSleep < 7 ? "⚠️ Sleep deficit detected - prioritize rest and avoid late work." : "✅ Good sleep patterns."}
${healthData.avgSteps < 5000 ? "⚠️ Low activity - include movement breaks." : "✅ Active lifestyle."}
${healthData.avgHeartRate > 75 ? "⚠️ Elevated heart rate - may indicate stress. Include relaxation time." : "✅ Healthy heart rate."}
`;
    }

    const prompt = `You are a productivity coach specializing in cycle-aware planning. Generate a personalized daily schedule for ${userName || 'the user'}.

CURRENT CYCLE STATE:
- Phase: ${cyclePhase} (Day ${cycleDay} of cycle)
- Energy Level: ${energyLevel}/10
- Focus Level: ${focusLevel}/10
- Overall Readiness: ${readinessScore}%
- Recommended Workload: ${recommendedWorkload}

${healthContext}

${constraints ? `USER CONSTRAINTS: ${constraints}` : "No specific constraints provided."}

PHASE-SPECIFIC GUIDANCE:
${getPhaseGuidance(cyclePhase)}

Generate a JSON response with this exact structure:
{
  "summary": "A 2-3 sentence personalized summary of the day's approach based on cycle phase and health data",
  "blocks": [
    {
      "time": "9:00 AM",
      "task": "Task description",
      "type": "deep-work|admin|meeting|health|creative",
      "duration": "45 min",
      "note": "Why this timing works for your cycle"
    }
  ],
  "warnings": ["Array of 2-3 things to watch out for based on cycle phase and health data"],
  "wellbeing": ["Array of 3-4 personalized wellbeing tips with emojis"]
}

Create 6-8 time blocks from 9 AM to 5 PM. Prioritize harder tasks when energy is highest for this phase.`;

    // Call Lovable AI Gateway
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "You are a cycle-aware productivity AI. Always respond with valid JSON only, no markdown code blocks."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log("AI Response received");

    let planContent = aiResponse.choices?.[0]?.message?.content || "";
    
    // Clean up the response - remove markdown code blocks if present
    planContent = planContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let plan;
    try {
      plan = JSON.parse(planContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", planContent);
      // Return a fallback plan
      plan = generateFallbackPlan(cyclePhase, cycleDay, energyLevel, recommendedWorkload, healthData);
    }

    return new Response(JSON.stringify(plan), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: unknown) {
    console.error("Error generating plan:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate plan";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});

function getPhaseGuidance(phase: string): string {
  const guidance: Record<string, string> = {
    menstrual: `MENSTRUAL PHASE: Energy is typically lowest. Focus on:
- Light admin tasks and planning
- Reflection and review work
- Gentle meetings, avoid presentations
- Extra rest and self-care breaks
- Avoid starting new projects`,
    
    follicular: `FOLLICULAR PHASE: Energy is rising. Perfect time for:
- Starting new projects and initiatives
- Creative brainstorming sessions
- Learning new skills
- Challenging problem-solving
- Social activities and networking`,
    
    ovulation: `OVULATION PHASE: Peak energy and communication. Ideal for:
- Important meetings and presentations
- Collaborative work and teamwork
- Public speaking and networking
- Negotiating and pitching ideas
- High-intensity creative work`,
    
    luteal: `LUTEAL PHASE: Energy is declining. Focus on:
- Completing existing projects
- Detail-oriented work and editing
- Organizing and decluttering
- Administrative tasks
- Shorter work sessions with breaks`,
  };
  
  return guidance[phase] || guidance.luteal;
}

function generateFallbackPlan(
  phase: string, 
  cycleDay: number, 
  energyLevel: number, 
  workload: string,
  healthData?: { avgSleep: number; avgSteps: number; avgHeartRate: number; daysOfData: number }
) {
  const phaseEmoji: Record<string, string> = {
    menstrual: '🌙',
    follicular: '🌱',
    ovulation: '☀️',
    luteal: '🍂'
  };

  let sleepNote = "";
  if (healthData && healthData.avgSleep < 7) {
    sleepNote = " Your recent sleep average suggests extra rest is needed.";
  }

  return {
    summary: `Today is day ${cycleDay} of your cycle in the ${phase} phase. With an energy level of ${energyLevel}/10, focus on ${workload} workload tasks.${sleepNote}`,
    blocks: [
      { time: "9:00 AM", task: "Morning planning and email review", type: "admin", duration: "30 min", note: "Ease into the day" },
      { time: "9:30 AM", task: "Priority task #1", type: "deep-work", duration: "90 min", note: `Best focus window for ${phase} phase` },
      { time: "11:00 AM", task: "Short break - movement", type: "health", duration: "15 min", note: "Essential for energy maintenance" },
      { time: "11:15 AM", task: "Collaborative work or meetings", type: "meeting", duration: "45 min", note: "Good timing for interaction" },
      { time: "12:00 PM", task: "Lunch break", type: "health", duration: "60 min", note: "Full break, step away from work" },
      { time: "1:00 PM", task: "Administrative tasks", type: "admin", duration: "60 min", note: "Lower energy tasks for post-lunch" },
      { time: "2:00 PM", task: "Creative or planning work", type: "creative", duration: "60 min", note: "Second energy peak of the day" },
      { time: "3:00 PM", task: "Wrap up and tomorrow planning", type: "admin", duration: "30 min", note: "Wind down the workday" },
    ],
    warnings: [
      `Energy typically ${energyLevel > 6 ? 'is good' : 'dips'} during ${phase} phase - plan accordingly`,
      workload === 'low' ? "Keep tasks light and flexible today" : "Maintain steady pace with regular breaks",
    ],
    wellbeing: [
      "💧 Stay hydrated throughout the day",
      `${phaseEmoji[phase] || '🌸'} Honor your ${phase} phase energy`,
      healthData && healthData.avgSleep < 7 ? "😴 Prioritize sleep tonight - aim for 8 hours" : "🧘 End with 10 minutes of relaxation",
      healthData && healthData.avgSteps < 5000 ? "🚶 Take a short walk during breaks" : "✨ Great job staying active!",
    ],
  };
}
