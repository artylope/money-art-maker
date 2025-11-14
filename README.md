# Money Art Maker

A fun web application that transforms your photos into beautiful banknote-style engravings using OpenAI's image generation API.

## Features

- **Dual Image Upload**: Upload a portrait photo and a landscape/building photo
- **Guilloché Engraving Style**: Converts images using a hybrid Guilloché + Intaglio engraving technique
- **Customizable Denomination**: Set any dollar amount you want on your custom banknote
- **Holographic Foil Effect**: Adds a realistic holographic overlay on the portrait
- **Download**: Export your money art as a high-quality PNG image

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **OpenAI API** - Image generation with DALL-E
- **Vercel AI SDK** - AI integration utilities

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd money-art-maker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Add your OpenAI API key to `.env.local`:
```
OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## How It Works

1. **Upload Images**: Select a portrait photo and a landscape/building photo
2. **Set Amount**: Enter your desired denomination (e.g., $1000)
3. **Generate**: Click the "Generate Money Art" button
4. **AI Processing**: OpenAI's DALL-E transforms your images using the Guilloché engraving prompt
5. **Preview**: View your custom banknote with holographic effects
6. **Download**: Save your money art as a PNG

## The Guilloché Engraving Style

The app uses a carefully crafted prompt that instructs the AI to:

- Render faces and bodies using **guilloché curves** (parametric, mathematical lines)
- Apply **intaglio hatching** for hair texture
- Create **security-pattern backgrounds** like real banknotes
- Use specific ink (#0A4C5A) and paper (#F9F2E2) colors
- Maintain facial accuracy and resemblance
- Generate a modern secure-print aesthetic

## Project Structure

```
money-art-maker/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts          # OpenAI API integration
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── BanknotePreview.tsx       # Canvas-based banknote renderer
│   └── ImageUploader.tsx         # Image upload component
├── lib/
│   └── utils.ts                  # Utility functions
└── public/                       # Static assets
```

## Customization

### Change Colors

Edit the ink and paper colors in `app/api/generate/route.ts`:

```typescript
Line Color (ink): #0A4C5A
Background Color (paper): #F9F2E2
```

### Adjust Banknote Layout

Modify the canvas rendering in `components/BanknotePreview.tsx` to change:
- Image positions and sizes
- Border patterns
- Denomination placement
- Holographic effect intensity

## Deploy on Vercel

Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/money-art-maker)

Don't forget to add your `OPENAI_API_KEY` environment variable in Vercel!

## License

MIT

## Acknowledgments

- Guilloché pattern inspiration from historical banknote designs
- OpenAI for DALL-E image generation
- shadcn for the beautiful UI components
