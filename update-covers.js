/**
 * Script pour mettre à jour les couvertures de livres avec de VRAIES images
 * Utilise Open Library Covers API (pas besoin de clé API)
 * 
 * Usage: node update-covers.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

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

// ═══════════════════════════════════════════════════════════════
// VRAIS LIVRES avec couvertures réelles via Open Library
// Format: https://covers.openlibrary.org/b/isbn/{ISBN}-L.jpg
// ═══════════════════════════════════════════════════════════════

const REAL_BOOKS = [
  // ═══════════════════════════════════════════════════════════
  // 📕 LIVRES EN FRANÇAIS
  // ═══════════════════════════════════════════════════════════
  {
    title: "Les Misérables",
    author: "Victor Hugo",
    category: "Littérature française",
    description: "Un chef-d'œuvre de la littérature française décrivant le combat de Jean Valjean, ancien forçat libéré, face à l'injustice sociale dans la France du XIXe siècle. Une fresque épique mêlant amour, sacrifice et rédemption.",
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
    description: "Un conte philosophique et poétique sous l'apparence d'un conte pour enfants. L'histoire d'un petit garçon venu d'une autre planète qui explore les questions essentielles de la vie, de l'amitié et de l'amour.",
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
    description: "L'histoire d'Edmond Dantès, marin marseillais trahi et emprisonné au Château d'If. Après une évasion spectaculaire, il découvre un trésor fabuleux et prépare sa vengeance sous l'identité du Comte de Monte-Cristo.",
    availability: "Available",
    rating: 4.8,
    featured: true,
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
    description: "Meursault, un employé de bureau à Alger, apprend la mort de sa mère. À travers son regard détaché sur le monde, Camus explore l'absurdité de l'existence humaine dans ce roman fondateur de l'existentialisme.",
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
    description: "Le professeur Aronnax, son fidèle serviteur Conseil et le harponneur Ned Land sont capturés par le mystérieux capitaine Nemo à bord du Nautilus pour un voyage extraordinaire à travers les océans.",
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
    title: "Madame Bovary",
    author: "Gustave Flaubert",
    category: "Littérature française",
    description: "Emma Bovary, épouse d'un médecin de campagne, rêve d'une vie passionnée et romanesque. Insatisfaite de son existence monotone, elle se lance dans des liaisons amoureuses et des dépenses extravagantes qui la mèneront à sa perte.",
    availability: "Available",
    rating: 4.7,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070413119-L.jpg",
    isbn: "9782070413119",
    publishedDate: "1857",
    pageCount: 468,
    language: "fr"
  },
  {
    title: "Le Tour du monde en quatre-vingts jours",
    author: "Jules Verne",
    category: "Science-fiction française",
    description: "Le flegmatique Phileas Fogg parie qu'il peut faire le tour du monde en 80 jours. Accompagné de son valet Passepartout, il se lance dans une course folle à travers les continents.",
    availability: "Available",
    rating: 4.5,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782253012696-L.jpg",
    isbn: "9782253012696",
    publishedDate: "1872",
    pageCount: 316,
    language: "fr"
  },
  {
    title: "Germinal",
    author: "Émile Zola",
    category: "Littérature française",
    description: "Étienne Lantier arrive dans le Nord de la France pour travailler dans les mines de charbon. Face aux conditions inhumaines, il organise la grève des mineurs dans ce roman social puissant.",
    availability: "Available",
    rating: 4.6,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070400386-L.jpg",
    isbn: "9782070400386",
    publishedDate: "1885",
    pageCount: 591,
    language: "fr"
  },
  {
    title: "Les Trois Mousquetaires",
    author: "Alexandre Dumas",
    category: "Littérature française",
    description: "Le jeune d'Artagnan quitte la Gascogne pour Paris où il se lie d'amitié avec Athos, Porthos et Aramis. Ensemble, ils servent le roi Louis XIII dans des aventures palpitantes mêlant honneur, amour et intrigue politique.",
    availability: "Available",
    rating: 4.8,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070409006-L.jpg",
    isbn: "9782070409006",
    publishedDate: "1844",
    pageCount: 848,
    language: "fr"
  },
  {
    title: "Notre-Dame de Paris",
    author: "Victor Hugo",
    category: "Littérature française",
    description: "Dans le Paris médiéval, l'histoire tragique de Quasimodo, le sonneur de cloches bossu de Notre-Dame, et de la belle bohémienne Esmeralda, sur fond d'une cathédrale gothique majestueuse.",
    availability: "Available",
    rating: 4.7,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070411498-L.jpg",
    isbn: "9782070411498",
    publishedDate: "1831",
    pageCount: 940,
    language: "fr"
  },
  {
    title: "La Peste",
    author: "Albert Camus",
    category: "Philosophie française",
    description: "La ville d'Oran est frappée par une épidémie de peste. Le docteur Rieux et ses compagnons luttent contre le fléau dans cette allégorie puissante sur la condition humaine et la solidarité face au mal.",
    availability: "Available",
    rating: 4.8,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070360420-L.jpg",
    isbn: "9782070360420",
    publishedDate: "1947",
    pageCount: 279,
    language: "fr"
  },
  {
    title: "Candide",
    author: "Voltaire",
    category: "Philosophie française",
    description: "Candide, jeune homme naïf élevé dans l'optimisme philosophique, est chassé du château de Thunder-ten-tronckh. Il parcourt le monde et découvre la cruauté humaine dans ce conte satirique brillant.",
    availability: "Available",
    rating: 4.5,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070360260-L.jpg",
    isbn: "9782070360260",
    publishedDate: "1759",
    pageCount: 180,
    language: "fr"
  },
  {
    title: "Le Rouge et le Noir",
    author: "Stendhal",
    category: "Littérature française",
    description: "Julien Sorel, fils de charpentier ambitieux et brillant, tente de s'élever dans la société française de la Restauration par l'hypocrisie et la séduction, tiraillé entre passion et ambition.",
    availability: "Available",
    rating: 4.6,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070409877-L.jpg",
    isbn: "9782070409877",
    publishedDate: "1830",
    pageCount: 576,
    language: "fr"
  },
  {
    title: "Les Fleurs du mal",
    author: "Charles Baudelaire",
    category: "Poésie française",
    description: "Le recueil de poésie le plus célèbre de la langue française, explorant la beauté dans la laideur, le spleen et l'idéal, entre extase et désespoir. Une œuvre révolutionnaire qui a transformé la poésie moderne.",
    availability: "Available",
    rating: 4.8,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070411498-L.jpg",
    isbn: "9782070411498",
    publishedDate: "1857",
    pageCount: 268,
    language: "fr"
  },
  {
    title: "Cyrano de Bergerac",
    author: "Edmond Rostand",
    category: "Théâtre français",
    description: "Cyrano, poète et bretteur au nez proéminent, est amoureux de sa cousine Roxane. Persuadé qu'elle ne peut l'aimer, il prête ses mots au beau Christian pour conquérir le cœur de la jeune femme.",
    availability: "Available",
    rating: 4.7,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070415274-L.jpg",
    isbn: "9782070415274",
    publishedDate: "1897",
    pageCount: 304,
    language: "fr"
  },

  // ═══════════════════════════════════════════════════════════
  // 📗 LIVRES EN ARABE
  // ═══════════════════════════════════════════════════════════
  {
    title: "الأيام",
    author: "طه حسين",
    category: "الأدب العربي",
    description: "السيرة الذاتية لعميد الأدب العربي طه حسين، يروي فيها قصة طفولته في صعيد مصر وصراعه مع فقدان البصر والفقر، ورحلته نحو العلم والمعرفة في الأزهر وباريس.",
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
    description: "الجزء الأول من ثلاثية القاهرة الشهيرة للحائز على جائزة نوبل نجيب محفوظ. تصف الرواية حياة عائلة السيد أحمد عبد الجواد في القاهرة خلال الحرب العالمية الأولى والثورة المصرية.",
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
    description: "رواية سودانية عالمية تتناول قصة مصطفى سعيد العائد من لندن إلى قريته في السودان، وتسلط الضوء على صدام الحضارات بين الشرق والغرب وأزمة الهوية.",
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
    description: "رواية جزائرية شهيرة تروي قصة خالد بن طوبال، الرسام الذي فقد ذراعه في حرب التحرير الجزائرية، وعلاقته المعقدة بأحياء الكاتبة وابنة قائد ثوري سابق.",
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
    description: "مجموعة الحكايات والقصص الشعبية الخيالية الشهيرة التي ترويها شهرزاد للملك شهريار كل ليلة لإنقاذ حياتها. تضم قصصاً مثل علاء الدين والسندباد وعلي بابا.",
    availability: "Available",
    rating: 4.8,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782070381395-L.jpg",
    isbn: "9782070381395",
    publishedDate: "1704",
    pageCount: 850,
    language: "ar"
  },
  {
    title: "أولاد حارتنا",
    author: "نجيب محفوظ",
    category: "الأدب العربي",
    description: "رواية رمزية تروي تاريخ البشرية من خلال حكاية حارة مصرية وأبنائها الذين يمثلون الأنبياء والفلاسفة، مما أثار جدلاً واسعاً عند نشرها.",
    availability: "Available",
    rating: 4.8,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9789770904695-L.jpg",
    isbn: "9789770904695",
    publishedDate: "1959",
    pageCount: 546,
    language: "ar"
  },
  {
    title: "في قلبي أنثى عبرية",
    author: "خولة حمدي",
    category: "روايات عربية",
    description: "رواية تونسية تدور أحداثها بين تونس وإسرائيل وتتناول قصة امرأة تبحث عن هويتها الحقيقية بين عالمين مختلفين، في رحلة مليئة بالمفاجآت والاكتشافات.",
    availability: "Available",
    rating: 4.4,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9786140101791-L.jpg",
    isbn: "9786140101791",
    publishedDate: "2012",
    pageCount: 368,
    language: "ar"
  },
  {
    title: "عمارة يعقوبيان",
    author: "علاء الأسواني",
    category: "روايات عربية",
    description: "رواية تتناول حياة سكان عمارة يعقوبيان الشهيرة في وسط القاهرة، وتكشف عن الفساد والطبقية والتطرف في المجتمع المصري المعاصر من خلال شخصيات متنوعة.",
    availability: "Available",
    rating: 4.5,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9789770906538-L.jpg",
    isbn: "9789770906538",
    publishedDate: "2002",
    pageCount: 246,
    language: "ar"
  },
  {
    title: "اللص والكلاب",
    author: "نجيب محفوظ",
    category: "الأدب العربي",
    description: "سعيد مهران يخرج من السجن ليجد زوجته قد تزوجت من صاحبه الذي وشى به. يبدأ رحلة انتقام تتحول إلى مطاردة بوليسية مثيرة في شوارع القاهرة.",
    availability: "Available",
    rating: 4.7,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9789770903070-L.jpg",
    isbn: "9789770903070",
    publishedDate: "1961",
    pageCount: 158,
    language: "ar"
  },
  {
    title: "رجال في الشمس",
    author: "غسان كنفاني",
    category: "الأدب العربي",
    description: "ثلاثة فلسطينيين يحاولون الوصول إلى الكويت بحثاً عن حياة أفضل، يختبئون في خزان شاحنة مياه فارغة عبر الصحراء في رحلة مصيرية تعكس مأساة الشعب الفلسطيني.",
    availability: "Available",
    rating: 4.8,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9789953890432-L.jpg",
    isbn: "9789953890432",
    publishedDate: "1963",
    pageCount: 120,
    language: "ar"
  },
  {
    title: "مقدمة ابن خلدون",
    author: "ابن خلدون",
    category: "التاريخ",
    description: "المقدمة الشهيرة لكتاب العبر وديوان المبتدأ والخبر، تعد من أهم المراجع في فلسفة التاريخ وعلم الاجتماع. وضع فيها ابن خلدون أسس علم العمران البشري.",
    availability: "Available",
    rating: 4.9,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782720005336-L.jpg",
    isbn: "9782720005336",
    publishedDate: "1377",
    pageCount: 1080,
    language: "ar"
  },
  {
    title: "طوق الحمامة",
    author: "ابن حزم الأندلسي",
    category: "الأدب العربي الكلاسيكي",
    description: "رسالة في الحب والمحبين، يصف فيها ابن حزم أحوال العشاق وعلاماتهم وأنواع الحب وأسبابه، مزيجاً فريداً بين الأدب والفلسفة والتجربة الشخصية.",
    availability: "Available",
    rating: 4.6,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9782720005237-L.jpg",
    isbn: "9782720005237",
    publishedDate: "1022",
    pageCount: 240,
    language: "ar"
  },
  {
    title: "النبي",
    author: "جبران خليل جبران",
    category: "الأدب العربي",
    description: "كتاب شعري فلسفي يتناول مواضيع الحب والزواج والأطفال والعمل والحرية والألم من خلال حكمة المصطفى النبي الذي يودع أهل مدينة أورفليس.",
    availability: "Available",
    rating: 4.9,
    featured: true,
    coverImage: "https://covers.openlibrary.org/b/isbn/9780394404288-L.jpg",
    isbn: "9780394404288",
    publishedDate: "1923",
    pageCount: 107,
    language: "ar"
  },
  {
    title: "زقاق المدق",
    author: "نجيب محفوظ",
    category: "الأدب العربي",
    description: "حكاية زقاق المدق وسكانه في قلب القاهرة القديمة، حيث تتشابك مصائر حميدة الطموحة وعباس الحلو والمعلم كرشة في صورة واقعية للمجتمع المصري.",
    availability: "Available",
    rating: 4.7,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9789770903414-L.jpg",
    isbn: "9789770903414",
    publishedDate: "1947",
    pageCount: 286,
    language: "ar"
  },
  {
    title: "الأجنحة المتكسرة",
    author: "جبران خليل جبران",
    category: "الأدب العربي",
    description: "قصة حب رومانسية ومأساوية بين الراوي وسلمى كرامة، تعكس صراع الفرد مع التقاليد الاجتماعية والدينية في لبنان في مطلع القرن العشرين.",
    availability: "Available",
    rating: 4.5,
    featured: false,
    coverImage: "https://covers.openlibrary.org/b/isbn/9780806514048-L.jpg",
    isbn: "9780806514048",
    publishedDate: "1912",
    pageCount: 134,
    language: "ar"
  }
];

async function updateCovers() {
  try {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║  📚 MISE À JOUR - VRAIES COUVERTURES DE LIVRES            ║');
    console.log('║  (Open Library Covers API)                                  ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    // Connexion à MongoDB
    console.log('📡 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library-vault');
    console.log('✅ Connecté à MongoDB\n');

    // Supprimer tous les livres existants
    const existingCount = await Book.countDocuments();
    console.log(`📚 ${existingCount} livres existants dans la base`);
    
    await Book.deleteMany({});
    console.log('🗑️  Tous les livres existants supprimés\n');

    // Insérer les nouveaux livres avec de vraies couvertures
    console.log(`🚀 Insertion de ${REAL_BOOKS.length} livres avec de vraies couvertures...\n`);
    
    let imported = 0;
    for (const book of REAL_BOOKS) {
      await Book.create(book);
      imported++;
      const langFlag = book.language === 'fr' ? '🇫🇷' : '🇸🇦';
      console.log(`   ${langFlag} [${imported}/${REAL_BOOKS.length}] ${book.title} - ${book.author}`);
    }

    // Statistiques finales
    const finalCount = await Book.countDocuments();
    const frenchCount = await Book.countDocuments({ language: 'fr' });
    const arabicCount = await Book.countDocuments({ language: 'ar' });
    const featuredCount = await Book.countDocuments({ featured: true });

    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║                    🎉 MISE À JOUR TERMINÉE !               ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');
    console.log(`📊 STATISTIQUES:`);
    console.log(`   📚 Total livres:           ${finalCount}`);
    console.log(`   🇫🇷 Livres en français:     ${frenchCount}`);
    console.log(`   🇸🇦 Livres en arabe:        ${arabicCount}`);
    console.log(`   ⭐ Livres featured:         ${featuredCount}`);
    console.log(`\n📷 Les couvertures utilisent Open Library Covers API`);
    console.log(`   Format: https://covers.openlibrary.org/b/isbn/{ISBN}-L.jpg`);
    console.log(`   ✅ Vrais visuels de livres, pas des photos stock !`);

  } catch (error) {
    console.error('\n❌ Erreur fatale:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Déconnecté de MongoDB\n');
  }
}

// Lancer la mise à jour
updateCovers();
