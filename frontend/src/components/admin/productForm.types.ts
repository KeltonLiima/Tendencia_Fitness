export interface ProductFormImage {
  url: string;
  publicId?: string | null;
  isMain: boolean;
}

export interface ProductFormVariant {
  id?: string;
  size: string;
  color: string;
  stock: string;
}
