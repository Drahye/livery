// The shop's own words in the preview. Everything else a visitor reads (buttons, statuses, the account line) comes
// from AI Connect's built in messages for the language.

import type { Locale } from '@tensorpass/aiconnect-react/parts';

export interface Sample {
  title: string;
  intro: string;
  suggestions: string[];
  question: string;
  answer: string;
  search: string;
  order: string;
  orderQuestion: string;
  orderIntro: string;
  orderDone: string;
  book: string;
  reply: string;
}

export const LOCALES: { id: Locale; name: string; label: string }[] = [
  { id: 'en', name: 'English', label: 'EN' },
  { id: 'fr', name: 'Français', label: 'FR' },
  { id: 'ar', name: 'العربية', label: 'ع' },
  { id: 'he', name: 'עברית', label: 'עב' },
  { id: 'zh', name: '简体中文', label: '中' },
];

export const SAMPLES: Record<Locale, Sample> = {
  en: {
    title: 'Ask the bookshop',
    intro: 'What do you feel like reading?',
    suggestions: ['A calm novel for a long train ride', 'A gift for a ten year old'],
    question: 'A calm novel for a long train ride?',
    answer: 'Three calm novels under 300 pages are in stock. **The Quiet Harbour** is the shortest, at 180 pages, and',
    search: 'Searching the shelves',
    order: 'Place the order',
    orderQuestion: 'Order The Quiet Harbour for me.',
    orderIntro: 'Here is what I will order.',
    orderDone: 'Your order is placed.',
    book: 'The Quiet Harbour',
    reply: 'This is a preview, so nobody is answering here.',
  },
  fr: {
    title: 'Demandez au libraire',
    intro: 'Qu\'avez-vous envie de lire ?',
    suggestions: ['Un roman calme pour un long trajet en train', 'Un cadeau pour un enfant de dix ans'],
    question: 'Un roman calme pour un long trajet en train ?',
    answer: 'Trois romans calmes de moins de 300 pages sont en stock. **Le Port tranquille** est le plus court, avec '
      + '180 pages, et',
    search: 'Recherche en rayon',
    order: 'Passer la commande',
    orderQuestion: 'Commandez-moi Le Port tranquille.',
    orderIntro: 'Voici ce que je vais commander.',
    orderDone: 'Votre commande est passée.',
    book: 'Le Port tranquille',
    reply: 'Ceci est un aperçu, personne ne répond ici.',
  },
  ar: {
    title: 'اسأل المكتبة',
    intro: 'ماذا تود أن تقرأ؟',
    suggestions: ['رواية هادئة لرحلة قطار طويلة', 'هدية لطفل في العاشرة'],
    question: 'رواية هادئة لرحلة قطار طويلة؟',
    answer: 'لدينا ثلاث روايات هادئة تقل عن 300 صفحة. **المرفأ الهادئ** هي الأقصر، وعدد صفحاتها 180، و',
    search: 'البحث في الرفوف',
    order: 'إرسال الطلب',
    orderQuestion: 'اطلب لي المرفأ الهادئ.',
    orderIntro: 'هذا ما سأطلبه.',
    orderDone: 'تم إرسال طلبك.',
    book: 'المرفأ الهادئ',
    reply: 'هذه معاينة، ولا أحد يجيب هنا.',
  },
  he: {
    title: 'שאלו את חנות הספרים',
    intro: 'מה מתחשק לכם לקרוא?',
    suggestions: ['רומן רגוע לנסיעה ארוכה ברכבת', 'מתנה לילד בן עשר'],
    question: 'רומן רגוע לנסיעה ארוכה ברכבת?',
    answer: 'יש במלאי שלושה רומנים רגועים עם פחות מ-300 עמודים. **הנמל השקט** הוא הקצר ביותר, 180 עמודים, ו',
    search: 'חיפוש במדפים',
    order: 'ביצוע ההזמנה',
    orderQuestion: 'הזמינו לי את הנמל השקט.',
    orderIntro: 'זה מה שאזמין.',
    orderDone: 'ההזמנה בוצעה.',
    book: 'הנמל השקט',
    reply: 'זו תצוגה מקדימה, ואף אחד לא עונה כאן.',
  },
  zh: {
    title: '问问书店',
    intro: '您想读点什么？',
    suggestions: ['适合长途火车的安静小说', '送给十岁孩子的礼物'],
    question: '有适合长途火车的安静小说吗？',
    answer: '有三本 300 页以内的安静小说有货。**《宁静的港湾》**最短，共 180 页，',
    search: '正在查找书架',
    order: '提交订单',
    orderQuestion: '帮我订《宁静的港湾》。',
    orderIntro: '我将订购以下内容。',
    orderDone: '订单已提交。',
    book: '《宁静的港湾》',
    reply: '这是预览，这里没有人回答。',
  },
};
