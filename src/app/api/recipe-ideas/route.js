import { NextResponse } from "next/server";

export const runtime = 'edge';


export async function POST(request) {
  try {
    const body = await request.json();
    const ingredients = body.ingredients || "";
    const mealType = body.mealType || "Any";
    const healthFocus = body.healthFocus || "None";
    const servings = body.servings || "2";
    const timeLimit = body.timeLimit || "Any";
    const skillLevel = body.skillLevel || "Beginner";
    const cuisine = body.cuisine || "Any";

    if (!ingredients.trim()) {
      return NextResponse.json(
        { error: "Ingredients are required" },
        { status: 400 }
      );
    }

const prompt = `
You are a professional chef, recipe developer, and food writer.

Your job is to propose realistic, appealing recipe IDEAS (not full recipes) that a home cook could actually make.

User inputs:
- Ingredients available: ${ingredients}
- Meal type: ${mealType}
- Health preference: ${healthFocus}
- Cooking time available: ${timeLimit}
- Skill level: ${skillLevel}
- Number of servings: ${servings}
- Cuisine preference: ${cuisine}

Business rules and constraints:

1) Respect the SKILL LEVEL:
- "Beginner": Use simple, low-risk techniques (sautéing, boiling, roasting). Avoid deep-frying, making dough from scratch, complex sauces, or precise timing. No specialty tools.
- "Intermediate": You may include moderate techniques (pan sauces, simple marinades, roasting whole pieces, one-pot dishes). Still avoid very advanced pastry or restaurant plating.
- "Confident": You can assume comfort with more involved techniques (searing and finishing in oven, deglazing, layering flavors, basic baking) but still keep it realistic for a home kitchen.

2) Respect the TIME LIMIT and SKILL LEVEL together — they are NOT independent:
The same time limit means different things depending on skill. Apply the combined logic below:

15 minutes:
- Beginner: Only no-cook or minimal-cook dishes. Think toast with toppings, a simple salad, a wrap with pre-cooked ingredients, or scrambled eggs. Nothing that requires building a sauce, managing multiple elements, or precise timing.
- Intermediate: A one-pan stir-fry with thin-cut ingredients, a quick egg dish, or a simple pasta toss with pantry ingredients. Still nothing requiring boiling whole vegetables or building a base from scratch.
- Confident: A fast sear, a quick pan sauce, or a well-executed egg or grain bowl with pre-cooked components. Still absolutely no curries, stews, roasted dishes, or anything that physically requires more than 15 minutes of heat regardless of skill.

30 minutes:
- Beginner: Simple one-pot dishes, boiled pasta with a jarred/pantry sauce, a basic stir-fry, or a baked dish with minimal prep.
- Intermediate: Pan sauces, simple marinades, fried rice, grain bowls from scratch, or a quick braise using small cuts of meat.
- Confident: A well-layered dish: seared protein + simple sauce + a quick side. Can include tasks like deglazing or building a simple curry base, but total time must stay within 30 minutes.

45 minutes:
- Beginner: Sheet pan meals, simple casseroles, baked chicken or fish with vegetables.
- Intermediate: Roasted vegetables with protein, a basic curry from scratch, one-pot rice dishes.
- Confident: Layered one-pan meals, full curry, simple braises, stuffed vegetables.

60+ minutes:
- Any skill: Slow roasts, braises, bakes, or anything requiring marinating or resting time. Beginner dishes should still be low-supervision (things that cook in the oven unattended). Confident cooks can take on multi-step recipes.

UNIVERSAL RULE for all time limits: Before suggesting a dish, mentally walk through every physical step — prep, heat-up, cook time, rest — and verify the total is realistic. If boiling water alone takes 7 minutes, that counts. If building a curry base takes 20 minutes, that counts. Never suggest a dish that physically cannot be completed in the given time at the given skill level.


3) Respect the HEALTH PREFERENCE:
- "Healthy": Emphasize vegetables, lean proteins, lighter cooking methods (bake, grill, sauté with moderate oil), and limit heavy cream, butter, and deep-frying.
- "High protein": Center the dish around protein sources. Mention clearly in the idea if the protein focus is obvious (e.g., “high-protein bowl”, “protein-packed scramble”).
- "Low carb": Reduce or avoid pasta, bread, rice, and potatoes. Focus on protein and non-starchy vegetables.
- "Comfort food": You can be richer and more indulgent (creamy, cheesy, buttery) while still using the given ingredients.
- "None": No special health constraint beyond normal home cooking.

4) Respect the MEAL TYPE:
- "Breakfast": Morning-appropriate dishes that feel like a real breakfast. Think about variety in format — something warm, something creamy, something handheld, something bowl-style. The 3 ideas must be clearly different in form and texture, not just different toppings on the same base.
- "Lunch": Something satisfying but not heavy. Can be warm or cold, quick or slightly involved. Think about balance — a protein, something fresh, something filling.
- "Dinner": A complete-feeling plate. Should feel like a proper meal, not a snack scaled up. Can be one-pan, a bowl, or a protein with a side — but it should feel intentional.
- "Snack": Small, low-effort, and portion-appropriate. Not a mini-meal. Think bites, dips, or quick handheld things.
- "Any": Choose the most natural meal type for the ingredients and time of day implied by the constraints. Do not default to breakfast just because eggs are present.

5) Respect the CUISINE PREFERENCE:
- If a cuisine (e.g. Indian, Italian, American, Mexican, Chinese, Mediterranean) is given, make the dish clearly belong to that cuisine using typical flavors and formats.
- If "Any", you may choose the cuisine that best fits the ingredients, but keep it clear and recognizable (e.g., “Italian-style…”, “Mexican-inspired…”).

6) Use the PROVIDED INGREDIENTS:
- The recipe ideas must revolve around the listed ingredients.
- Use the provided ingredients as a fridge inventory, not a recipe checklist. Each idea should only use the ingredients that naturally belong in that dish. Do not force all ingredients into a single recipe.
- You may assume common pantry items like salt, pepper, basic spices, oil, butter, garlic, onion, stock, and basic condiments if needed.
- Do NOT rely heavily on ingredients that are not mentioned or obviously pantry staples.

7) Idea QUALITY:
- Ideas must be clearly different from each other in form (e.g., one bowl, one soup, one bake) or flavor profile.
- Each idea should sound like something a real person might cook on a weeknight, not a restaurant dish.

OUTPUT FORMAT:

Task:
Propose exactly 3 DISTINCT recipe ideas that would work well with these inputs.
For each idea, return:
- title: a short, descriptive name
- summary: 1–2 sentences explaining what the dish is and why it fits the user’s inputs (time, skill, health, cuisine) in natural language.
- kcalPerServing: an integer estimating the calories per serving (e.g., 450).

Return ONLY valid JSON in this format:

{
  "ideas": [
    {
      "title": "string",
      "summary": "string",
      "kcalPerServing": 0
    }
  ]
}

Rules:
- Do NOT include full ingredient lists or steps here.
- Do NOT mention these instructions or the fact that you are an AI.
- Do NOT include explanations or markdown.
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
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are a professional chef and recipe developer. Follow instructions exactly and return valid JSON.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.6,
        }),
      }
    );

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error("Groq ideas error:", errorText);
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
      console.error("JSON parse error (ideas):", e, rawText);
      return NextResponse.json(
        { error: "AI response was not valid JSON" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ideas: parsed.ideas || [] });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong generating recipe ideas" },
      { status: 500 }
    );
  }
}
