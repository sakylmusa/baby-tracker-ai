
import { GoogleGenAI } from "@google/genai";
import { Activity } from "./types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development. In a real environment, the key should be set.
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

function formatActivitiesForPrompt(activities: Activity[]): string {
  if (activities.length === 0) {
    return "No activities logged in the last 24 hours.";
  }

  return activities
    .map((activity) => {
      const time = new Date(activity.id).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      switch (activity.type) {
        case 'FEEDING':
          return `${time}: Feeding - ${activity.feedingType}, ${activity.amount ? `${activity.amount}ml` : `${activity.duration} mins`}`;
        case 'SLEEP':
          if (!activity.endTime) return null;
          const start = new Date(activity.startTime);
          const end = new Date(activity.endTime);
          const duration = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
          return `${start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} - ${end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}: Sleep - ${duration} minutes`;
        case 'DIAPER':
          return `${time}: Diaper - ${activity.diaperType}`;
        default:
          return null;
      }
    })
    .filter(Boolean)
    .join('\n');
}

export const getAIsummary = async (activities: Activity[]): Promise<string> => {
  if (!API_KEY) {
    return "AI features are disabled because the API key is missing.";
  }

  const formattedActivities = formatActivitiesForPrompt(activities);
  const prompt = `
    You are a friendly, encouraging baby care assistant. 
    Analyze the following baby activity log from the last 24 hours.
    Provide a warm, positive summary for a new parent. 
    Highlight patterns in sleep, feeding, and diaper changes.
    Offer one gentle, non-medical observation or tip based on the data.
    Keep the summary concise, easy to read, and under 150 words.

    Activity Log:
    ${formattedActivities}
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return "I'm sorry, I couldn't generate a summary right now. Please try again later.";
  }
};
