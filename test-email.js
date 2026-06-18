/**
 * Script de test pour vérifier la configuration SMTP
 * 
 * Usage: node test-email.js votre-email@gmail.com
 */

const nodemailer = require('nodemailer');
require('dotenv').config();

const testEmail = process.argv[2];

if (!testEmail) {
  console.log('❌ Usage: node test-email.js votre-email@gmail.com');
  process.exit(1);
}

console.log('🔍 Vérification de la configuration SMTP...\n');

console.log('📋 Configuration détectée:');
console.log(`   SMTP_HOST: ${process.env.SMTP_HOST}`);
console.log(`   SMTP_PORT: ${process.env.SMTP_PORT}`);
console.log(`   SMTP_USER: ${process.env.SMTP_USER}`);
console.log(`   SMTP_PASS: ${process.env.SMTP_PASS ? '***' + process.env.SMTP_PASS.slice(-4) : 'non défini'}`);
console.log(`   SMTP_FROM: ${process.env.SMTP_FROM}\n`);

// Vérifier si c'est le mode MOCK
if (!process.env.SMTP_USER || process.env.SMTP_USER === 'your_smtp_user') {
  console.log('⚠️  Mode MOCK détecté !');
  console.log('   Les emails ne seront PAS envoyés.');
  console.log('   Les codes seront affichés dans la console du serveur.\n');
  console.log('📝 Pour activer l\'envoi réel d\'emails, modifiez backend/.env :\n');
  console.log('   SMTP_HOST=smtp.gmail.com');
  console.log('   SMTP_PORT=587');
  console.log('   SMTP_USER=votre-email@gmail.com');
  console.log('   SMTP_PASS=votre_mot_de_passe_application_gmail\n');
  
  // Simulation du code
  const mockCode = Math.floor(1000 + Math.random() * 9000).toString();
  console.log('🎯 CODE DE TEST (mode simulation) : ' + mockCode);
  process.exit(0);
}

// Créer le transporteur
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Générer un code de test
const testCode = Math.floor(1000 + Math.random() * 9000).toString();

console.log('📧 Envoi d\'un email de test...\n');
console.log(`   Destinataire: ${testEmail}`);
console.log(`   Code de vérification: ${testCode}\n`);

// Préparer l'email
const mailOptions = {
  from: process.env.SMTP_FROM || 'BookReserve <noreply@bookreserve.com>',
  to: testEmail,
  subject: '✅ Test de configuration SMTP - BookReserve',
  text: `Votre code de vérification de test est: ${testCode}. Ce test confirme que votre configuration SMTP fonctionne correctement !`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #1565C0; text-align: center;">✅ Test de Configuration SMTP</h2>
      <p>Félicitations ! Si vous recevez cet email, votre configuration SMTP fonctionne parfaitement.</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 36px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f5f5f5; border-radius: 8px; border: 1px dashed #1565C0; color: #1565C0;">${testCode}</span>
      </div>
      <p style="color: #666666; font-size: 14px; text-align: center;">
        Code de test. Votre application BookReserve peut maintenant envoyer des emails de vérification !
      </p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;">
      <p style="color: #999999; font-size: 12px; text-align: center;">
        Ceci est un email de test automatique envoyé depuis BookReserve Backend
      </p>
    </div>
  `,
};

// Envoyer l'email
transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    console.log('❌ Erreur lors de l\'envoi:');
    console.log(error.message);
    console.log('\n📝 Solutions possibles:');
    console.log('   1. Vérifiez que SMTP_USER et SMTP_PASS sont corrects dans backend/.env');
    console.log('   2. Pour Gmail, utilisez un mot de passe d\'application (https://myaccount.google.com/apppasswords)');
    console.log('   3. Vérifiez votre connexion Internet');
    console.log('   4. Essayez avec Mailtrap.io pour tester sans vraiment envoyer\n');
    process.exit(1);
  }
  
  console.log('✅ Email envoyé avec succès !');
  console.log(`   Message ID: ${info.messageId}`);
  console.log(`\n🎉 Votre configuration SMTP fonctionne parfaitement !`);
  console.log(`\n📱 Prochaines étapes:`);
  console.log(`   1. Vérifiez votre boîte mail (${testEmail})`);
  console.log(`   2. Cherchez aussi dans les spams`);
  console.log(`   3. Vous devriez voir le code: ${testCode}`);
  console.log(`   4. Lancez votre app Android et testez l'inscription !\n`);
});
