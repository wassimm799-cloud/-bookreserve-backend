/**
 * Script d'import de livres réels en FRANÇAIS et ARABE
 * 
 * Usage: node import-books-fr-ar.js
 * 
 * Importe des vrais livres avec images de couverture depuis Google Books API
 */

require('dotenv').config();
const mongoose = require('mongoose');
const https = require('https');

// Schéma Book
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  availability: { type: String, required: true, default: 'Available' },
  rating: { type: Number, required: true, default: 0 },
  featured: { type: Boolean, required: true, default: false },
  coverImage: { type: String },
  isbn: { type: String },
  publishedDate: { type: String },
  pageCount: { type: Number },
  language: { type: String },
}, { timestamps: true });

const Book = mongoose.model('Book', bookSchema);

// 📚 LIVRES À IMPORTER (Français + Arabe)
const SEARCH_QUERIES = [
  // ═══════════════════════════════════════════════════════════
  // 📕 LIVRES EN FRANÇAIS
  // ═══════════════════════════════════════════════════════════
  
  // Romans classiques français
  { query: 'Victor Hugo', langRestrict: 'fr', category: 'Littérature française', maxResults: 10 },
  { query: 'Alexandre Dumas', langRestrict: 'fr', category: 'Littérature française', maxResults: 10 },
  { query: 'Jules Verne', langRestrict: 'fr', category: 'Science-fiction française', maxResults: 10 },
  { query: 'Albert Camus', langRestrict: 'fr', category: 'Philosophie française', maxResults: 8 },
  { query: 'Marcel Proust', langRestrict: 'fr', category: 'Littérature française', maxResults: 5 },
  
  // Romans contemporains français
  { query: 'Guillaume Musso', langRestrict: 'fr', category: 'Romans français', maxResults: 10 },
  { query: 'Marc Levy', langRestrict: 'fr', category: 'Romans français', maxResults: 10 },
  { query: 'Amélie Nothomb', langRestrict: 'fr', category: 'Romans français', maxResults: 8 },
  { query: 'Fred Vargas', langRestrict: 'fr', category: 'Policier français', maxResults: 8 },
  
  // Jeunesse français
  { query: 'Le Petit Prince', langRestrict: 'fr', category: 'Jeunesse française', maxResults: 5 },
  { query: 'Jules Verne jeunesse', langRestrict: 'fr', category: 'Jeunesse française', maxResults: 8 },
  
  // Sciences humaines en français
  { query: 'histoire de France', langRestrict: 'fr', category: 'Histoire', maxResults: 10 },
  { query: 'philosophie française', langRestrict: 'fr', category: 'Philosophie', maxResults: 10 },
  
  // ═══════════════════════════════════════════════════════════
  // 📗 LIVRES EN ARABE
  // ═══════════════════════════════════════════════════════════
  
  // Classiques de la littérature arabe
  { query: 'نجيب محفوظ', langRestrict: 'ar', category: 'الأدب العربي', maxResults: 15 },
  { query: 'طه حسين', langRestrict: 'ar', category: 'الأدب العربي', maxResults: 10 },
  { query: 'الطيب صالح', langRestrict: 'ar', category: 'الأدب العربي', maxResults: 8 },
  { query: 'غسان كنفاني', langRestrict: 'ar', category: 'الأدب العربي', maxResults: 8 },
  { query: 'محمود درويش', langRestrict: 'ar', category: 'الشعر العربي', maxResults: 10 },
  
  // Romans arabes contemporains
  { query: 'روايات عربية', langRestrict: 'ar', category: 'روايات عربية', maxResults: 15 },
  { query: 'أحلام مستغانمي', langRestrict: 'ar', category: 'روايات عربية', maxResults: 8 },
  { query: 'علاء الأسواني', langRestrict: 'ar', category: 'روايات عربية', maxResults: 8 },
  
  // Littérature classique arabe
  { query: 'ألف ليلة وليلة', langRestrict: 'ar', category: 'الأدب العربي الكلاسيكي', maxResults: 5 },
  { query: 'المتنبي', langRestrict: 'ar', category: 'الشعر العربي الكلاسيكي', maxResults: 5 },
  { query: 'أبو العلاء المعري', langRestrict: 'ar', category: 'الشعر العربي الكلاسيكي', maxResults: 5 },
  
  // Livres islamiques
  { query: 'القرآن الكريم تفسير', langRestrict: 'ar', category: 'كتب إسلامية', maxResults: 10 },
  { query: 'السيرة النبوية', langRestrict: 'ar', category: 'كتب إسلامية', maxResults: 10 },
  { query: 'الفقه الإسلامي', langRestrict: 'ar', category: 'كتب إسلامية', maxResults: 8 },
  
  // Histoire et culture arabe
  { query: 'التاريخ العربي', langRestrict: 'ar', category: 'التاريخ', maxResults: 10 },
  { query: 'الحضارة الإسلامية', langRestrict: 'ar', category: 'التاريخ', maxResults: 8 },
  
  // Jeunesse arabe
  { query: 'قصص أطفال عربية', langRestrict: 'ar', category: 'كتب الأطفال', maxResults: 10 },
];

/**
 * Récupère les livres depuis Google Books API
 */
async function fetchBooksFromGoogle(query, langRestrict, maxResults = 10) {
  return new Promise((resolve, reject) => {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&langRestrict=${langRestrict}&maxResults=${maxResults}&orderBy=relevance`;
    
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
  const authors = volumeInfo.authors || ['مؤلف غير معروف', 'Auteur inconnu'];
  const author = authors.join(', ');
  
  // Extraire la description
  let description = volumeInfo.description || 'Aucune description disponible.';
  if (description.length > 500) {
    description = description.substring(0, 497) + '...';
  }
  
  // Extraire l'image de couverture (préférer la meilleure qualité)
  let coverImage = null;
  if (volumeInfo.imageLinks) {
    coverImage = volumeInfo.imageLinks.large ||
                 volumeInfo.imageLinks.medium ||
                 volumeInfo.imageLinks.thumbnail ||
                 volumeInfo.imageLinks.smallThumbnail;
    
    // Remplacer http par https pour la sécurité
    if (coverImage) {
      coverImage = coverImage.replace('http://', 'https://');
    }
  }
  
  // Extraire l'ISBN
  const isbn = volumeInfo.industryIdentifiers 
    ? volumeInfo.industryIdentifiers[0]?.identifier
    : null;
  
  // Note aléatoire entre 4.0 et 5.0
  const rating = parseFloat((4.0 + Math.random()).toFixed(1));
  
  // Langue
  const language = volumeInfo.language || 'unknown';
  
  return {
    title: volumeInfo.title || 'Sans titre',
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
    language: language,
  };
}

/**
 * Affiche une barre de progression
 */
function progressBar(current, total, label) {
  const percentage = Math.round((current / total) * 100);
  const filled = Math.round(percentage / 5);
  const empty = 20 - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  process.stdout.write(`\r${label}: [${bar}] ${percentage}% (${current}/${total})`);
}

/**
 * Importe les livres dans MongoDB
 */
async function importBooks() {
  try {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║     📚 IMPORT DE LIVRES RÉELS (FRANÇAIS + ARABE)           ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
    
    // Connexion à MongoDB
    console.log('📡 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library-vault');
    console.log('✅ Connecté à MongoDB\n');
    
    // Vider la collection existante (optionnel)
    const existingCount = await Book.countDocuments();
    console.log(`📚 Livres existants dans la base: ${existingCount}`);
    
    if (existingCount > 0) {
      console.log('\n⚠️  Options:');
      console.log('   1. Supprimer les livres existants et importer de nouveaux');
      console.log('   2. Conserver les livres existants et ajouter de nouveaux');
      
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      await new Promise((resolve) => {
        readline.question('\nVotre choix (1 ou 2): ', async (answer) => {
          readline.close();
          if (answer === '1') {
            await Book.deleteMany({});
            console.log('🗑️  Livres existants supprimés\n');
          } else {
            console.log('📝 Conservation des livres existants\n');
          }
          resolve();
        });
      });
    }
    
    let totalImported = 0;
    let totalSkipped = 0;
    const totalQueries = SEARCH_QUERIES.length;
    let currentQuery = 0;
    
    console.log('🚀 Démarrage de l\'import...\n');
    console.log(`📊 ${totalQueries} recherches à effectuer\n`);
    
    // Importer pour chaque catégorie
    for (const searchQuery of SEARCH_QUERIES) {
      currentQuery++;
      
      const langLabel = searchQuery.langRestrict === 'ar' ? '🇸🇦 AR' : '🇫🇷 FR';
      console.log(`\n[${currentQuery}/${totalQueries}] ${langLabel} "${searchQuery.query}" (max: ${searchQuery.maxResults})`);
      
      try {
        const googleBooks = await fetchBooksFromGoogle(
          searchQuery.query, 
          searchQuery.langRestrict,
          searchQuery.maxResults
        );
        
        console.log(`   📖 Trouvé ${googleBooks.length} livres`);
        
        let imported = 0;
        let skipped = 0;
        
        for (let i = 0; i < googleBooks.length; i++) {
          const googleBook = googleBooks[i];
          const bookData = convertGoogleBookToMongo(googleBook, searchQuery.category);
          
          // Vérifier si le livre existe déjà (par titre)
          const existing = await Book.findOne({ title: bookData.title });
          
          if (!existing) {
            await Book.create(bookData);
            imported++;
            totalImported++;
          } else {
            skipped++;
            totalSkipped++;
          }
          
          // Barre de progression
          progressBar(i + 1, googleBooks.length, '   Progression');
        }
        
        console.log(`\n   ✅ Importés: ${imported} | ⏭️  Ignorés (doublons): ${skipped}`);
        
        // Pause pour éviter de surcharger l'API
        if (currentQuery < totalQueries) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
      } catch (error) {
        console.error(`   ❌ Erreur:`, error.message);
      }
    }

    if (totalImported === 0) {
      console.log('\n⚠️  Aucun livre importé depuis Google Books API (problème de connexion).');
      console.log('🚀 Chargement des livres de secours locaux (Français et Arabe)...');
      
      const fallbackBooks = [
        {
          title: "Les Misérables",
          author: "Victor Hugo",
          category: "Littérature française",
          description: "Un chef-d'œuvre de la littérature décrivant le combat de Jean Valjean face à l'injustice sociale.",
          availability: "Available",
          rating: 4.9,
          featured: true,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782070409228-L.jpg",
          isbn: "9782070409228",
          publishedDate: "1862",
          pageCount: 1462,
          language: "fr"
        },
        {
          title: "Le Petit Prince",
          author: "Antoine de Saint-Exupéry",
          category: "Jeunesse française",
          description: "Un conte philosophique habillé d'une apparente simplicité, explorant l'amitié et la nature humaine.",
          availability: "Available",
          rating: 4.9,
          featured: true,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782070612758-L.jpg",
          isbn: "9782070612758",
          publishedDate: "1943",
          pageCount: 96,
          language: "fr"
        },
        {
          title: "Le Comte de Monte-Cristo",
          author: "Alexandre Dumas",
          category: "Littérature française",
          description: "L'histoire d'Edmond Dantès, trahi et emprisonné le jour de son mariage, qui prépare patiemment sa vengeance.",
          availability: "Available",
          rating: 4.8,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782253004226-L.jpg",
          isbn: "9782253004226",
          publishedDate: "1844",
          pageCount: 1200,
          language: "fr"
        },
        {
          title: "L'Étranger",
          author: "Albert Camus",
          category: "Philosophie française",
          description: "Une œuvre majeure sur l'absurdité de la condition humaine à travers le personnage de Meursault.",
          availability: "Available",
          rating: 4.7,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782070360024-L.jpg",
          isbn: "9782070360024",
          publishedDate: "1942",
          pageCount: 159,
          language: "fr"
        },
        {
          title: "Vingt mille lieues sous les mers",
          author: "Jules Verne",
          category: "Science-fiction française",
          description: "Le fantastique périple sous-marin du Capitaine Nemo et des passagers forcés du Nautilus à travers le globe.",
          availability: "Available",
          rating: 4.6,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782253006329-L.jpg",
          isbn: "9782253006329",
          publishedDate: "1870",
          pageCount: 600,
          language: "fr"
        },
        {
          title: "الأيام",
          author: "طه حسين",
          category: "الأدب العربي",
          description: "السيرة الذاتية لعميد الأدب العربي طه حسين، متناولاً طفولته وصراعه مع الفقر وفقدان البصر في الريف المصري.",
          availability: "Available",
          rating: 4.9,
          featured: true,
          coverImage: "https://covers.openlibrary.org/b/isbn/9789772731053-L.jpg",
          isbn: "9789772731053",
          publishedDate: "1929",
          pageCount: 320,
          language: "ar"
        },
        {
          title: "بين القصرين",
          author: "نجيب محفوظ",
          category: "الأدب العربي",
          description: "الجزء الأول من ثلاثية القاهرة الشهيرة الحائزة على نوبل للآداب، والتي تصف التغيرات العميقة لعائلة السيد أحمد عبد الجواد.",
          availability: "Available",
          rating: 4.9,
          featured: true,
          coverImage: "https://covers.openlibrary.org/b/isbn/9770119229-L.jpg",
          isbn: "9770119229",
          publishedDate: "1956",
          pageCount: 410,
          language: "ar"
        },
        {
          title: "موسم الهجرة إلى الشمال",
          author: "الطيب صالح",
          category: "الأدب العربي",
          description: "رواية سودانية عالمية تسلط الضوء على الهوية وتصادم الثقافات بين المشرق والمغرب في القرن العشرين.",
          availability: "Available",
          rating: 4.8,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9780894101991-L.jpg",
          isbn: "9780894101991",
          publishedDate: "1966",
          pageCount: 170,
          language: "ar"
        },
        {
          title: "ذاكرة الجسد",
          author: "أحلام مستغانمي",
          category: "روايات عربية",
          description: "رواية جزائرية شهيرة تتحدث عن رسام فقد ذراعه في الحرب وعلاقته بكاتبة وابنة قائد ثوري بأسلوب شاعري راقٍ.",
          availability: "Available",
          rating: 4.6,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782843051418-L.jpg",
          isbn: "9782843051418",
          publishedDate: "1993",
          pageCount: 290,
          language: "ar"
        },
        {
          title: "ألف ليلة وليلة",
          author: "غير معروف",
          category: "الأدب العربي الكلاسيكي",
          description: "مجموعة الحكايات والقصص الشعبية الخيالية الشهيرة التي ترويها شهرزاد للملك شهريار لإنقاذ حياتها.",
          availability: "Available",
          rating: 4.8,
          featured: false,
          coverImage: "https://covers.openlibrary.org/b/isbn/9782070381395-L.jpg",
          isbn: "9782070381395",
          publishedDate: "1704",
          pageCount: 850,
          language: "ar"
        }
      ];

      for (const book of fallbackBooks) {
        const existing = await Book.findOne({ title: book.title });
        if (!existing) {
          await Book.create(book);
          totalImported++;
        }
      }
      console.log(`✅ ${totalImported} livres locaux insérés avec succès.`);
    }
    
    const finalCount = await Book.countDocuments();
    
    console.log('\n\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    🎉 IMPORT TERMINÉ !                       ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
    console.log(`📊 STATISTIQUES:`);
    console.log(`   ✅ Nouveaux livres importés:  ${totalImported}`);
    console.log(`   ⏭️  Doublons ignorés:          ${totalSkipped}`);
    console.log(`   📚 Total dans la base:         ${finalCount}`);
    
    // Statistiques par langue
    const frenchCount = await Book.countDocuments({ language: 'fr' });
    const arabicCount = await Book.countDocuments({ language: 'ar' });
    
    console.log(`\n📊 RÉPARTITION PAR LANGUE:`);
    console.log(`   🇫🇷 Livres en français:  ${frenchCount}`);
    console.log(`   🇸🇦 Livres en arabe:     ${arabicCount}`);
    console.log(`   🌍 Autres:                ${finalCount - frenchCount - arabicCount}`);
    
    // Top 5 catégories
    const categories = await Book.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    console.log(`\n📊 TOP 5 CATÉGORIES:`);
    categories.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat._id}: ${cat.count} livres`);
    });
    
    console.log(`\n✅ Vos livres sont prêts à être utilisés !`);
    console.log(`\n📝 PROCHAINES ÉTAPES:`);
    console.log(`   1. Démarrer le backend: cd backend && npm run start:dev`);
    console.log(`   2. Tester l'API: curl http://localhost:3000/books`);
    console.log(`   3. Lancer l'app Android pour voir les livres ! 📱`);
    
  } catch (error) {
    console.error('\n❌ Erreur fatale:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Déconnecté de MongoDB\n');
  }
}

// Lancer l'import
importBooks();
