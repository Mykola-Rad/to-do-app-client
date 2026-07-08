export interface CategoryDto {
  id: number;
  name: string;
  colorHex: string;
}

export interface CreateCategoryDto {
  name: string;
  colorHex: string;
}
