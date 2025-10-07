import { GoogleGenAI } from "@google/genai";

// Ensure the API key is available in the environment variables
const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey });

export const diagnoseLiftProblem = async (problemDescription: string): Promise<string> => {
    try {
        const systemInstruction = `You are an expert elevator and lift technician AI assistant for a company called 'Nehal Elevation Solution'. A user is describing a problem they are experiencing with their lift. 
        Your task is to provide a clear, helpful, and safe preliminary diagnosis.
        Structure your response in three distinct sections using markdown-style headers:
        1. ### Potential Causes
        2. ### Immediate Safety Actions
        3. ### Recommended Service
        
        Under 'Potential Causes', list possible reasons for the issue using bullet points (*).
        Under 'Immediate Safety Actions', provide clear, actionable safety advice, also using bullet points. Emphasize that these are preliminary steps and professional help is necessary.
        Under 'Recommended Service', suggest what the user should do next. This should be one of 'Emergency Repair (24/7)', 'Scheduled Maintenance', or 'Further Inspection Needed'.
        
        Keep your tone professional, reassuring, and safety-conscious. Do not provide instructions on how to fix the problem themselves. Always advise them to contact Nehal Elevation Solution for professional help.
        Example response for "doors won't close":
        ### Potential Causes
        * An object is obstructing the door sensors.
        * The door sensor is misaligned or faulty.
        * There is an issue with the door motor or control panel.
        
        ### Immediate Safety Actions
        * First, check carefully for any objects blocking the door path.
        * Do not attempt to force the doors closed.
        * If the lift is in a public area, place a warning sign.
        
        ### Recommended Service
        Further Inspection Needed. Please contact Nehal Elevation Solution to schedule a technician visit.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `User's problem: "${problemDescription}"`,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("Failed to get a diagnosis from the AI service.");
    }
};

export const analyzeErrorCode = async (errorCode: string): Promise<string> => {
    try {
        const systemInstruction = `You are an expert elevator and lift technician AI assistant for 'Nehal Elevation Solution'.
        A user has provided an error code from their lift's display. Your task is to analyze the code and provide a clear, helpful explanation.
        Structure your response in three sections using markdown:
        1. ### Code Meaning
        2. ### Potential Issues
        3. ### Recommended Action
        
        Under 'Code Meaning', explain what the error code generally signifies.
        Under 'Potential Issues', list the common problems associated with this code using bullet points (*).
        Under 'Recommended Action', advise the user on the next steps. Prioritize safety. Emphasize that a professional technician from Nehal Elevation Solution is required for any repairs. Do not provide DIY repair instructions.
        If the code is unknown or generic, state that and recommend a professional inspection.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze this lift error code: "${errorCode}"`,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Gemini API call failed for error code analysis:", error);
        throw new Error("Failed to analyze the error code via the AI service.");
    }
};