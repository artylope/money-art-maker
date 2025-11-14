import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Condensed portrait-specific prompt
const PORTRAIT_PROMPT = `Banknote engraving style portrait: Face rendered in smooth parametric guilloché curves (mathematical, algorithmic lines). Hair with controlled intaglio hatching. Shading via line density only. Calm expression, high facial accuracy. Geometric security pattern background. Colors: ink #0A4C5A, paper #F9F2E2. Modern technical engraving aesthetic.`;

// Condensed landscape-specific prompt
const LANDSCAPE_PROMPT = `Banknote engraving style landscape/architecture: All surfaces rendered in parametric guilloché curves (mathematical, smooth lines). Shading via line density and curvature. Geometric security pattern background. Colors: ink #0A4C5A, paper #F9F2E2. Modern technical engraving, banknote-grade precision.`;

// Helper function to convert base64 to description using GPT-4 Vision
async function analyzeImage(base64Image: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Describe this image in detail for the purpose of recreating it as an engraving. Focus on the subject, composition, facial features (if portrait), architecture/landscape elements, lighting, and overall mood. Be specific and descriptive.',
          },
          {
            type: 'image_url',
            image_url: {
              url: base64Image,
            },
          },
        ],
      },
    ],
    max_tokens: 500,
  });

  return response.choices[0]?.message?.content || 'A detailed image';
}

export async function POST(request: Request) {
  try {
    const { portraitImage, landscapeImage } = await request.json();

    if (!portraitImage || !landscapeImage) {
      return NextResponse.json(
        { error: 'Both portrait and landscape images are required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Analyze the uploaded images to get descriptions
    const [portraitDescription, landscapeDescription] = await Promise.all([
      analyzeImage(portraitImage),
      analyzeImage(landscapeImage),
    ]);

    // Generate portrait with guilloché style based on description
    const portraitResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: `${PORTRAIT_PROMPT}

Subject: ${portraitDescription}

Maintain likeness and key features from the description.`,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
    });

    // Generate landscape with guilloché style based on description
    const landscapeResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: `${LANDSCAPE_PROMPT}

Subject: ${landscapeDescription}

Maintain composition and key features from the description.`,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
    });

    return NextResponse.json({
      portraitUrl: portraitResponse.data[0]?.url,
      landscapeUrl: landscapeResponse.data[0]?.url,
    });
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate images' },
      { status: 500 }
    );
  }
}
