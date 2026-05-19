export const INVENTORY_TEMPLATE_COLUMNS = [
  "sku",
  "name",
  "category",
  "price",
  "currency",
  "stock",
  "description",
  "image_url",
] as const;

export type InventoryTemplateColumn =
  (typeof INVENTORY_TEMPLATE_COLUMNS)[number];

export const INVENTORY_TEMPLATE_VERSION = "inventory-template-v1";
