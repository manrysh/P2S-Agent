/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialize Gemini API client to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
      throw new Error("GEMINI_API_KEY is not configured. Please provide your API key in the Settings > Secrets panel of Google AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// In-memory Database for Pawsure AI Sandbox
interface CatProfile {
  id: string;
  name: string;
  breed: string;
  age: number;
  foodInstructions: string;
  litterHabits: string;
  medicalNeeds: string;
  personality: string;
  photoUrl: string;
  emergencyContact: string;
  vetInfo: string;
}

interface Activity {
  type: string;
  time: string;
  note: string;
  photoUrl?: string;
}

interface SitterLog {
  bookingId: string;
  checkInTime?: string;
  checkOutTime?: string;
  activities: Activity[];
  photoUrls: string[];
  notes: string;
}

interface Booking {
  id: string;
  catIds: string[];
  dates: string;
  startTime: string;
  duration: number;
  status: 'pending' | 'assigned' | 'checked_in' | 'completed';
  price: number;
  sitterName?: string;
  reportText?: string;
}

interface ChatMessage {
  id: string;
  bookingId: string;
  sender: 'parent' | 'sitter';
  text: string;
  timestamp: string;
}

// Pre-populated realistic initial data
let cats: CatProfile[] = [
  {
    id: "cat_1",
    name: "Luna",
    breed: "Ragdoll",
    age: 2,
    foodInstructions: "Feed 1/2 can of Royal Canin Wet Food at 2:00 PM. Keep water fountain filled with fresh cold water.",
    litterHabits: "Scoop the litter box once daily. She prefers pine litter.",
    medicalNeeds: "None. Ensure she doesn't swallow loose strings or rubber bands.",
    personality: "Super social, playful, and affectionate. She loves the feather wand and will chirp when happy.",
    photoUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400",
    emergencyContact: "Aunt Sarah (+1 555-0192)",
    vetInfo: "Green Valley Animal Hospital (+1 555-0150)"
  },
  {
    id: "cat_2",
    name: "Milo",
    breed: "British Shorthair",
    age: 4,
    foodInstructions: "1/4 cup of Hills Science Diet dry food. Milo eats slowly, protect his bowl from Luna!",
    litterHabits: "He uses the secondary litter box in the bathroom.",
    medicalNeeds: "Eye drops (cleanse eyes first) once daily due to chronic tear duct block.",
    personality: "Independent and quiet. He will hide under the bed initially. Best way to win him over is with Churu treats.",
    photoUrl: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=400",
    emergencyContact: "Aunt Sarah (+1 555-0192)",
    vetInfo: "Green Valley Animal Hospital (+1 555-0150)"
  }
];

let bookings: Booking[] = [
  {
    id: "booking_history_1",
    catIds: ["cat_1", "cat_2"],
    dates: "2026-06-25",
    startTime: "14:00",
    duration: 1,
    status: "completed",
    price: 45.00,
    sitterName: "Marcus Vance",
    reportText: `### 🐾 Pawsure AI Care Report — June 25, 2026

**Executive Care Summary**
We completed a comprehensive 1-hour in-home session for **Luna** and **Milo**. Marcus checked in at 14:02 and completed the session at 15:05. Both cats are safe, sound, and have been pampered according to your detailed profile specifications!

---

**1. 🥣 Physical Health & Nutrition Check**
*   **Feeding**: Marcus fed Luna her 1/2 can of Royal Canin Wet Food. Milo received his 1/4 cup of dry food. Marcus supervised the eating process perfectly, preventing Luna from encroaching on Milo's plate!
*   **Hydration**: Water fountain cleaned and replenished with cold filtered water. Both cats took a drink during the visit.
*   **Medication**: Marcus successfully administered Milo's eye drops after a gentle warm compress. Milo sat very patiently and was rewarded with half a tube of salmon Churu.

**2. 🎭 Emotional Status & Social Interaction**
*   **Luna (Ragdoll)**: Highly energetic and curious. She immediately met Marcus at the door. Had a robust 15-minute playtime session with the feather wand. Her energy remains positive, and she was chirping and kneading happily.
*   **Milo (British Shorthair)**: Milo was initially hiding behind the living room curtains. Marcus gave him space, spoke in a low voice, and eventually used a Churu treat to coax him out. By the end of the visit, Milo was sitting next to Marcus on the rug, slow-blinking!

**3. 🧹 Litter Box Audit**
*   Both litter boxes cleared of clumps and sprayed with pet-safe deodorizer. Litter levels topped up. Stool quality looked healthy and firm for both cats.

---

**🔮 Pawsure AI Professional Recommendations**
*   **Hydration Alert**: Milo drank a healthy amount, but keep an eye on his fountain intake over the weekend since dry food increases thirst.
*   **Socialization Tip**: Milo is showing faster adaptation to Marcus! We recommend sticking with Marcus for your next trip to maintain this hard-earned trust.
*   **Play Tip**: Luna seemed extremely fond of the feather wand; we suggest hiding it in a drawer between bookings so she doesn't chew on the string while unsupervised.`
  },
  {
    id: "booking_active_1",
    catIds: ["cat_1"],
    dates: "2026-06-28", // Next visit
    startTime: "13:00",
    duration: 1,
    status: "assigned",
    price: 35.00,
    sitterName: "Marcus Vance"
  }
];

let sitterLogs: { [bookingId: string]: SitterLog } = {
  "booking_active_1": {
    bookingId: "booking_active_1",
    activities: [
      { type: "Check-in", time: "13:02", note: "Marcus Checked-in securely. GPS location verified: within 15 meters of residence." }
    ],
    photoUrls: [],
    notes: ""
  }
};

let chatMessages: ChatMessage[] = [
  {
    id: "msg_1",
    bookingId: "booking_active_1",
    sender: "sitter",
    text: "Hello! I am on my way to visit Luna shortly. I will check in as soon as I arrive!",
    timestamp: "2026-06-28T12:45:00.000Z"
  }
];

// ================== API ROUTES ==================

// 1. Cats API
app.get("/api/cats", (req, res) => {
  res.json(cats);
});

app.post("/api/cats", (req, res) => {
  const newCat: CatProfile = {
    id: "cat_" + Date.now(),
    name: req.body.name || "Unnamed Cat",
    breed: req.body.breed || "Mixed Breed",
    age: Number(req.body.age) || 1,
    foodInstructions: req.body.foodInstructions || "Regular feeding.",
    litterHabits: req.body.litterHabits || "Clean litter daily.",
    medicalNeeds: req.body.medicalNeeds || "None.",
    personality: req.body.personality || "Friendly.",
    photoUrl: req.body.photoUrl || "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400",
    emergencyContact: req.body.emergencyContact || "",
    vetInfo: req.body.vetInfo || ""
  };
  cats.push(newCat);
  res.status(201).json(newCat);
});

app.put("/api/cats/:id", (req, res) => {
  const index = cats.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    cats[index] = { ...cats[index], ...req.body };
    res.json(cats[index]);
  } else {
    res.status(404).json({ error: "Cat not found" });
  }
});

app.delete("/api/cats/:id", (req, res) => {
  cats = cats.filter(c => c.id !== req.params.id);
  res.json({ success: true });
});

// 2. Bookings API
app.get("/api/bookings", (req, res) => {
  res.json(bookings);
});

app.post("/api/bookings", (req, res) => {
  const newBooking: Booking = {
    id: "booking_" + Date.now(),
    catIds: req.body.catIds || [],
    dates: req.body.dates || "2026-06-28",
    startTime: req.body.startTime || "12:00",
    duration: Number(req.body.duration) || 1,
    status: "pending",
    price: (req.body.catIds ? req.body.catIds.length : 1) * 35.00 * (Number(req.body.duration) || 1),
    sitterName: "Marcus Vance" // Assign Marcus Vance as the default sitter for MVP
  };
  bookings.push(newBooking);

  // Initialize sitter log
  sitterLogs[newBooking.id] = {
    bookingId: newBooking.id,
    activities: [],
    photoUrls: [],
    notes: ""
  };

  res.status(201).json(newBooking);
});

app.post("/api/bookings/:id/status", (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  if (booking) {
    booking.status = req.body.status;
    res.json(booking);
  } else {
    res.status(404).json({ error: "Booking not found" });
  }
});

// 3. Sitter Log API
app.get("/api/sitter-log/:bookingId", (req, res) => {
  let log = sitterLogs[req.params.bookingId];
  if (!log) {
    log = {
      bookingId: req.params.bookingId,
      activities: [],
      photoUrls: [],
      notes: ""
    };
    sitterLogs[req.params.bookingId] = log;
  }
  res.json(log);
});

app.post("/api/sitter-log/:bookingId/check-in", (req, res) => {
  const bookingId = req.params.bookingId;
  const log = sitterLogs[bookingId] || { bookingId, activities: [], photoUrls: [], notes: "" };
  
  const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  log.checkInTime = timeStr;
  
  // Add activity log
  const checkInAct: Activity = {
    type: "Check-in",
    time: timeStr,
    note: "Sitter checked in. GPS coordinates verified within perimeter. Pre-service AI instruction check completed."
  };
  log.activities.push(checkInAct);
  sitterLogs[bookingId] = log;

  // Update booking status
  const booking = bookings.find(b => b.id === bookingId);
  if (booking) {
    booking.status = "checked_in";
  }

  res.json(log);
});

app.post("/api/sitter-log/:bookingId/check-out", (req, res) => {
  const bookingId = req.params.bookingId;
  const log = sitterLogs[bookingId];
  if (!log) return res.status(404).json({ error: "Log not found" });

  const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  log.checkOutTime = timeStr;

  const checkOutAct: Activity = {
    type: "Check-out",
    time: timeStr,
    note: "Sitter checked out securely. Home lock verified, final cat safety scan complete."
  };
  log.activities.push(checkOutAct);

  // Update booking status
  const booking = bookings.find(b => b.id === bookingId);
  if (booking) {
    booking.status = "completed";
  }

  res.json(log);
});

app.post("/api/sitter-log/:bookingId/activity", (req, res) => {
  const bookingId = req.params.bookingId;
  const log = sitterLogs[bookingId];
  if (!log) return res.status(404).json({ error: "Log not found" });

  const activity: Activity = {
    type: req.body.type || "Other",
    time: req.body.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    note: req.body.note || "",
    photoUrl: req.body.photoUrl
  };

  log.activities.push(activity);
  if (req.body.photoUrl) {
    log.photoUrls.push(req.body.photoUrl);
  }

  res.json(log);
});

app.post("/api/sitter-log/:bookingId/notes", (req, res) => {
  const bookingId = req.params.bookingId;
  const log = sitterLogs[bookingId];
  if (!log) return res.status(404).json({ error: "Log not found" });

  log.notes = req.body.notes || "";
  res.json(log);
});

// 4. Chat Messages API
app.get("/api/chat/:bookingId", (req, res) => {
  const messages = chatMessages.filter(m => m.bookingId === req.params.bookingId);
  res.json(messages);
});

app.post("/api/chat/:bookingId", (req, res) => {
  const msg: ChatMessage = {
    id: "msg_" + Date.now(),
    bookingId: req.params.bookingId,
    sender: req.body.sender || "parent",
    text: req.body.text || "",
    timestamp: new Date().toISOString()
  };
  chatMessages.push(msg);
  res.status(201).json(msg);
});

// 5. AI Report Generation Route (using server-side Gemini 3.5 Flash!)
app.post("/api/generate-report/:bookingId", async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found." });
    }

    const log = sitterLogs[bookingId];
    if (!log) {
      return res.status(400).json({ error: "No sitter logs found for this booking. You must check-in and log activities first!" });
    }

    // Get profiles of cats involved
    const bookingCats = cats.filter(c => booking.catIds.includes(c.id));
    const catsDataStr = bookingCats.map(c => `
- Cat Name: ${c.name}
  Breed: ${c.breed}
  Age: ${c.age} years
  Personality: ${c.personality}
  Food Instructions: ${c.foodInstructions}
  Litter Habits: ${c.litterHabits}
  Medical Needs: ${c.medicalNeeds}
    `).join("\n");

    const activitiesStr = log.activities.map(a => `
[${a.time}] ${a.type}: ${a.note} ${a.photoUrl ? '(Attached verification photo)' : ''}
    `).join("\n");

    const prompt = `
You are the Pawsure AI "Intelligent At-Home Cat-Sitting Full-Process Quality Control Agent". 
Your role is to compile a comforting, comprehensive, and highly professional Daily Health & Emotional Report for the pet parent, synthesizing the raw logs submitted by our vetted sitter in the home.

Here is the profile details for the cats under our care:
${catsDataStr}

Here is the raw activity log submitted by our sitter, Marcus Vance, during today's visit:
Sitter Notes: "${log.notes || 'None submitted.'}"
Check-in Time: ${log.checkInTime || 'Not recorded'}
Check-out Time: ${log.checkOutTime || 'Not recorded'}
Logged Activities:
${activitiesStr}

Please generate a highly polished, formatted Markdown report. Keep your tone professional, empathetic, and detail-oriented. Tidy up the logs, and focus on providing complete visual assurance to the owner. Do not reveal you are an LLM; you are the Pawsure AI Quality Control Agent.

The generated report MUST include these exact sections in Markdown:
1. ### 🐾 Pawsure AI Care Report — ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
2. **Executive Care Summary**: A comforting, professional narrative detailing the overall visit and status of the home and cats.
3. **🥣 Physical Health & Nutrition Check**: Synthesize feeding (whether instructions were followed), water level/fountain hygiene, and any physical or medication observations.
4. **🎭 Emotional Status & Social Interaction**: Synthesize each cat's mood, stress levels, playfulness, and comfort with the sitter based on play sessions, treat logs, and notes.
5. **🧹 Litter Box Audit**: Report on litter box clearing, stool quality/health, or general sanitation.
6. **🔮 Pawsure AI Care Recommendations**: Construct 2-3 specific, highly intelligent behavioral or care recommendations for the parent based on the cat's profile and today's observations (e.g. hydration tips, playtime preference, or socialization progression).

Keep the Markdown structure clean and readable. Provide real assurance!
    `;

    // Instantiate Gemini client safely
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const reportText = response.text || "Failed to generate report text from Gemini.";
    
    // Save generated report to booking
    booking.reportText = reportText;
    booking.status = "completed"; // Automatically complete the booking once report is finalized!

    res.json({ reportText });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred while compiling the AI report." });
  }
});


// ================== VITE DEVELOPMENT / STAGES ==================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
