'use client';

import { useState } from 'react';
import ImageUploader from '@/components/ImageUploader';
import BanknotePreview from '@/components/BanknotePreview';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  const [portraitImage, setPortraitImage] = useState<string | null>(null);
  const [landscapeImage, setLandscapeImage] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('1000');
  const [generatedPortrait, setGeneratedPortrait] = useState<string | null>(
    null
  );
  const [generatedLandscape, setGeneratedLandscape] = useState<string | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [devMode, setDevMode] = useState(true);

  const handleGenerate = async () => {
    if (!portraitImage || !landscapeImage) {
      alert('Please upload both portrait and landscape images');
      return;
    }

    setIsGenerating(true);
    try {
      // Dev mode: use placeholder images instead of API
      if (devMode) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate API delay
        setGeneratedPortrait('/portrait.png');
        setGeneratedLandscape('/mountain.png');
        setIsGenerating(false);
        return;
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          portraitImage,
          landscapeImage,
        }),
      });

      const data = await response.json();

      if (data.error) {
        alert('Error: ' + data.error);
        return;
      }

      setGeneratedPortrait(data.portraitUrl);
      setGeneratedLandscape(data.landscapeUrl);
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate money art. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-background min-h-screen px-4 py-8">
      <main className="mx-auto max-w-[1800px]">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="mb-0 text-3xl font-bold tracking-tight">
              Money Art Maker
            </h1>
            <p className="text-muted-foreground">
              Transform your photos into beautiful banknote-style engravings
            </p>
          </div>

          <div className="flex flex-col items-end justify-center gap-2">
            <div className="flex items-center gap-2">
              <Label
                htmlFor="dev-mode"
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                Dev Mode
              </Label>
              <Switch
                id="dev-mode"
                checked={devMode}
                onCheckedChange={setDevMode}
              />
            </div>
            <Badge variant="secondary" className="text-xs">
              Saves 8¢ per generation
            </Badge>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="flex w-full flex-col gap-8 md:flex-row">
          {/* Left Column - Inputs */}
          <div className="w-2/5 space-y-6">
            <div className="space-y-4">
              <div>
                <Label className="mb-2 block text-sm font-semibold">
                  Portrait Photo
                </Label>
                <ImageUploader
                  title=""
                  description="Upload a portrait photo of a person"
                  onImageSelect={setPortraitImage}
                  image={portraitImage}
                />
              </div>

              <div>
                <Label className="mb-2 block text-sm font-semibold">
                  Landscape/Building
                </Label>
                <ImageUploader
                  title=""
                  description="Upload a landscape or building photo"
                  onImageSelect={setLandscapeImage}
                  image={landscapeImage}
                />
              </div>

              <div>
                <Label
                  htmlFor="amount"
                  className="mb-2 block text-sm font-semibold"
                >
                  Denomination Amount
                </Label>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold">$</span>
                  <Input
                    id="amount"
                    type="text"
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    className="h-12 text-2xl font-bold"
                    placeholder="1000"
                  />
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !portraitImage || !landscapeImage}
                className="w-full"
              >
                {isGenerating
                  ? 'Creating Your Money Art...'
                  : 'Generate Money Art'}
              </Button>
            </div>
          </div>

          {/* Right Column - Output */}
          <div className="flex min-h-[600px] w-3/5 items-center justify-center">
            {generatedPortrait && generatedLandscape ? (
              <BanknotePreview
                portraitUrl={generatedPortrait}
                landscapeUrl={generatedLandscape}
                amount={amount}
              />
            ) : (
              <div className="border-muted-foreground/25 flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <div className="mb-4 text-6xl">🎨</div>
                <h3 className="mb-2 text-xl font-semibold">
                  Your Money Art Will Appear Here
                </h3>
                <p className="text-muted-foreground">
                  Upload images and click generate to create your custom
                  banknote
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
