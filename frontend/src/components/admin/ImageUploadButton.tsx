import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';
import { getApiErrorMessage } from '@/lib/api';
import { uploadImage } from '@/services/admin.service';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

interface ImageUploadButtonProps {
  onUploaded: (image: { url: string; publicId: string }) => void;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function ImageUploadButton({
  onUploaded,
  label = 'Enviar imagem do dispositivo',
  size = 'sm',
  className,
}: ImageUploadButtonProps) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      showToast('Envie uma imagem JPG, PNG ou WEBP.', 'error');
      return;
    }
    if (file.size > MAX_SIZE) {
      showToast('A imagem deve ter no máximo 5 MB.', 'error');
      return;
    }

    setUploading(true);
    try {
      const result = await uploadImage(file);
      onUploaded(result);
      showToast('Imagem enviada com sucesso.');
    } catch (requestError) {
      showToast(getApiErrorMessage(requestError), 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={size}
        loading={uploading}
        onClick={() => inputRef.current?.click()}
        className={className}
      >
        {!uploading ? <Upload className="h-4 w-4" /> : null}
        {uploading ? 'Enviando...' : label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
    </>
  );
}
