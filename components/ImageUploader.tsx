'use client';

import { useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ImageUploaderProps {
  title: string;
  description: string;
  onImageSelect: (image: string) => void;
  image: string | null;
}

export default function ImageUploader({
  title,
  description,
  onImageSelect,
  image,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/^image\/(png|jpeg|jpg|webp)$/)) {
      alert('Please upload a PNG, JPG, JPEG, or WebP image');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelect(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageSelect('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onClick={handleClick}
          className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors duration-200 min-h-[300px] flex items-center justify-center"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {image ? (
            <div className="relative w-full h-[300px]">
              <img
                src={image}
                alt="Uploaded image"
                className="w-full h-full object-contain rounded-lg"
              />
              <Button
                onClick={handleRemove}
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 rounded-full shadow-lg z-10"
              >
                ✕
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-6xl">📸</div>
              <div>
                <p className="text-lg font-semibold text-gray-700">
                  Click to upload image
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  PNG, JPG, JPEG, or WebP (max 10MB)
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
