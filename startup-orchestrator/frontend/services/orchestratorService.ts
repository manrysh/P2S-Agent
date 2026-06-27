import { GoogleGenAI } from '@google/genai';
import { AgentRole, StartupPlan } from '../types.ts';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });
const MODEL = 'gemini-2.5-flash';

export const generateStartupPlan = async (
  painPoint: string,
  onProgress: (role: AgentRole, status: 'thinking' | 'done' | 'error', data?: string) => void
): Promise<StartupPlan> => {
  const plan: StartupPlan = {};

  try {
    // 1. CEO Agent
    onProgress('CEO', 'thinking');
    const ceoRes = await ai.models.generateContent({
      model: MODEL,
      contents: `You are the CEO of a new startup. The market pain point is: "${painPoint}". 
      Your task: Generate a compelling company name, a core mission statement, and a clear business model. 
      Format the output as clean Markdown with appropriate headings.`,
    });
    plan.ceo = ceoRes.text;
    onProgress('CEO', 'done', plan.ceo);

    // 2. PM/UX Agent
    onProgress('PM', 'thinking');
    const pmRes = await ai.models.generateContent({
      model: MODEL,
      contents: `You are the Lead Product Manager (PM/UX). Based on the CEO's vision below:
      
      --- CEO VISION ---
      ${plan.ceo}
      ------------------
      
      Your task: Design the MVP (Minimum Viable Product) core feature list. Focus on solving the core pain point efficiently.
      Format the output as clean Markdown with bullet points and brief explanations for each feature.`,
    });
    plan.pm = pmRes.text;
    onProgress('PM', 'done', plan.pm);

    // 3. CTO Agent
    onProgress('CTO', 'thinking');
    const ctoRes = await ai.models.generateContent({
      model: MODEL,
      contents: `You are the Chief Technology Officer (CTO). Based on the MVP features designed by the PM below:
      
      --- MVP FEATURES ---
      ${plan.pm}
      --------------------
      
      Your task: Recommend the most suitable technology stack, database selection, and a high-level Google Cloud deployment architecture. Justify your choices briefly.
      Format the output as clean Markdown.`,
    });
    plan.cto = ctoRes.text;
    onProgress('CTO', 'done', plan.cto);

    // 4. CMO Agent
    onProgress('CMO', 'thinking');
    const cmoRes = await ai.models.generateContent({
      model: MODEL,
      contents: `You are the Chief Marketing Officer (CMO). Based on the CEO's vision and the CTO's tech stack below:
      
      --- CEO VISION ---
      ${plan.ceo}
      
      --- TECH STACK ---
      ${plan.cto}
      ------------------
      
      Your task: Create a cold-start go-to-market (GTM) promotion plan and generate a catchy, memorable slogan for the product.
      Format the output as clean Markdown.`,
    });
    plan.cmo = cmoRes.text;
    onProgress('CMO', 'done', plan.cmo);

    // 5. Legal Agent
    onProgress('LEGAL', 'thinking');
    const legalRes = await ai.models.generateContent({
      model: MODEL,
      contents: `You are the Lead Legal Counsel. Based on the CEO's vision below:
      
      --- CEO VISION ---
      ${plan.ceo}
      ------------------
      
      Your task: List 3 core legal/compliance risks specific to this business model and provide a brief checklist for company incorporation.
      Format the output as clean Markdown.`,
    });
    plan.legal = legalRes.text;
    onProgress('LEGAL', 'done', plan.legal);

    return plan;
  } catch (error) {
    console.error("Error in orchestrator:", error);
    throw error;
  }
};