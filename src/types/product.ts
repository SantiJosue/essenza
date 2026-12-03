export type Product = {
  id: number;
  slug: string | null;
  name: string;
  description: string | null;
  price: number | null;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  isComplete: boolean;
  image: string | null;
  categoryId: number | null;
  category: {
    id: number;
    name: string;
  } | null;
  naturaCode: string | null;
  costPrice: number | null;
};