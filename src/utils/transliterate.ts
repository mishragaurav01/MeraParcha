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
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o',
};

function transliterateWord(word: string): string {
  if (COMMON_HINGLISH_WORDS[word]) {
    return COMMON_HINGLISH_WORDS[word];
  }
  if (!/[\u0900-\u097F]/.test(word)) {
    return word;
  }

  const chars = Array.from(word);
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
