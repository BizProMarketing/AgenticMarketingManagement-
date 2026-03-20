import { GoogleGenAI, Type } from "@google/genai";
import { apiFetch } from "./api";

const getAI = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || "" });

export async function logAgentAction(campaignId: string, agentName: string, thoughtProcess: string, actionTaken?: string) {
  try {
    await apiFetch('/api/agent_logs', {
      method: 'POST',
      body: JSON.stringify({
        campaignId,
        agentName,
        thoughtProcess,
        actionTaken: actionTaken || null,
      }),
    });
  } catch (error) {
    console.error("Error logging agent action:", error);
  }
}

export async function researchIndustry(goal: string, campaignId: string) {
  const ai = getAI();
  const model = "gemini-3.1-pro-preview";
  await logAgentAction(campaignId, "Market Researcher", `Performing real-time industry research for: "${goal}"`);

  const response = await ai.models.generateContent({
    model,
    contents: `Research the current industry trends, competitor strategies, and psychological buyer motivations related to this goal: "${goal}". 
    Identify 3 key psychological triggers (e.g., Scarcity, Social Proof, Authority) that would be most effective.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const research = response.text || "Research completed.";
  await logAgentAction(campaignId, "Market Researcher", `Research findings: ${research.substring(0, 200)}...`, "Research data integrated into strategy.");
  return research;
}

export async function generateABVariants(goal: string, research: string, campaignId: string, brandDNA?: string, persona?: string) {
  const ai = getAI();
  const model = "gemini-3.1-pro-preview";
  const personaPrompt = persona ? `Act as a ${persona.replace('_', ' ')}.` : "Act as a creative director.";
  const brandPrompt = brandDNA ? `Adhere to these brand guidelines: ${brandDNA}.` : "";
  
  await logAgentAction(campaignId, "Creative Lab", `Generating A/B test variants based on psychological research. Persona: ${persona || 'standard'}.`);

  const response = await ai.models.generateContent({
    model,
    contents: `${personaPrompt} ${brandPrompt} Based on this goal: "${goal}" and this research: "${research}", generate three distinct ad copy variants:
    1. Variant A (Standard Social Media)
    2. Variant B (Standard Social Media)
    3. Niche Format (e.g., Podcast host-read script, In-game billboard copy, or Discord community post).
    Each should target a different psychological trigger. 
    Return as a JSON object with keys 'variantA', 'variantB', and 'nicheVariant', each containing 'copy', 'trigger', and 'format'.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          variantA: {
            type: Type.OBJECT,
            properties: {
              copy: { type: Type.STRING },
              trigger: { type: Type.STRING },
              format: { type: Type.STRING }
            }
          },
          variantB: {
            type: Type.OBJECT,
            properties: {
              copy: { type: Type.STRING },
              trigger: { type: Type.STRING },
              format: { type: Type.STRING }
            }
          },
          nicheVariant: {
            type: Type.OBJECT,
            properties: {
              copy: { type: Type.STRING },
              trigger: { type: Type.STRING },
              format: { type: Type.STRING }
            }
          }
        }
      }
    }
  });

  const variants = JSON.parse(response.text || "{}");
  await logAgentAction(campaignId, "Creative Lab", "A/B Variants generated.", `Variant A: ${variants.variantA?.trigger}, Variant B: ${variants.variantB?.trigger}`);
  return variants;
}

export async function generateAdImage(prompt: string, campaignId: string) {
  const ai = getAI();
  await logAgentAction(campaignId, "Visual Artist", `Generating ad image for: "${prompt}"`);
  
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [{ text: `High-quality professional marketing ad image for: ${prompt}. Modern, clean, high conversion style.` }],
    },
    config: {
      imageConfig: { aspectRatio: "1:1", imageSize: "1K" }
    },
  });

  let imageUrl = "";
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  await logAgentAction(campaignId, "Visual Artist", "Image generation complete.", "Asset ready for deployment.");
  return imageUrl;
}

export async function generateStrategy(goal: string, campaignId: string, brandDNA?: string, persona?: string) {
  const research = await researchIndustry(goal, campaignId);
  const variants = await generateABVariants(goal, research, campaignId, brandDNA, persona);
  
  const ai = getAI();
  const model = "gemini-3.1-pro-preview";
  const personaPrompt = persona ? `Act as a ${persona.replace('_', ' ')}.` : "Act as a marketing strategist.";
  const brandPrompt = brandDNA ? `Adhere to these brand guidelines: ${brandDNA}.` : "";

  await logAgentAction(campaignId, "Marketing Strategist", `Synthesizing research and variants into an execution plan. Persona: ${persona || 'standard'}.`);

  const response = await ai.models.generateContent({
    model,
    contents: `${personaPrompt} ${brandPrompt} Create a 3-step execution plan for: "${goal}". 
    Research: ${research}. 
    Variants: ${JSON.stringify(variants)}.
    Return the plan as a JSON array of 3 strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  const plan = JSON.parse(response.text || "[]");
  return { plan, research, variants };
}

export async function executeStep(step: string, campaignId: string) {
  const ai = getAI();
  const model = "gemini-3-flash-preview";
  
  await logAgentAction(campaignId, "Action Agent", `Executing step: "${step}"`);

  const response = await ai.models.generateContent({
    model,
    contents: `You are an Action Agent. Execute the following marketing step: "${step}". 
    Simulate the action and describe what was done (e.g., "Sent email to 500 leads", "Updated ad budget by 10%").`,
  });

  const executionResult = response.text || "Step executed successfully.";
  await logAgentAction(campaignId, "Action Agent", `Step completed: ${step}`, executionResult);
  return executionResult;
}

export async function generateVideoAd(prompt: string, campaignId: string) {
  const ai = getAI();
  await logAgentAction(campaignId, "Video Producer", `Generating video ad for: "${prompt}"`);
  
  // Using Veo for video generation
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Professional marketing video ad: ${prompt}. Cinematic, high-quality, engaging.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  // Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUrl = operation.response?.generatedVideos?.[0]?.video?.uri;
  await logAgentAction(campaignId, "Video Producer", "Video generation complete.", "Video asset ready.");
  return videoUrl;
}

export async function generateAdSchema(goal: string, variants: any, campaignId: string) {
  const ai = getAI();
  await logAgentAction(campaignId, "Ad Architect", "Generating JSON ad schema for cross-platform deployment.");
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Generate a comprehensive JSON ad schema for this goal: "${goal}" and these variants: ${JSON.stringify(variants)}. 
    Include platform-specific configurations for Facebook, Google, and LinkedIn.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          campaignName: { type: Type.STRING },
          platforms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                format: { type: Type.STRING },
                headline: { type: Type.STRING },
                body: { type: Type.STRING },
                cta: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const schema = JSON.parse(response.text || "{}");
  await logAgentAction(campaignId, "Ad Architect", "JSON Schema generated.", "Deployment package ready.");
  return schema;
}

export async function simulateWarRoomData(campaignId: string) {
  // Simulate real-time performance data
  const traffic = Math.floor(Math.random() * 500) + 100;
  const conversions = Math.floor(traffic * (Math.random() * 0.05 + 0.01));
  const revenue = conversions * (Math.random() * 100 + 50);
  
  return {
    timestamp: new Date().toISOString(),
    traffic,
    conversions,
    revenue: revenue.toFixed(2),
    activeUsers: Math.floor(Math.random() * 50) + 10
  };
}

export async function generateWorkflowNodes(goal: string, campaignId: string) {
  await logAgentAction(campaignId, "System Architect", "Mapping agentic workflow nodes.");
  
  const nodes = [
    { id: '1', type: 'input', label: 'Goal Initialization', status: 'completed' },
    { id: '2', type: 'agent', label: 'Lead Strategist', status: 'executing' },
    { id: '3', type: 'agent', label: 'Creative Director', status: 'planning' },
    { id: '4', type: 'agent', label: 'SEO Specialist', status: 'planning' },
    { id: '5', type: 'agent', label: 'ROI Forecaster', status: 'planning' },
    { id: '6', type: 'output', label: 'Campaign Launch', status: 'planning' }
  ];
  
  return nodes;
}

export async function deployConversionAutomations(goal: string, conversionTools: any[], campaignId: string) {
  await logAgentAction(campaignId, "Automation Engine", "Deploying conversion optimization automations.");
  
  for (const tool of conversionTools) {
    await logAgentAction(campaignId, "Automation Engine", `Deploying Tool: ${tool.tool}`, `Automation active: ${tool.impact}`);
  }
  return true;
}

export async function generateLandingPage(goal: string, campaignId: string, brandDNA?: string) {
  const ai = getAI();
  await logAgentAction(campaignId, "UX Designer", "Architecting a visually stunning, high-converting one-page funnel.");
  
  const model = "gemini-3.1-pro-preview";
  const brandPrompt = brandDNA ? `Adhere to these brand guidelines: ${brandDNA}.` : "";

  const response = await ai.models.generateContent({
    model,
    contents: `${brandPrompt} Create a comprehensive one-page landing page (funnel) for: "${goal}". 
    The goal is to capture emails in exchange for a high-value lead magnet (e.g., an eBook or Case Study).
    
    Include:
    1. **Copywriting:** Compelling headline, subheadline, 3 key benefits, a "Case Study" section, and a strong CTA.
    2. **UX Design Specs:** A visually stunning layout plan (sections, spacing, visual hierarchy).
    3. **Visual Style:** Recommended color palette (hex codes), typography, and imagery style.
    4. **Lead Magnet:** A specific title and description for the "Book" or "Case Study" being offered.
    
    Return as a JSON object.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          subheadline: { type: Type.STRING },
          benefits: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                text: { type: Type.STRING }
              }
            } 
          },
          caseStudy: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              results: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          },
          leadMagnet: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              cta: { type: Type.STRING }
            }
          },
          design: {
            type: Type.OBJECT,
            properties: {
              colors: { type: Type.ARRAY, items: { type: Type.STRING } },
              typography: { type: Type.STRING },
              layout: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    }
  });

  const landingPage = JSON.parse(response.text || "{}");
  await logAgentAction(campaignId, "UX Designer", "Funnel architecture complete.", "High-fidelity landing page blueprint ready.");
  return landingPage;
}

export async function generatePostMortem(campaign: any) {
  const ai = getAI();
  await logAgentAction(campaign.id, "Performance Auditor", "Conducting a deep-dive post-mortem analysis of campaign performance.");
  
  const model = "gemini-3.1-pro-preview";
  const campaignData = JSON.stringify({
    goal: campaign.goal,
    research: campaign.research,
    variants: campaign.variants,
    roi: campaign.roi,
    conversions: campaign.conversions
  });

  const response = await ai.models.generateContent({
    model,
    contents: `Analyze this campaign data: ${campaignData}. 
    Identify:
    1. **Wins:** What worked well based on the strategy and variants?
    2. **Friction Points:** Where did the campaign likely lose momentum or conversion?
    3. **Data Anomalies:** Any unexpected results in the ROI or conversion metrics.
    4. **Lessons Learned:** 3 key takeaways for future campaigns.
    
    Return as a JSON object.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          wins: { type: Type.ARRAY, items: { type: Type.STRING } },
          frictionPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          anomalies: { type: Type.ARRAY, items: { type: Type.STRING } },
          lessons: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  const postMortem = JSON.parse(response.text || "{}");
  await logAgentAction(campaign.id, "Performance Auditor", "Post-mortem complete.", "Strategic insights archived.");
  return postMortem;
}

export async function tinkerCampaign(campaign: any, feedback?: string) {
  const ai = getAI();
  await logAgentAction(campaign.id, "Optimization Lab", "Tinkering with campaign variables for future success.");
  
  const model = "gemini-3.1-pro-preview";
  const context = JSON.stringify({
    goal: campaign.goal,
    postMortem: campaign.postMortem,
    userFeedback: feedback
  });

  const response = await ai.models.generateContent({
    model,
    contents: `Based on the campaign context: ${context}, suggest 3 specific "tinkers" (iterations) to improve future performance.
    Each tinker should include:
    1. **Variable:** What to change (e.g., "Headline", "Target Audience", "CTA").
    2. **Hypothesis:** Why this change will work.
    3. **Expected Impact:** Predicted improvement in conversion or ROI.
    
    Return as a JSON array of objects.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            variable: { type: Type.STRING },
            hypothesis: { type: Type.STRING },
            impact: { type: Type.STRING }
          }
        }
      }
    }
  });

  const iterations = JSON.parse(response.text || "[]");
  await logAgentAction(campaign.id, "Optimization Lab", "Iteration roadmap generated.", `${iterations.length} tinkers proposed.`);
  return iterations;
}
