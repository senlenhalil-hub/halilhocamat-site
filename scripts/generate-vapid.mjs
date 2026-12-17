import * as webpushNs from 'web-push';
import crypto from 'node:crypto';
const webpush = webpushNs.default ?? webpushNs;

const keys = webpush.generateVAPIDKeys();
const authSecret = crypto.randomBytes(32).toString('hex');
const cronSecret = crypto.randomBytes(24).toString('hex');

console.log('\n============================================================');
console.log('HALİLHOCAMAT_01 — YENİ VAPID VE GÜVENLİK ANAHTARLARI');
console.log('Bu değerleri Vercel -> Settings -> Environment Variables ekranına ekleyin:');
console.log('============================================================\n');
console.log(`VITE_VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log(`VAPID_SUBJECT=mailto:iletisim@halilhocamat.com`);
console.log(`APP_AUTH_SECRET=${authSecret}`);
console.log(`CRON_SECRET=${cronSecret}`);
console.log('\nUYARI: VAPID_PRIVATE_KEY ve APP_AUTH_SECRET değerlerini asla Git deposuna eklemeyin!\n');
