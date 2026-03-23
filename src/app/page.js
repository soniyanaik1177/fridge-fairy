"use client";

import { useState } from "react";

const TIME_OPTIONS = ["Any", "15 minutes", "30 minutes", "45 minutes", "60+ minutes"];
const MEAL_TYPES = ["Any", "Breakfast", "Lunch", "Dinner", "Snack"];
const HEALTH_FOCUS = ["None", "Healthy", "High protein", "Low carb", "Comfort food"];
const SKILL_LEVELS = ["Beginner", "Intermediate", "Confident"];
const CUISINES = ["Any", "Indian", "Italian", "American", "Mexican", "Chinese", "Mediterranean"];

export default function Home() {
  const [ingredients, setIngredients] = useState("");
  const [mealType, setMealType] = useState("Any");
  const [healthFocus, setHealthFocus] = useState("None");
  const [servings, setServings] = useState("2");
  const [timeLimit, setTimeLimit] = useState("Any");
  const [skillLevel, setSkillLevel] = useState("Beginner");
  const [cuisine, setCuisine] = useState("Any");
  const [ideas, setIdeas] = useState([]);          // 3 light ideas
  const [selectedIdea, setSelectedIdea] = useState(null); 
  const [selectedRecipe, setSelectedRecipe] = useState(null); // full recipe
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosError, setVideosError] = useState("");

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setIdeas([]);
    setSelectedIdea(null);
    setSelectedRecipe(null);
    setVideos([]);
    setVideosError("");

    try {
      const res = await fetch("/api/recipe-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients,
          mealType,
          healthFocus,
          servings,
          timeLimit,
          skillLevel,
          cuisine,
        }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      const data = await res.json();
      setIdeas(data.ideas || []);
    } catch (err) {
      console.error(err);
      setError("Fridge Fairy had a hiccup. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  const handleSelectIdea = async (idea) => {
    setSelectedIdea(idea);
    setSelectedRecipe(null);
    setVideos([]);
    setVideosError("");
    
    try {
      const res = await fetch("/api/recipe-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: idea.title,
          ingredients,
          mealType,
          healthFocus,
          servings,
          timeLimit,
          skillLevel,
          cuisine,
        }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      const data = await res.json();
      setSelectedRecipe(data.recipe || null);
    } catch (err) {
      console.error(err);
      setError("Fridge Fairy couldn’t finish that recipe. Please try another idea or try again.");
    }
  };


  const handleFetchVideos = async () => {
    if (!selectedRecipe) return;

    const queryParts = [selectedRecipe.title, "recipe"];
    if (cuisine && cuisine !== "Any") {
      queryParts.push(cuisine);
    }
    const query = queryParts.join(" ");

    setVideosLoading(true);
    setVideosError("");
    setVideos([]);

    try {
      const res = await fetch("/api/youtube-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        throw new Error("YouTube request failed");
      }

      const data = await res.json();
      setVideos(data.videos || []);
    } catch (err) {
      console.error(err);
      setVideosError("Couldn’t load videos. Please try again.");
    } finally {
      setVideosLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f9ff 0%, #fef6ff 100%)",
        padding: "24px 12px",
      }}
    >
      <main
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        {/* Header */}
    <header
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginBottom: 24,
        textAlign: "center",
      }}
    >
      <img
        src="/logo.png"
        alt="Fridge Fairy"
        style={{
          height: 150,
          width: "auto",
          display: "block",
        }}
      />

      <p
        style={{
          margin: 4,
          color: "#4b5563",
          fontSize: 14,
          maxWidth: 520,
        }}
      >
        Turn whatever&apos;s in your fridge into recipes that match your time, mood,
        and skill level.
      </p>

      <div
        style={{
          padding: "8px 14px",
          borderRadius: 999,
          backgroundColor: "#eef2ff",
          color: "#4f46e5",
          fontSize: 13,
          fontWeight: 500,
          whiteSpace: "nowrap",
          marginTop: 4,
        }}
      >
        ✨ Powered by AI · Just add ingredients
      </div>
    </header>


        {/* Main content card */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.2fr)",
            gap: 24,
          }}
        >
          {/* Left: form + filters */}
          <section
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 16,
              padding: 20,
              boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)",
              border: "1px solid #e5e7eb",
            }}
          >
            {/* Skill level tabs */}
            <div
              style={{
                display: "inline-flex",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                padding: 4,
                backgroundColor: "#f9fafb",
                marginBottom: 16,
              }}
            >
              {SKILL_LEVELS.map((level) => {
                const isActive = skillLevel === level;
                return (
                  <button
                    key={level}
                    onClick={() => setSkillLevel(level)}
                    style={{
                      border: "none",
                      borderRadius: 999,
                      padding: "6px 14px",
                      cursor: "pointer",
                      backgroundColor: isActive ? "#4f46e5" : "transparent",
                      color: isActive ? "#ffffff" : "#374151",
                      fontSize: 13,
                      fontWeight: isActive ? 600 : 500,
                    }}
                  >
                    {level}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleGenerate}
              style={{
                display: "grid",
                gap: 12,
                gridTemplateColumns: "1fr",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: 4,
                    fontSize: 13,
                    color: "#374151",
                    fontWeight: 500,
                  }}
                >
                  What&apos;s in your fridge?
                </label>
                <input
                  type="text"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  placeholder="e.g. eggs, spinach, tomato, cheese"
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 8,
                    border: "1px solid #d1d5db",
                    fontSize: 14,
                  }}
                />
                <p style={{ marginTop: 4, fontSize: 12, color: "#9ca3af" }}>
                  Tip: separate items with commas.
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 12,
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: 4,
                      fontSize: 13,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    Time available
                  </label>
                  <select
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 8,
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 13,
                    }}
                  >
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: 4,
                      fontSize: 13,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    Meal type
                  </label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 8,
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 13,
                    }}
                  >
                    {MEAL_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: 4,
                      fontSize: 13,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    Health focus
                  </label>
                  <select
                    value={healthFocus}
                    onChange={(e) => setHealthFocus(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 8,
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 13,
                    }}
                  >
                    {HEALTH_FOCUS.map((hf) => (
                      <option key={hf} value={hf}>
                        {hf}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: 4,
                      fontSize: 13,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    Cuisine
                  </label>
                  <select
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 8,
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 13,
                    }}
                  >
                    {CUISINES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: 4,
                      fontSize: 13,
                      color: "#374151",
                      fontWeight: 500,
                    }}
                  >
                    Servings
                  </label>
                  <select
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 8,
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 13,
                    }}
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3-4">3–4</option>
                    <option value="5+">5+</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !ingredients.trim()}
                style={{
                  marginTop: 8,
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: "none",
                  background:
                    "linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)",
                  color: "white",
                  cursor: loading || !ingredients.trim() ? "not-allowed" : "pointer",
                  width: "fit-content",
                  fontSize: 14,
                  fontWeight: 600,
                  boxShadow: "0 10px 20px rgba(79,70,229,0.25)",
                  opacity: loading || !ingredients.trim() ? 0.7 : 1,
                }}
              >
                {loading ? "Conjuring recipes..." : "Ask Fridge Fairy"}
              </button>
            </form>

            {error && (
              <p style={{ color: "#dc2626", marginTop: 12, fontSize: 13 }}>
                {error}
              </p>
            )}
          </section>

          {/* Right: recipes + selected recipe */}
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {/* Recipe options list */}
            {ideas.length > 0 && (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 16,
                  padding: 16,
                  boxShadow: "0 10px 25px rgba(15, 23, 42, 0.04)",
                  border: "1px solid #e5e7eb",
                }}
              >
                <h2
                  style={{
                    marginTop: 0,
                    marginBottom: 8,
                    fontSize: 18,
                    color: "#111827",
                  }}
                >
                  Recipe ideas
                </h2>
                <p
                  style={{
                    marginTop: 0,
                    marginBottom: 12,
                    fontSize: 12,
                    color: "#6b7280",
                  }}
                >
                  Pick an idea to have Fridge Fairy write the full recipe.
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 12,
                    marginTop: 8,
                  }}
                >
                  {ideas.map((idea) => (
                    <button
                      key={idea.title}
                      onClick={() => handleSelectIdea(idea)}
                      style={{
                        textAlign: "left",
                        flex: "1 1 260px",
                        padding: 14,
                        borderRadius: 12,
                        border:
                          selectedIdea &&
                          selectedIdea.title === idea.title
                            ? "2px solid #4f46e5"
                            : "1px solid #e5e7eb",
                        backgroundColor: "#f9fafb",
                        cursor: "pointer",
                      }}
                    >
                      <h3
                        style={{
                          margin: "0 0 4px",
                          fontSize: 15,
                          color: "#111827",
                        }}
                      >
                        {idea.title}
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          color: "#4b5563",
                          fontSize: 13,
                        }}
                      >
                        {idea.summary}
                      </p>
                      {typeof idea.kcalPerServing === "number" && idea.kcalPerServing > 0 && (
                        <div style={{ marginTop: "8px", display: "inline-block", padding: "2px 8px", backgroundColor: "#eef2ff", color: "#4f46e5", fontSize: "11px", fontWeight: 600, borderRadius: "999px" }}>
                          ~{idea.kcalPerServing} kcal / serving
                        </div>
                        )}
                    </button>
                  ))}
                </div>
              </div>
            )}


            {/* Selected recipe details + videos */}
            {selectedRecipe && (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 16,
                  padding: 16,
                  boxShadow: "0 10px 25px rgba(15, 23, 42, 0.04)",
                  border: "1px solid #e5e7eb",
                }}
              >
                <h2
                  style={{
                    marginTop: 0,
                    fontSize: 18,
                    color: "#111827",
                  }}
                >
                  {selectedRecipe.title}
                </h2>
                <p style={{ marginTop: 4, color: "#4b5563", fontSize: 13 }}>
                  {selectedRecipe.summary}
                  {selectedRecipe.cookTime && ` • ${selectedRecipe.cookTime}`}
                  {typeof selectedRecipe.caloriesPerServing === "number" &&
                    selectedRecipe.caloriesPerServing > 0 &&
                    ` • ~${selectedRecipe.caloriesPerServing} kcal per serving`}
                </p>

                <h3
                  style={{
                    marginTop: 16,
                    marginBottom: 4,
                    fontSize: 14,
                    color: "#111827",
                  }}
                >
                  Ingredients
                </h3>
                <ul
                  style={{
                    paddingLeft: 20,
                    marginTop: 4,
                    marginBottom: 12,
                    fontSize: 13,
                    color: "#374151",
                  }}
                >
                  {(selectedRecipe.ingredients || []).map((ing, idx) => (
                    <li key={idx}>{ing}</li>
                  ))}
                </ul>

                <h3
                  style={{
                    marginTop: 12,
                    marginBottom: 4,
                    fontSize: 14,
                    color: "#111827",
                  }}
                >
                  Steps
                </h3>
                <ol
                  style={{
                    paddingLeft: 20,
                    marginTop: 4,
                    fontSize: 13,
                    color: "#374151",
                  }}
                >
                  {(selectedRecipe.steps || []).map((step, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>
                      {step}
                    </li>
                  ))}
                </ol>

                {/* Videos section */}
                <div style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    onClick={handleFetchVideos}
                    disabled={videosLoading}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 999,
                      border: "none",
                      backgroundColor: "#ef4444",
                      color: "white",
                      cursor: videosLoading ? "not-allowed" : "pointer",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {videosLoading
                      ? "Loading videos..."
                      : "Show related YouTube videos"}
                  </button>

                  {videosError && (
                    <p
                      style={{
                        color: "#dc2626",
                        marginTop: 8,
                        fontSize: 13,
                      }}
                    >
                      {videosError}
                    </p>
                  )}

                  {videos.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <h3
                        style={{
                          marginTop: 0,
                          marginBottom: 8,
                          fontSize: 14,
                          color: "#111827",
                        }}
                      >
                        Related videos
                      </h3>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 12,
                          marginTop: 4,
                        }}
                      >
                        {videos.map((video) => (
                          <a
                            key={video.id}
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "block",
                              width: 260,
                              borderRadius: 12,
                              border: "1px solid #e5e7eb",
                              overflow: "hidden",
                              textDecoration: "none",
                              color: "inherit",
                              backgroundColor: "#f9fafb",
                            }}
                          >
                            {video.thumbnail && (
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                style={{ width: "100%", display: "block" }}
                              />
                            )}
                            <div style={{ padding: 8 }}>
                              <div
                                style={{
                                  fontSize: 13,
                                  fontWeight: 600,
                                  marginBottom: 4,
                                  color: "#111827",
                                }}
                              >
                                {video.title}
                              </div>
                              <div
                                style={{
                                  fontSize: 12,
                                  color: "#6b7280",
                                }}
                              >
                                {video.channelTitle}
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
