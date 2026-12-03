export const PRODUCTS_URL = '/products';
export const PRODUCT_CREATE_URL = `${PRODUCTS_URL}/new`;

export function productEditCommands(id: string): readonly string[] {
  return [PRODUCTS_URL, id, 'edit'];
}
