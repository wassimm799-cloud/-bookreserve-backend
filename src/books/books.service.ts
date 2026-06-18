import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Book, BookDocument } from './schemas/book.schema';

@Injectable()
export class BooksService implements OnModuleInit {
  constructor(@InjectModel(Book.name) private bookModel: Model<BookDocument>) {}

  async onModuleInit() {
    // Seeding automatique désactivé - Utilisez import-books-fr-ar.js pour importer des vrais livres
    const count = await this.bookModel.countDocuments().exec();
    console.log(`📚 ${count} livres dans la base de données`);
    
    if (count === 0) {
      console.log('⚠️  Aucun livre trouvé dans la base !');
      console.log('💡 Lancez: node import-books-fr-ar.js pour importer des vrais livres');
    }
  }

  async findAll(
    featured?: boolean,
    category?: string,
    language?: string,
    search?: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: BookDocument[]; total: number; page: number; limit: number; totalPages: number }> {
    const query: any = {};
    if (featured !== undefined) {
      query.featured = featured;
    }
    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(category, 'i') };
    }
    if (language) {
      query.language = language;
    }
    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: new RegExp(search.trim(), 'i') } },
        { author: { $regex: new RegExp(search.trim(), 'i') } },
      ];
    }

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [data, total] = await Promise.all([
      this.bookModel.find(query).skip(skip).limit(safeLimit).exec(),
      this.bookModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit) || 1,
    };
  }

  async findOne(id: string): Promise<BookDocument> {
    const book = await this.bookModel.findById(id).exec();
    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return book;
  }

  async create(bookData: Partial<Book>): Promise<BookDocument> {
    const newBook = new this.bookModel(bookData);
    return newBook.save();
  }

  async update(id: string, bookData: Partial<Book>): Promise<BookDocument> {
    const updatedBook = await this.bookModel
      .findByIdAndUpdate(id, bookData, { new: true })
      .exec();
    if (!updatedBook) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return updatedBook;
  }

  async delete(id: string): Promise<BookDocument> {
    const deletedBook = await this.bookModel.findByIdAndDelete(id).exec();
    if (!deletedBook) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return deletedBook;
  }
}
