import { DescriptionPartCategory as Category } from './description-part-category.enum';

export const DESCRIPTION_PART_CATEGORY_NAME: Record<Category, string> = {
  [Category.general]: '',
  [Category.environment]: 'Environment',
  [Category.geology]: 'Geology',
  [Category.climate]: 'Climate',
  [Category.life]: 'Life',
  [Category.extinctions]: 'Extinctions',
  [Category.humans]: 'Humans'
};
