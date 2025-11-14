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
async function analyzeImage(base64Image: string, isPortrait: boolean): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: isPortrait
              ? 'Describe the general artistic elements of this portrait for creating an artistic engraving: pose, expression, clothing style, lighting direction, and composition. Do NOT identify or describe specific facial features that could identify a person. Focus on artistic and stylistic elements only.'
              : 'Describe this landscape/architectural scene in detail for creating an artistic engraving: composition, structures, natural elements, lighting, perspective, and overall mood. Be specific about the scene elements.',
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
    max_tokens: 300,
  });

  return response.choices[0]?.message?.content || 'A detailed scene';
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
      analyzeImage(portraitImage, true),
      analyzeImage(landscapeImage, false),
    ]);

    // Generate portrait with guilloché style based on description
    const portraitResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: `${PORTRAIT_PROMPT}

Create an artistic interpretation with these stylistic elements: ${portraitDescription}

This is an original artistic creation based on user-provided reference material.`,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
    });

    // Generate landscape with guilloché style based on description
    const landscapeResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: `${LANDSCAPE_PROMPT}

Create an artistic interpretation with these elements: ${landscapeDescription}

This is an original artistic creation based on user-provided reference material.`,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
    });

    const portraitUrl = portraitResponse.data[0]?.url;
    const landscapeUrl = landscapeResponse.data[0]?.url;

    if (!portraitUrl || !landscapeUrl) {
      return NextResponse.json(
        { error: 'Failed to generate image URLs' },
        { status: 500 }
      );
    }

    // Proxy the URLs to avoid CORS issues
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const proxiedPortraitUrl = `${baseUrl}/api/proxy-image?url=${encodeURIComponent(portraitUrl)}`;
    const proxiedLandscapeUrl = `${baseUrl}/api/proxy-image?url=${encodeURIComponent(landscapeUrl)}`;

    return NextResponse.json({
      portraitUrl: proxiedPortraitUrl,
      landscapeUrl: proxiedLandscapeUrl,
    });
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate images' },
      { status: 500 }
    );
  }
}
