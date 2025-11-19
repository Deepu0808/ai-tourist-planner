import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Loader2,
  Sparkles,
  Download,
} from "lucide-react";

export default function AITouristPlanner() {
  const [formData, setFormData] = useState({
    destination: "",
    duration: "",
    budget: "",
    interests: [],
    travelStyle: "",
    groupSize: "",
  });

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const interests = ["Culture", "Adventure", "Food", "Nature", "History", "Shopping", "Nightlife", "Relaxation"];
  const travelStyles = ["Budget", "Mid-range", "Luxury", "Backpacker"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (interest) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest) ? prev.interests.filter((i) => i !== interest) : [...prev.interests, interest],
    }));
  };

  const generatePlan = async () => {
    if (!formData.destination || !formData.duration || !formData.budget) {
      alert("Please fill in destination, duration and budget");
      return;
    }

    setLoading(true);

    // Strict JSON-only prompt
    const prompt = `
You MUST respond with valid JSON only. No explanations, no extra text, no formatting.
Return a JSON object matching EXACTLY this structure (use realistic values):

{
  "destination": "",
  "overview": "",
  "dailyItinerary": [
    {
      "day": 1,
      "title": "",
      "activities": [
        { "time": "", "activity": "", "description": "", "cost": "", "tips": "" }
      ],
      "meals": { "breakfast": "", "lunch": "", "dinner": "" },
      "accommodation": ""
    }
  ],
  "budgetBreakdown": {
    "accommodation": "",
    "food": "",
    "activities": "",
    "transportation": "",
    "miscellaneous": ""
  },
  "travelTips": [],
  "packing": []
}

Fill with real data for:
Destination: ${formData.destination}
Duration: ${formData.duration} days
Budget: ${formData.budget}
Travel Style: ${formData.travelStyle}
Group Size: ${formData.groupSize}
Interests: ${formData.interests.join(", ")}
`;

    try {
      const resp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!resp.ok) {
        const t = await resp.text().catch(() => "");
        throw new Error("Backend error: " + (t || resp.statusText));
      }

      const data = await resp.json();

      // If backend parsed JSON, it returns { success: true, plan: {...} }
      if (data.success && data.plan) {
        setPlan(data.plan);
      } else if (data.success === false && data.raw) {
        // Model returned non-JSON raw text; show helpful message
        console.error("Model returned non-JSON:", data.raw);
        alert("Failed to generate plan: Model returned non-JSON response. See console for raw output.");
      } else {
        // Unexpected backend response
        console.error("Unexpected backend response:", data);
        alert("Failed to generate plan: Unexpected backend response. See console.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate plan: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadPlan = () => {
    if (!plan) return;
    const text = `
${plan.destination.toUpperCase()} - ${formData.duration} Day Travel Plan

OVERVIEW
${plan.overview}

DAILY ITINERARY
${plan.dailyItinerary
  .map((day) => `
Day ${day.day}: ${day.title}

Activities:
${day.activities
  .map(
    (a) => `  ${a.time} - ${a.activity}
    ${a.description}
    Cost: ${a.cost}
    Tips: ${a.tips}
`
  )
  .join("\n")}
Meals:
  Breakfast: ${day.meals.breakfast}
  Lunch: ${day.meals.lunch}
  Dinner: ${day.meals.dinner}
Accommodation: ${day.accommodation}`)
  .join("\n---\n")}

BUDGET BREAKDOWN
Accommodation: $${plan.budgetBreakdown.accommodation}
Food: $${plan.budgetBreakdown.food}
Activities: $${plan.budgetBreakdown.activities}
Transportation: $${plan.budgetBreakdown.transportation}
Miscellaneous: $${plan.budgetBreakdown.miscellaneous}

TRAVEL TIPS
${(plan.travelTips || []).map((t, i) => `${i + 1}. ${t}`).join("\n")}

PACKING LIST
${(plan.packing || []).map((p, i) => `${i + 1}. ${p}`).join("\n")}
`.trim();

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formData.destination.replace(/\s+/g, "_")}_travel_plan.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-purple-600" />
            <h1 className="text-4xl font-bold text-gray-800">AI Tourist Plan Generator</h1>
          </div>
          <p className="text-gray-600">Powered by Generative AI</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Trip Details</h2>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  Destination
                </label>
                <input name="destination" value={formData.destination} onChange={handleInputChange} placeholder="e.g., Paris, Tokyo" className="w-full px-4 py-3 border rounded-lg" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2"><Calendar className="w-4 h-4" /> Duration (days)</label>
                  <input type="number" name="duration" value={formData.duration} onChange={handleInputChange} min="1" className="w-full px-4 py-3 border rounded-lg" />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold mb-2"><DollarSign className="w-4 h-4" /> Budget ($)</label>
                  <input type="number" name="budget" value={formData.budget} onChange={handleInputChange} className="w-full px-4 py-3 border rounded-lg" />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2"><Users className="w-4 h-4" /> Group Size</label>
                <input type="number" name="groupSize" value={formData.groupSize} onChange={handleInputChange} min="1" className="w-full px-4 py-3 border rounded-lg" />
              </div>

              <div>
                <label className="text-sm font-semibold mb-2 block">Travel Style</label>
                <select name="travelStyle" value={formData.travelStyle} onChange={handleInputChange} className="w-full px-4 py-3 border rounded-lg">
                  <option value="">Select travel style</option>
                  {travelStyles.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold mb-3 block">Interests</label>
                <div className="flex flex-wrap gap-2">
                  {interests.map((i) => (
                    <button key={i} type="button" onClick={() => toggleInterest(i)} className={`px-4 py-2 rounded-full text-sm font-medium ${formData.interests.includes(i) ? "bg-purple-600 text-white" : "bg-gray-100"}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={generatePlan} disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-lg">
                {loading ? (<><Loader2 className="w-5 h-5 animate-spin" /> Generating...</>) : (<><Sparkles className="w-5 h-5" /> Generate AI Travel Plan</>)}
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="bg-white rounded-2xl shadow-xl p-6 max-h-[800px] overflow-y-auto">
            {!plan && !loading && (
              <div className="h-full flex items-center justify-center text-center p-8">
                <div>
                  <MapPin className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Plan Yet</h3>
                  <p className="text-gray-500">Fill in your trip details and click generate to create your personalized travel plan!</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4" />
                  <p className="text-gray-600">AI is crafting your itinerary...</p>
                </div>
              </div>
            )}

            {plan && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800">{plan.destination}</h2>
                  <button onClick={downloadPlan} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg"><Download className="w-4 h-4" /> Download</button>
                </div>

                <p className="text-gray-600">{plan.overview}</p>

                <div className="bg-purple-50 rounded-lg p-4">
                  <h3 className="font-bold text-lg mb-3">Budget Breakdown</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between"><span>Accommodation:</span><span className="font-semibold">${plan.budgetBreakdown.accommodation}</span></div>
                    <div className="flex justify-between"><span>Food:</span><span className="font-semibold">${plan.budgetBreakdown.food}</span></div>
                    <div className="flex justify-between"><span>Activities:</span><span className="font-semibold">${plan.budgetBreakdown.activities}</span></div>
                    <div className="flex justify-between"><span>Transport:</span><span className="font-semibold">${plan.budgetBreakdown.transportation}</span></div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-3">Daily Itinerary</h3>
                  {plan.dailyItinerary.map((day, idx) => (
                    <div key={idx} className="mb-6 border-l-4 border-purple-600 pl-4">
                      <h4 className="font-bold text-lg text-purple-600 mb-2">Day {day.day}: {day.title}</h4>

                      {day.activities.map((activity, aidx) => (
                        <div key={aidx} className="mb-3 bg-gray-50 rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <Clock className="w-4 h-4 text-purple-600 mt-1" />
                            <div className="flex-1">
                              <div className="font-semibold">{activity.time} - {activity.activity}</div>
                              <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500"><span>💰 {activity.cost}</span><span>💡 {activity.tips}</span></div>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className="mt-3 text-sm bg-blue-50 rounded-lg p-3"><div className="font-semibold mb-1">🍽️ Meals</div><div>Breakfast: {day.meals.breakfast}</div><div>Lunch: {day.meals.lunch}</div><div>Dinner: {day.meals.dinner}</div></div>
                      <div className="mt-2 text-sm bg-green-50 rounded-lg p-3"><div className="font-semibold">🏨 {day.accommodation}</div></div>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-50 rounded-lg p-4"><h3 className="font-bold text-lg mb-2">✈️ Travel Tips</h3><ul className="list-disc list-inside space-y-1 text-sm">{(plan.travelTips || []).map((t,i)=>(<li key={i}>{t}</li>))}</ul></div>

                <div className="bg-pink-50 rounded-lg p-4"><h3 className="font-bold text-lg mb-2">🎒 Packing List</h3><div className="grid grid-cols-2 gap-2 text-sm">{(plan.packing || []).map((p,i)=>(<div key={i}>✓ {p}</div>))}</div></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
