import { Service } from 'typedi';

import { CategoryEntity } from '@/entities/category.entity';

@Service()
export class CategoryService {
  async createCategory(name: string) {
    const category = CategoryEntity.create({ name });
    return await CategoryEntity.save(category);
  }

  async updateCategory(id: string, name: string) {
    try {
      const category = await CategoryEntity.findOne({ where: { id: id } });
      if (!category) {
        throw new Error(`Category with ID ${id} not found`);
      }
      if (name) {
        category.name = name;
      }
      return await category.save();
    } catch (error) {
      throw new Error(`Failed to update category: ${error.message}`);
    }
  }

  async deleteCategory(id: string): Promise<void> {
    try {
      const category = await CategoryEntity.delete(id);
      if (category.affected === 0) {
        throw new Error(`Category with ID ${id} not found`);
      }
    } catch (error) {
      throw new Error(`Failed to delete category: ${error.message}`);
    }
  }

  async getAllCategories(): Promise<CategoryEntity[]> {
    try {
      return await CategoryEntity.find();
    } catch (error) {
      throw new Error(`Failed to retrieve categories: ${error.message}`);
    }
  }

  async getCategoryById(id: string): Promise<CategoryEntity | null> {
    try {
      const category = await CategoryEntity.findOne({ where: { id: id } });
      if (!category) {
        throw new Error(`Category with ID ${id} not found`);
      }
      return category;
    } catch (error) {
      throw new Error(`Failed to retrieve category: ${error.message}`);
    }
  }

  async getCategoryByName(name: string): Promise<CategoryEntity | null> {
    try {
      const category = await CategoryEntity.findOne({ where: { name: name } });
      if (!category) {
        throw new Error(`Category with name ${name} not found`);
      }
      return category;
    } catch (error) {
      throw new Error(`Failed to retrieve category: ${error.message}`);
    }
  }
}
