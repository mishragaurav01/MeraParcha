const COMMON_HINGLISH_WORDS: Record<string, string> = {
  'चीनी': 'Cheeni',
  'शक्कर': 'Shakkar',
  'बादाम': 'Badam',
  'काजू': 'Kaju',
  'किशमिश': 'Kishmish',
  'आटा': 'Aata',
  'चावल': 'Chawal',
  'दाल': 'Daal',
  'अरहर': 'Arhar',
  'मूंग': 'Moong',
  'चना': 'Chana',
  'मसूर': 'Masoor',
  'उड़द': 'Urad',
  'चायपत्ती': 'Chaipatti',
  'चाय': 'Chai',
  'पत्ती': 'Patti',
  'सरसों': 'Sarson',
  'तेल': 'Tel',
  'रिफाइंड': 'Refined',
  'घी': 'Ghee',
  'दूध': 'Doodh',
  'दही': 'Dahi',
  'पनीर': 'Paneer',
  'मक्खन': 'Makhan',
  'नमक': 'Namak',
  'हल्दी': 'Haldi',
  'मिर्च': 'Mirch',
  'धनिया': 'Dhaniya',
  'जीरा': 'Jeera',
  'गरम': 'Garam',
  'मसाला': 'Masala',
  'साबुन': 'Sabun',
  'सर्फ': 'Surf',
  'डिटर्जेंट': 'Detergent',
  'शैंपू': 'Shampoo',
  'बिस्कुट': 'Biscuit',
  'मैगी': 'Maggi',
  'ब्रेड': 'Bread',
  'अंडा': 'Anda',
  'अंडे': 'Ande',
  'आलू': 'Aloo',
  'प्याज': 'Pyaz',
  'टमाटर': 'Tamatar',
  'बेसन': 'Besan',
  'सूजी': 'Sooji',
  'मैदा': 'Maida',
  'पोहा': 'Poha',
  'मखाना': 'Makhana',
  'मूंगफली': 'Moongfali',
  'गुड़': 'Gud',
  'शहद': 'Shahad',
  'कॉफी': 'Coffee',
  // Popular Indian FMCG / Kirana Brands & English Loanwords
  'फॉर्च्यून': 'Fortune',
  'फॉर्चून': 'Fortune',
  'फॉरच्यून': 'Fortune',
  'फोरच्यून': 'Fortune',
  'रिफ़ाइंड': 'Refined',
  'आशीर्वाद': 'Aashirvaad',
  'अमूल': 'Amul',
  'टाटा': 'Tata',
  'सम्पन्न': 'Sampann',
  'पतंजलि': 'Patanjali',
  'डाबर': 'Dabur',
  'हिमालय': 'Himalaya',
  'पार्ले': 'Parle',
  'ब्रिटानिया': 'Britannia',
  'गुड': 'Good',
  'डे': 'Day',
  'मैरी': 'Marie',
  'बोरबॉन': 'Bourbon',
  'ओरियो': 'Oreo',
  'किसान': 'Kissan',
  'नेस्कैफे': 'Nescafe',
  'ब्रू': 'Bru',
  'ताज': 'Taj',
  'महल': 'Mahal',
  'रेड': 'Red',
  'लेबल': 'Label',
  'ताज़ा': 'Taaza',
  'लिप्टन': 'Lipton',
  'हॉर्लिक्स': 'Horlicks',
  'बॉर्नविटा': 'Bournvita',
  'कॉम्प्लान': 'Complan',
  'बूस्ट': 'Boost',
  'कोलगेट': 'Colgate',
  'पेप्सोडेंट': 'Pepsodent',
  'क्लोजअप': 'Closeup',
  'सेंसोडाइन': 'Sensodyne',
  'दंत': 'Dant',
  'कांति': 'Kanti',
  'डिटॉल': 'Dettol',
  'लाइफबॉय': 'Lifebuoy',
  'लक्स': 'Lux',
  'डव': 'Dove',
  'संतूर': 'Santoor',
  'पियर्स': 'Pears',
  'सिंथॉल': 'Cinthol',
  'एक्सेल': 'Excel',
  'टाइड': 'Tide',
  'एरियल': 'Ariel',
  'रिन': 'Rin',
  'व्हील': 'Wheel',
  'घड़ी': 'Ghadi',
  'विम': 'Vim',
  'हार्पिक': 'Harpic',
  'लाइजोल': 'Lizol',
  'क्लिनिक': 'Clinic',
  'प्लस': 'Plus',
  'सनसिल्क': 'Sunsilk',
  'पैंटीन': 'Pantene',
  'हेड': 'Head',
  'शोल्डर्स': 'Shoulders',
  'गार्नियर': 'Garnier',
  'पॉन्ड्स': 'Ponds',
  'वैसलीन': 'Vaseline',
  'निविया': 'Nivea',
  'बोरोप्लस': 'Boroplus',
  'विक्स': 'Vicks',
  'मूव': 'Moov',
  'इनो': 'Eno',
  'पेप्सी': 'Pepsi',
  'कोक': 'Coke',
  'स्प्राइट': 'Sprite',
  'माज़ा': 'Maaza',
  'फ्रूटी': 'Frooti',
  'बिसलेरी': 'Bisleri',
  'किन्ले': 'Kinley',
  'सोयाबीन': 'Soyabean',
  'गोल्ड': 'Gold',
  'लाइट': 'Lite',
  'फ्रेश': 'Fresh',
  'एक्टिव': 'Active',
  'स्पेशल': 'Special',
  'क्लासिक': 'Classic',
  'पाउडर': 'Powder',
  'क्रीम': 'Cream',
  'लोशन': 'Lotion',
  'चॉकलेट': 'Chocolate',
  'नूडल्स': 'Noodles',
  'सॉस': 'Sauce',
  'केचप': 'Ketchup',
  'जैम': 'Jam',
  'बटर': 'Butter',
  'चीज़': 'Cheese',
  'केक': 'Cake',
  'पेस्ट': 'Paste',
  'ब्रश': 'Brush',
  'ऑयल': 'Oil',
  'शुगर': 'Sugar',
  'राइस': 'Rice',
  'फ्लोर': 'Flour',
  'सोप': 'Soap',
};

const CONSONANTS: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
};

const VOWELS: Record<string, string> = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o',
};

const MATRAS: Record<string, string> = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'a',
};

function transliterateWord(word: string): string {
  if (COMMON_HINGLISH_WORDS[word]) {
    return COMMON_HINGLISH_WORDS[word];
  }
  if (!/[\u0900-\u097F]/.test(word)) {
    return word;
  }

  // Handle common English "-tion" / "-sion" endings written in Devanagari
  const normalizedWord = word.replace(/शन$/g, 'tion');

  const chars = Array.from(normalizedWord);
  let out = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Combine nukta if present (e.g. फ + ़ -> फ़)
    const combined = next === '़' ? ch + next : ch;
    if (next === '़') i++;

    if (VOWELS[combined]) {
      out += VOWELS[combined];
      continue;
    }

    if (CONSONANTS[combined]) {
      out += CONSONANTS[combined];
      const after = chars[i + 1];
      if (after === '्') {
        i++; // halant suppresses inherent 'a'
      } else if (after && MATRAS[after]) {
        out += MATRAS[after];
        i++;
      } else if (i < chars.length - 1 && after !== 'ं' && after !== 'ँ') {
        out += 'a';
      } else if (after === 'ं' || after === 'ँ') {
        out += 'a';
      }
      continue;
    }

    if (ch === 'ं' || ch === 'ँ') {
      out += 'n';
      continue;
    }

    if (MATRAS[ch]) {
      out += MATRAS[ch];
      continue;
    }

    out += ch;
  }

  return out.charAt(0).toUpperCase() + out.slice(1);
}

export function toHinglish(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map(transliterateWord)
    .join(' ');
}
