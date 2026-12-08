// Cliente HTTP del frontend para consultar las categorías desde la API.
import { request } from '../shared/http-client.ts';
import type { Category } from './category.model.ts';

export const categoryApi = {
  list: () => request<Category[]>('/categories'),
};
