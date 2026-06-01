'use client';

import { useRef, useState, useCallback } from 'react';
import { logger } from '@/utils/logger';

interface ImageUploaderProps {
  onImageUpload: (base64: string, mimeType: string, preview: string) => void;
  preview: string | null;
}

export default function ImageUploader({ onImageUpload, preview }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기는 10MB 이하여야 합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64 = result.split(',')[1];
      logger.info(`이미지 업로드: ${file.name} (${(file.size / 1024).toFixed(1)}KB)`);
      onImageUpload(base64, file.type, result);
    };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full">
      <h2 className="text-base font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>📷</span> 문제 사진 업로드
      </h2>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative w-full min-h-[200px] rounded-2xl border-2 border-dashed cursor-pointer
          flex flex-col items-center justify-center gap-3 transition-all duration-150
          ${dragging
            ? 'border-green-400 bg-green-50'
            : preview
              ? 'border-green-300 bg-white'
              : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50'
          }
        `}
      >
        {preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="업로드된 문제"
              className="max-h-64 max-w-full object-contain rounded-xl"
            />
            <p className="text-xs text-gray-400">클릭하여 사진 교체</p>
          </>
        ) : (
          <>
            <div className="text-4xl text-gray-300">🖼️</div>
            <p className="text-gray-500 font-medium text-sm">문제 사진을 드래그하거나 클릭하세요</p>
            <p className="text-gray-400 text-xs">JPG, PNG, WEBP · 최대 10MB</p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
