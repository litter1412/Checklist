export interface InventoryItem {
  id: string;
  name: string;
  unitWhole: string; // Quy đổi tồn nguyên (e.g., Gói, Hộp)
  unitPartial: string; // Quy đổi tồn lẻ (e.g., Gram, ML)
  countWhole: string; // Input for Tồn nguyên
  countPartial: string; // Input for Tồn lẻ
  category?: string;
}

export interface InventoryGroup {
  category: string;
  items: InventoryItem[];
}