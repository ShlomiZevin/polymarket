/* Seeds an admin user, a regular user, and a handful of Hebrew markets. */
const bcrypt = require('bcryptjs');
const db = require('./core/db');
const env = require('./config/env');
const amm = require('./modules/markets/amm.service');

async function main() {
  db.load();
  db.reset();

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash  = await bcrypt.hash('user1234', 10);

  await db.withWriteLock((s) => {
    s.users.push({
      id: db.nextId('users'),
      username: 'admin',
      password_hash: adminHash,
      display_name: 'מנהל המערכת',
      balance: 10000,
      is_admin: 1,
      created_at: new Date().toISOString(),
    });
    s.users.push({
      id: db.nextId('users'),
      username: 'demo',
      password_hash: userHash,
      display_name: 'יוסי כהן',
      balance: env.defaultStartingBalance,
      is_admin: 0,
      created_at: new Date().toISOString(),
    });
  });

  const sampleMarkets = [
    {
      question: 'האם הביטקוין יחצה את ה-$200,000 עד סוף 2026?',
      description: 'מקור: ממוצע מחיר ב-3 בורסות גדולות (Coinbase, Binance, Kraken) ב-31/12/2026 23:59 UTC. רף החצייה: $200,000 לפחות פעם אחת במהלך 2026.',
      category: 'כלכלה',
      outcomes: ['כן', 'לא'],
      initial_prices: [0.32, 0.68],
      end_date: '2026-12-31',
      liquidity_b: 200,
    },
    {
      question: 'מי תנצח באליפות מונדיאל 2026?',
      description: 'גמר ב-19 ביולי 2026. המנצח נקבע בסיום הזמן הרשמי (כולל הארכה ופנדלים אם נדרש).',
      category: 'ספורט',
      outcomes: ['ארגנטינה', 'ברזיל', 'צרפת', 'ספרד', 'אחר'],
      initial_prices: [0.18, 0.15, 0.20, 0.16, 0.31],
      end_date: '2026-07-19',
      liquidity_b: 300,
    },
    {
      question: 'האם ה-AI Bill הישראלי יעבור בכנסת לפני סוף 2026?',
      description: 'הצעת חוק AI/בינה מלאכותית — מאושרת בקריאה שלישית עד 31/12/2026.',
      category: 'פוליטיקה',
      outcomes: ['כן', 'לא'],
      initial_prices: [0.27, 0.73],
      end_date: '2026-12-31',
      liquidity_b: 150,
    },
    {
      question: 'האם תהיה רעידת אדמה מעל מגניטודה 5 בישראל ב-2026?',
      description: 'דיווח רשמי של המכון הגיאופיזי. רעידה ביבשה או בים תוך גבולות ישראל.',
      category: 'אחר',
      outcomes: ['כן', 'לא'],
      initial_prices: [0.21, 0.79],
      end_date: '2026-12-31',
      liquidity_b: 120,
    },
    {
      question: 'איזה דגם iPhone יוכרז קודם עם זיכרון של 16GB RAM?',
      description: 'הכרזה רשמית של Apple. הדגם הראשון שמופיע ברשימת המוצרים עם 16GB RAM.',
      category: 'טכנולוגיה',
      outcomes: ['iPhone 18 Pro', 'iPhone 19 Pro', 'iPhone 20 Pro', 'אף פעם'],
      initial_prices: [0.42, 0.36, 0.16, 0.06],
      end_date: '2028-12-31',
      liquidity_b: 180,
    },
    {
      question: 'האם תרד יותר מ-5 מ״מ גשם בתל אביב ב-15 ביוני 2026?',
      description: 'דיווח רשמי של השירות המטאורולוגי לתחנת המדידה ת״א.',
      category: 'מזג אוויר',
      outcomes: ['כן', 'לא'],
      initial_prices: [0.04, 0.96],
      end_date: '2026-06-15',
      liquidity_b: 80,
    },
  ];

  for (const sm of sampleMarkets) {
    const b = sm.liquidity_b;
    const shares = amm.initialSharesForPrices(sm.initial_prices, b);
    await db.withWriteLock((s) => {
      s.markets.push({
        id: db.nextId('markets'),
        question: sm.question,
        description: sm.description,
        category: sm.category,
        image_url: '',
        outcomes: sm.outcomes,
        shares,
        liquidity_b: b,
        end_date: sm.end_date,
        status: 'open',
        resolved_outcome: null,
        total_volume: 0,
        created_at: new Date().toISOString(),
      });
    });
  }

  console.log('Seeded:');
  console.log('  admin / admin123  (admin, ₪10,000)');
  console.log('  demo  / user1234  (regular, ₪' + env.defaultStartingBalance + ')');
  console.log(`  ${sampleMarkets.length} markets`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
