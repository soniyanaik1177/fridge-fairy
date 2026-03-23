import { NextResponse } from "next/server";

export const runtime = 'edge';

export async function POST(request) {
  try {
    const body = await request.json();

    const chosenTitle = body.title || "";
    const ingredients = body.ingredients || "";
    const mealType = body.mealType || "Any";
    const healthFocus = body.healthFocus || "None";
    const servings = body.servings || "2";
    const timeLimit = body.timeLimit || "Any";
    const skillLevel = body.skillLevel || "Beginner";
    const cuisine = body.cuisine || "Any";

    if (!chosenTitle.trim()) {
      return NextResponse.json(
        { error: "Recipe title is required" },
        { status: 400 }
      );
    }

    const prompt = `
You are a professional recipe developer.

User inputs:
- Chosen recipe title: ${chosenTitle}
- Ingredients available: ${ingredients}
- Meal type: ${mealType}
- Health preference: ${healthFocus}
- Cooking time available: ${timeLimit}
- Skill level: ${skillLevel}
- Number of servings: ${servings}
- Cuisine preference: ${cuisine}

Task:
Create ONE complete, reliable recipe that matches the chosen title.

Return ONLY valid JSON in this format:

{
  "recipe": {
    "title": "string",
    "summary": "string",
    "cookTime": "string",
    "caloriesPerServing": 0,
    "servings": "string",
    "ingredients": [
      "ingredient with quantity and unit",
      "ingredient with quantity and unit"
    ],
    "steps": [
      "Step 1 instruction",
      "Step 2 instruction"
    ]
  }
}

Guidelines:
- Ingredients:  List each as a single string including quantity and unit, e.g. "2 tbsp olive oil".
- Servings:  Make this match ${servings}.
- Steps:  8–14 steps, numbered conceptually, each 1–3 sentences. Steps must match the user's skill level: Beginner gets explicit hand-holding (preheat to exact temp, cook "until golden brown", warn about common mistakes). Intermediate gets clear but concise steps. Confident gets technique-first instructions that assume kitchen fluency and skip obvious basics. 
- Be very explicit: include oven temps, pan size, heat level, cues like "until softened" or "until golden".
- Assume a beginner cook: no big jumps, mention when to preheat, when to taste and adjust seasoning.
- Keep total time consistent with the given time limit.
- Use the provided ingredients as primary, adding only common pantry items as needed.
- While generating steps, dont add step number.

Rules:
- No explanations or markdown.
- No text outside the JSON.
`;

    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content:
                "You are a professional chef and recipe developer. Follow instructions exactly and return valid JSON.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
        }),
      }
    );

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error("Groq details error:", errorText);
      return NextResponse.json(
        { error: "Groq API request failed" },
        { status: 500 }
      );
    }

    const data = await groqResponse.json();
    const rawText = data?.choices?.[0]?.message?.content || "";

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      console.error("JSON parse error (details):", e, rawText);
      return NextResponse.json(
        { error: "AI response was not valid JSON" },
        { status: 500 }
      );
    }

    return NextResponse.json({ recipe: parsed.recipe || null });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong generating the recipe" },
      { status: 500 }
    );
  }
}
