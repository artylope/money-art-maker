'use client';

import { useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface BanknotePreviewProps {
  portraitUrl: string | null;
  landscapeUrl: string | null;
  amount: string;
}

export default function BanknotePreview({
  portraitUrl,
  landscapeUrl,
  amount,
}: BanknotePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !portraitUrl || !landscapeUrl) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions (banknote aspect ratio ~2.35:1)
    const width = 1410;
    const height = 600;
    canvas.width = width;
    canvas.height = height;

    // Clear canvas
    ctx.fillStyle = '#F9F2E2'; // Paper color
    ctx.fillRect(0, 0, width, height);

    // Load images
    const portrait = new Image();
    const landscape = new Image();

    // Only set crossOrigin for external URLs
    if (portraitUrl.startsWith('http')) {
      portrait.crossOrigin = 'anonymous';
    }
    if (landscapeUrl.startsWith('http')) {
      landscape.crossOrigin = 'anonymous';
    }

    let portraitLoaded = false;
    let landscapeLoaded = false;

    const drawBanknote = () => {
      if (!portraitLoaded || !landscapeLoaded) return;

      console.log('Drawing banknote with images loaded');

      // Background
      ctx.fillStyle = '#F9F2E2';
      ctx.fillRect(0, 0, width, height);

      // Draw guilloché border pattern
      drawGuillocheBorder(ctx, width, height);

      // Draw landscape (left side) with aspect ratio preservation
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(40, 100, 500, 400, 20);
      ctx.clip();
      drawImageCover(ctx, landscape, 40, 100, 500, 400);
      ctx.restore();

      // Draw portrait (right side) with aspect ratio preservation
      ctx.save();
      ctx.beginPath();
      ctx.arc(970, 300, 180, 0, Math.PI * 2);
      ctx.clip();
      drawImageCover(ctx, portrait, 790, 120, 360, 360);
      ctx.restore();

      // Draw holographic foil overlay on portrait
      drawHolographicFoil(ctx, 970, 300, 180);

      // Draw denomination
      ctx.font = 'bold 120px serif';
      ctx.fillStyle = '#0A4C5A';
      ctx.textAlign = 'center';
      ctx.fillText(`$${amount}`, 1250, 320);

      // Draw decorative elements
      drawDecorativeElements(ctx, width, height);

      // Draw "Money Art" text
      ctx.font = 'italic 24px serif';
      ctx.fillStyle = '#0A4C5A';
      ctx.textAlign = 'center';
      ctx.fillText('MONEY ART', width / 2, 50);

      // Draw serial number (random)
      const serialNumber = generateSerialNumber();
      ctx.font = 'bold 16px monospace';
      ctx.fillText(serialNumber, width / 2, height - 20);
    };

    portrait.onload = () => {
      console.log('Portrait loaded');
      portraitLoaded = true;
      drawBanknote();
    };

    portrait.onerror = (e) => {
      console.error('Failed to load portrait:', e);
    };

    landscape.onload = () => {
      console.log('Landscape loaded');
      landscapeLoaded = true;
      drawBanknote();
    };

    landscape.onerror = (e) => {
      console.error('Failed to load landscape:', e);
    };

    console.log('Loading images:', { portraitUrl, landscapeUrl });
    portrait.src = portraitUrl;
    landscape.src = landscapeUrl;
  }, [portraitUrl, landscapeUrl, amount]);

  // Helper function to draw image with aspect ratio preserved (cover mode)
  const drawImageCover = (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;

    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = img.width;
    let sourceHeight = img.height;

    if (imgRatio > boxRatio) {
      // Image is wider than box - crop sides
      sourceWidth = img.height * boxRatio;
      sourceX = (img.width - sourceWidth) / 2;
    } else {
      // Image is taller than box - crop top/bottom
      sourceHeight = img.width / boxRatio;
      sourceY = (img.height - sourceHeight) / 2;
    }

    ctx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      x,
      y,
      w,
      h
    );
  };

  const drawGuillocheBorder = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    ctx.strokeStyle = '#0A4C5A';
    ctx.lineWidth = 2;

    // Top and bottom borders with guilloché pattern
    for (let i = 0; i < width; i += 10) {
      const wave = Math.sin(i * 0.1) * 5;
      ctx.beginPath();
      ctx.moveTo(i, 15 + wave);
      ctx.lineTo(i + 5, 15 - wave);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i, height - 15 + wave);
      ctx.lineTo(i + 5, height - 15 - wave);
      ctx.stroke();
    }

    // Left and right borders
    for (let i = 0; i < height; i += 10) {
      const wave = Math.sin(i * 0.1) * 5;
      ctx.beginPath();
      ctx.moveTo(15 + wave, i);
      ctx.lineTo(15 - wave, i + 5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(width - 15 + wave, i);
      ctx.lineTo(width - 15 - wave, i + 5);
      ctx.stroke();
    }
  };

  const drawHolographicFoil = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number
  ) => {
    // Create gradient for holographic effect
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)'); // Gold
    gradient.addColorStop(0.3, 'rgba(0, 255, 255, 0.2)'); // Cyan
    gradient.addColorStop(0.6, 'rgba(255, 0, 255, 0.2)'); // Magenta
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0.3)'); // Gold

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Add shimmer lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const x1 = x + Math.cos(angle) * (radius * 0.5);
      const y1 = y + Math.sin(angle) * (radius * 0.5);
      const x2 = x + Math.cos(angle) * radius;
      const y2 = y + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawDecorativeElements = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    ctx.strokeStyle = '#0A4C5A';
    ctx.lineWidth = 1.5;

    // Corner rosettes
    const corners = [
      [60, 60],
      [width - 60, 60],
      [60, height - 60],
      [width - 60, height - 60],
    ];

    corners.forEach(([cx, cy]) => {
      for (let r = 10; r < 40; r += 10) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  };

  const generateSerialNumber = () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomLetters =
      letters[Math.floor(Math.random() * letters.length)] +
      letters[Math.floor(Math.random() * letters.length)];
    const randomNumbers = Math.floor(Math.random() * 100000000)
      .toString()
      .padStart(8, '0');
    return `${randomLetters}${randomNumbers}`;
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.download = `money-art-${amount}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">Your Money Art</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="max-w-full h-auto border-4 border-gray-200 rounded-lg shadow-2xl"
          />
        </div>
        <div className="flex justify-center">
          <Button onClick={handleDownload} size="lg" className="px-8">
            Download Money Art
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
