export type ProductDto = {
  id: string;
  name: string;
  description: string;
  logo: string;
  date_release: string;
  date_revision: string;
};

export type ProductRow = ProductDto & {
  author_id: string;
};
