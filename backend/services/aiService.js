const { GoogleGenAI } = require("@google/genai");

require("dotenv").config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        retryOptions: {
            attempts: 3,
            initialDelay: 2,
            maxDelay: 8,
            expBase: 2,
            jitter: 1,
            httpStatusCodes: [408, 429, 500, 502, 503, 504]
        }
    }
});

const model = process.env.GEMINI_MODEL;

// Generate a summary and extract action items
const processNote = async (noteContent, referenceDate) => {
    if (!noteContent || !noteContent.trim()) {
        throw new Error("Note content cannot be empty.");
    }

    const prompt = `
You are TaskMind, an intelligent note organiser.

Analyse the following user note.

REFERENCE DATE:
${referenceDate}

NOTE CONTENT:
"""
${noteContent}
"""

YOUR TASK:

1. Write a concise summary that captures the important information.
2. Extract actionable tasks mentioned in the note.
3. Only extract tasks that represent an actual action or commitment.
4. Do not invent task owners or deadlines.
5. If no owner is mentioned, return null.
6. If no deadline is mentioned or clearly derivable, return null.
7. If a relative date is clearly stated, resolve it using the reference date.
8. Distinguish explicit deadlines from clearly inferred deadlines.
9. Suggest a priority based on the urgency expressed in the note.
10. Do not invent information to fill missing details.

Return the result using the required JSON structure.
`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT",
                properties: {
                    summary: {
                        type: "STRING"
                    },
                    actionItems: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                title: {
                                    type: "STRING"
                                },
                                description: {
                                    type: "STRING"
                                },
                                owner: {
                                    type: "STRING",
                                    nullable: true
                                },
                                dueDate: {
                                    type: "STRING",
                                    nullable: true
                                },
                                dueDateSource: {
                                    type: "STRING",
                                    enum: ["explicit", "inferred", "none"]
                                },
                                priority: {
                                    type: "STRING",
                                    enum: ["low", "medium", "high", "urgent"]
                                }
                            },
                            required: [
                                "title",
                                "description",
                                "owner",
                                "dueDate",
                                "dueDateSource",
                                "priority"
                            ],
                            propertyOrdering: [
                                "title",
                                "description",
                                "owner",
                                "dueDate",
                                "dueDateSource",
                                "priority"
                            ]
                        }
                    }
                },
                required: ["summary", "actionItems"],
                propertyOrdering: ["summary", "actionItems"]
            }
        }
    });

    const responseText = response.text;

    if (!responseText) {
        throw new Error("AI returned an empty response.");
    }

    let result;

    try {
        result = JSON.parse(responseText);
    } catch (error) {
        throw new Error("AI returned an invalid JSON response.");
    }

    if (
        typeof result.summary !== "string" ||
        !Array.isArray(result.actionItems)
    ) {
        throw new Error("AI returned an unexpected response structure.");
    }

    return result;
};

module.exports = {
    processNote
};
