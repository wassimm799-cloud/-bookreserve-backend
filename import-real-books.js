/**
 * Script d'import de vrais livres depuis Google Books API
 * 
 * Usage: node import-real-books.js
 * 
 * Ce script importe des livres réels (y compris en arabe) dans MongoDB
 */

require('dotenv').config();
const mongoose = require('mongoose');
const https = require('https');

// Schéma Book (même que dans book.schema.ts)
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  availability: { type: String, required: true, default: 'Available' },
  rating: { type: Number, required: true, default: 0 },
  featured: { type: Boolean, required: true, default: false },
  coverImage: { type: String }, // URL de l'image de couverture
  isbn: { type: String }, // ISBN du livre
  publishedDate: { type: String },
  pageCount: { type: Number },
  language: { type: String },
}, { timestamps: true });

const Book = mongoose.model('Book', bookSchema);

// Catégories de recherche
const SEARCH_QUERIES = [
  // Livres en arabe
  { query: 'subject:arabic', langRestrict: 'ar', category: 'Arabic Literature' },
  { query: 'الأدب العربي', langRestrict: 'ar', category: 'Arabic Literature' },
  { query: 'روايات عربية', langRestrict: 'ar', category: 'Arabic Fiction' },
  { query: 'كتب إسلامية', langRestrict: 'ar', category: 'Islamic Books' },
  
  // Livres en français
  { query: 'littérature française', langRestrict: 'fr', category: 'French Literature' },
  { query: 'romans français', langRestrict: 'fr', category: 'French Fiction' },
  
  // Livres en anglais
  { query: 'bestseller fiction', langRestrict: 'en', category: 'Fiction' },
  { query: 'science books', langRestrict: 'en', category: 'Science' },
  { query: 'history books', langRestrict: 'en', category: 'History' },
  { query: 'programming books', langRestrict: 'en', category: 'Technology' },
];

/**
 * Récupère les livres depuis Google Books API
 */
async function fetchBooksFromGoogle(query, langRestrict, maxResults = 10) {
  return new Promise((resolve, reject) => {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&langRestrict=${langRestrict}&maxResults=${maxResults}&orderBy=relevance`;
    
    console.log(`🔍 Recherche: "${query}" (langue: ${langRestrict})`);
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve(response.items || []);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Convertit un livre Google Books en format MongoDB
 */
function convertGoogleBookToMongo(googleBook, category) {
  const volumeInfo = googleBook.volumeInfo;
  
  // Extraire les auteurs
  const authors = volumeInfo.authors || ['Unknown Author'];
  const author = authors.join(', ');
  
  // Extraire la description
  let description = volumeInfo.description || 'No description available.';
  if (description.length > 500) {
    description = description.substring(0, 497) + '...';
  }
  
  // Extraire l'image de couverture
  const coverImage = volumeInfo.imageLinks 
    ? (volumeInfo.imageLinks.thumbnail || volumeInfo.imageLinks.smallThumbnail)
    : null;
  
  // Extraire l'ISBN
  const isbn = volumeInfo.industryIdentifiers 
    ? volumeInfo.industryIdentifiers[0]?.identifier
    : null;
  
  // Note aléatoire entre 4.0 et 5.0
  const rating = parseFloat((4.0 + Math.random()).toFixed(1));
  
  return {
    title: volumeInfo.title || 'Untitled',
    author: author,
    category: category,
    description: description,
    availability: 'Available',
    rating: rating,
    featured: Math.random() > 0.7, // 30% de chance d'être featured
    coverImage: coverImage,
    isbn: isbn,
    publishedDate: volumeInfo.publishedDate || null,
    pageCount: volumeInfo.pageCount || null,
    language: volumeInfo.language || 'unknown',
  };
}

/**
 * Importe les livres dans MongoDB
 */
async function importBooks() {
  try {
    // Connexion à MongoDB
    console.log('📡 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library-vault');
    console.log('✅ Connecté à MongoDB\n');
    
    // Vider la collection existante (optionnel)
    const existingCount = await Book.countDocuments();
    console.log(`📚 Livres existants: ${existingCount}`);
    
    if (existingCount > 0) {
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      await new Promise((resolve) => {
        readline.question('⚠️  Voulez-vous supprimer les livres existants ? (y/N): ', (answer) => {
          readline.close();
          if (answer.toLowerCase() === 'y') {
            Book.deleteMany({}).then(() => {
              console.log('🗑️  Livres existants supprimés\n');
              resolve();
            });
          } else {
            console.log('📝 Conservation des livres existants\n');
            resolve();
          }
        });
      });
    }
    
    let totalImported = 0;
    
    // Importer pour chaque catégorie
    for (const searchQuery of SEARCH_QUERIES) {
      try {
        const googleBooks = await fetchBooksFromGoogle(
          searchQuery.query, 
          searchQuery.langRestrict,
          10 // Nombre de livres par catégorie
        );
        
        console.log(`   Trouvé ${googleBooks.length} livres`);
        
        for (const googleBook of googleBooks) {
          const bookData = convertGoogleBookToMongo(googleBook, searchQuery.category);
          
          // Vérifier si le livre existe déjà (par titre)
          const existing = await Book.findOne({ title: bookData.title });
          
          if (!existing) {
            await Book.create(bookData);
            totalImported++;
            console.log(`   ✅ Importé: ${bookData.title}`);
          } else {
            console.log(`   ⏭️  Existe déjà: ${bookData.title}`);
          }
        }
        
        console.log('');
        
        // Pause pour éviter de surcharger l'API
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`   ❌ Erreur pour "${searchQuery.query}":`, error.message);
      }
    }
    
    console.log(`\n🎉 Import terminé !`);
    console.log(`📚 Total de livres importés: ${totalImported}`);
    console.log(`📊 Total de livres dans la base: ${await Book.countDocuments()}`);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Déconnecté de MongoDB');
  }
}

// Lancer l'import
console.log('🚀 Démarrage de l\'import de livres réels...\n');
importBooks();
