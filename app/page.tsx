'use client';

import { useState } from 'react';
import ImageUploader from '@/components/ImageUploader';
import BanknotePreview from '@/components/BanknotePreview';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export default function Home() {
  const [portraitImage, setPortraitImage] = useState<string | null>(null);
  const [landscapeImage, setLandscapeImage] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('1000');
  const [generatedPortrait, setGeneratedPortrait] = useState<string | null>(null);
  const [generatedLandscape, setGeneratedLandscape] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [devMode, setDevMode] = useState(false);

  const handleGenerate = async () => {
    if (!portraitImage || !landscapeImage) {
      alert('Please upload both portrait and landscape images');
      return;
    }

    setIsGenerating(true);
    try {
      // Dev mode: use placeholder images instead of API
      if (devMode) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 py-12 px-4">
      <main className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Money Art Maker
          </h1>
          <p className="text-xl text-gray-600">
            Transform your photos into beautiful banknote-style engravings
          </p>
          <div className="flex items-center justify-center gap-3 mt-6">
            <Switch
              id="dev-mode"
              checked={devMode}
              onCheckedChange={setDevMode}
            />
            <Label htmlFor="dev-mode" className="text-sm cursor-pointer">
              Dev Mode (Use placeholder images - saves 8¢ per generation)
            </Label>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <ImageUploader
            title="Portrait Photo"
            description="Upload a portrait photo of a person"
            onImageSelect={setPortraitImage}
            image={portraitImage}
          />
          <ImageUploader
            title="Landscape/Building"
            description="Upload a landscape or building photo"
            onImageSelect={setLandscapeImage}
            image={landscapeImage}
          />
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <Label htmlFor="amount" className="text-lg font-semibold mb-3 block">
              Denomination Amount
            </Label>
            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold">$</span>
              <Input
                id="amount"
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                className="flex-1 max-w-xs text-3xl font-bold h-14"
                placeholder="1000"
              />
            </div>
          </CardContent>
        </Card>

        <div className="text-center mb-8">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !portraitImage || !landscapeImage}
            size="lg"
            className="px-12 py-6 text-xl"
          >
            {isGenerating ? 'Creating Your Money Art...' : 'Generate Money Art'}
          </Button>
        </div>

        {(generatedPortrait || generatedLandscape) && (
          <BanknotePreview
            portraitUrl={generatedPortrait}
            landscapeUrl={generatedLandscape}
            amount={amount}
          />
        )}
      </main>
    </div>
  );
}
