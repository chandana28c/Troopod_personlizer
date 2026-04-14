import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { adContext, landingUrl, croFlags, imageBase64 } = await req.json()

    if (!adContext && !imageBase64) {
      return NextResponse.json({ error: 'Ad creative is required' }, { status: 400 })
    }
    if (!landingUrl) {
      return NextResponse.json({ error: 'Landing page URL is required' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `You are an expert CRO specialist and landing page personalization AI.

AD CREATIVE CONTEXT:
${adContext || '[Image provided]'}

LANDING PAGE URL: ${landingUrl}

CRO FOCUS AREAS: ${(croFlags || []).join(', ')}

Your task: Analyze the ad creative and generate a PERSONALIZED landing page that:
1. Maintains the existing landing page general structure and content style
2. Applies CRO best practices (message match, scent trail, trust signals)
3. Personalizes it to align with the ad headline, CTA, offer, tone, and audience

Return ONLY a raw JSON object — no markdown, no backticks, no explanation outside JSON:
{
  "analysis": {
    "headline": "detected or inferred headline from ad",
    "cta": "detected CTA text from ad",
    "offer": "main offer or value prop",
    "audience": "target audience signals",
    "tone": "tone and style description",
    "tags": ["tag1", "tag2", "tag3"],
    "cro_opportunities": "2-3 sentence summary of CRO opportunities found"
  },
  "changes": [
    {
      "type": "cro",
      "title": "Change title",
      "description": "What was changed and why it improves conversion"
    }
  ],
  "html": "complete self-contained HTML of the personalized landing page"
}

For the HTML: Generate a COMPLETE realistic self-contained landing page that looks professional, has a hero with ad-matched headline, CTA matching the ad offer, social proof, features section, urgency if ad has an offer, mobile-responsive with embedded CSS, visually polished.

For changes: include 4-6 items mixing type cro and personal.`

    let result

    if (imageBase64) {
      const base64Data = imageBase64.split(',')[1]
      const mimeType = imageBase64.split(';')[0].split(':')[1]
      result = await model.generateContent([
        { inlineData: { data: base64Data, mimeType } },
        prompt,
      ])
    } else {
      result = await model.generateContent(prompt)
    }

    const rawText = result.response.text()
    let cleaned = rawText.trim()
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```[a-z]*\n?/, '').replace(/```$/, '').trim()
    }

    let parsed
    try {
      parsed = JSON.parse(cleaned)
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/)
      if (match) {
        parsed = JSON.parse(match[0])
      } else {
        throw new Error('Could not parse AI response as JSON')
      }
    }

    return NextResponse.json(parsed)
  } catch (err: unknown) {
    console.error('Personalize API error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
