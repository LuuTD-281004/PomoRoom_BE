import { CategoryEntity } from '@/entities/category.entity';

export async function seedCategoryData() {
  try {
    const categoryCount = await CategoryEntity.count();
    if (categoryCount > 0) {
      console.log('Category table is not empty, skipping seeding.');
      return;
    }

    const categories = [
      'Electronics',
      'Clothing & Accessories',
      'Home & Garden',
      'Sports & Outdoors',
      'Toys & Games',
      'Books, Music & Movies',
      'Art & Handmade',
    ];
    for (const name of categories) {
      const category = new CategoryEntity();
      category.name = name;
      await category.save();
    }
  } catch (error) {
    console.error('Seeding failed:', error);
  }
}
