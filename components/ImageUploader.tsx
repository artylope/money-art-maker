'use client';

import { useRef } from 'react';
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
    <div
      onClick={handleClick}
      className="relative flex min-h-[200px] cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 p-6 text-center transition-colors duration-200 hover:border-primary"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {image ? (
        <div className="relative h-[200px] w-full">
          <img
            src={image}
            alt="Uploaded image"
            className="h-full w-full rounded-lg object-contain"
          />
          <Button
            onClick={handleRemove}
            variant="destructive"
            size="icon"
            className="absolute right-2 top-2 z-10 rounded-full shadow-lg"
          >
            ✕
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-5xl">📸</div>
          <div>
            <p className="font-medium text-foreground">Click to upload</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {description}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              PNG, JPG, JPEG, or WebP (max 10MB)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
