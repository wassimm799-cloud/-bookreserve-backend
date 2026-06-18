const https = require('https');

const booksToSearch = [
  { query: 'Les Misérables Victor Hugo', lang: 'fr' },
  { query: 'Le Petit Prince Saint-Exupéry', lang: 'fr' },
  { query: 'Le Comte de Monte-Cristo Alexandre Dumas', lang: 'fr' },
  { query: 'L\'Étranger Albert Camus', lang: 'fr' },
  { query: 'Vingt mille lieues sous les mers Jules Verne', lang: 'fr' },
  { query: 'الأيام طه حسين', lang: 'ar' },
  { query: 'بين القصرين نجيب محفوظ', lang: 'ar' },
  { query: 'موسم الهجرة إلى الشمال الطيب صالح', lang: 'ar' },
  { query: 'ذاكرة الجسد أحلام مستغانمي', lang: 'ar' },
  { query: 'ألف ليلة وليلة', lang: 'ar' }
];

async function searchBook(book) {
  return new Promise((resolve) => {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(book.query)}&langRestrict=${book.lang}&maxResults=1`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.items && json.items.length > 0) {
            const vol = json.items[0].volumeInfo;
            const cover = vol.imageLinks ? (vol.imageLinks.thumbnail || vol.imageLinks.smallThumbnail) : null;
            resolve({
              query: book.query,
              title: vol.title,
              author: vol.authors ? vol.authors.join(', ') : 'Unknown',
              coverImage: cover ? cover.replace('http://', 'https://') : null,
              isbn: vol.industryIdentifiers ? vol.industryIdentifiers[0].identifier : null,
              publishedDate: vol.publishedDate,
              pageCount: vol.pageCount,
              language: vol.language
            });
          } else {
            resolve({ query: book.query, error: 'Not found' });
          }
        } catch (e) {
          resolve({ query: book.query, error: e.message });
        }
      });
    }).on('error', err => resolve({ query: book.query, error: err.message }));
  });
}

async function run() {
  console.log('Searching books...');
  const results = [];
  for (const book of booksToSearch) {
    const res = await searchBook(book);
    results.push(res);
    console.log(`- ${book.query}: ${res.error ? 'FAILED' : 'FOUND'}`);
    await new Promise(r => setTimeout(r, 500));
  }
  console.log('\nRESULTS:');
  console.log(JSON.stringify(results, null, 2));
}

run();
