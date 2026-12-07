export type Gender = 'nam' | 'nu';

export type HairStyle =
  | 'chom_dao'
  | 'ba_chom'
  | 'khan_dong'
  | 'non_la'
  | 'bim_hai_ben'
  | 'bui_hoa'
  | 'khan_mo_qua'
  | 'mai_ngo';

export type OutfitType = 'ao_ba_ba' | 'ao_tu_than' | 'ao_dai_ngu_than' | 'ao_yem';

export type AccessoryType = 'none' | 'quat_giay' | 'sao_truc' | 'canh_sen' | 'hat_dau' | 'canh_mai';

export interface FolkCharacter {
  id: string;
  name: string;
  gender: Gender;
  title: string;
  skinTone: string;
  hairStyle: HairStyle;
  outfitType: OutfitType;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  accessory: AccessoryType;
  smileVariant: 'wide' | 'cheer' | 'gentle';
}

const MALE_NAMES: Array<{ name: string; title: string }> = [
  { name: 'Trạng Tí', title: 'Cậu bé thông minh' },
  { name: 'Cu Tèo', title: 'Trùm bắt dế làng' },
  { name: 'Thằng Bờm', title: 'Fan quạt mo nan' },
  { name: 'Chú Cuội', title: 'Em bé gốc đa' },
  { name: 'Bé Sửu', title: 'Cậu bé chăn trâu' },
  { name: 'Thằng Dần', title: 'Cao thủ rải đậu' },
  { name: 'Bé Mít', title: 'Cậu nhóc hiền lành' },
  { name: 'Cu Khoai', title: 'Bạn thân đầu ngõ' },
  { name: 'Bé Đậu', title: 'Nhanh trí sân đình' },
  { name: 'Bé Cóc', title: 'Cậu bé hay cười' },
  { name: 'Thằng Rơm', title: 'Thích thả diều sáo' },
  { name: 'Bé Dế', title: 'Nhỏ mà có võ' },
  { name: 'Bé Nghé', title: 'Chăn trâu thổi sáo' },
  { name: 'Cu Cò', title: 'Hay đi câu cá' },
  { name: 'Bé Chuột', title: 'Lém lỉnh nhất xóm' },
  { name: 'Cu Mực', title: 'Học trò thầy đồ' },
  { name: 'Thằng Đốm', title: 'Vua nhảy lò cò' },
  { name: 'Bé Nhí', title: 'Em út xóm tre' },
  { name: 'Cu Bắp', title: 'Khéo tay hay đếm' },
  { name: 'Bé Súng', title: 'Thích hái hoa ao' },
  { name: 'Thằng Tí', title: 'Mưu trí vô song' },
  { name: 'Bé Sáo', title: 'Thổi sáo trúc hay' },
  { name: 'Cu Tủn', title: 'Bé ngoan xóm hạ' },
  { name: 'Bé Đẹt', title: 'Nhanh nhẹn số một' },
  { name: 'Bé Gióng', title: 'Khỏe nhất lũy tre' },
];

const FEMALE_NAMES: Array<{ name: string; title: string }> = [
  { name: 'Cô Tấm', title: 'Hiền thảo đảm đang' },
  { name: 'Cô Cám', title: 'Lém lỉnh tinh nghịch' },
  { name: 'Bé Mơ', title: 'Em gái má hồng' },
  { name: 'Bé Mận', title: 'Giỏi tính nhẩm nhanh' },
  { name: 'Bé Đào', title: 'Xinh xắn ngày xuân' },
  { name: 'Bé Mai', title: 'Cô bé áo vàng' },
  { name: 'Bé Lan', title: 'Nết na dịu dàng' },
  { name: 'Bé Cúc', title: 'Vui tươi rạng rỡ' },
  { name: 'Bé Trúc', title: 'Thanh mảnh duyên dáng' },
  { name: 'Bé Sen', title: 'Dịu dàng hương đồng' },
  { name: 'Bé Búp', title: 'Nhỏ nhắn đáng yêu' },
  { name: 'Bé Na', title: 'Mắt tròn xoe' },
  { name: 'Bé Ổi', title: 'Tinh anh sân làng' },
  { name: 'Bé Thị', title: 'Thơm thảo thật thà' },
  { name: 'Bé Hến', title: 'Hay hát đồng dao' },
  { name: 'Bé Bống', title: 'Khéo ăn khéo nói' },
  { name: 'Bé Nụ', title: 'Cười tươi như hoa' },
  { name: 'Bé Xuân', title: 'Rộn ràng tiếng cười' },
  { name: 'Bé Hạ', title: 'Năng động dưới nắng' },
  { name: 'Bé Thu', title: 'Nhẹ nhàng sâu sắc' },
  { name: 'Bé Đông', title: 'Ấm áp khăn len' },
  { name: 'Bé Liễu', title: 'Mềm mại thướt tha' },
  { name: 'Bé Gấm', title: 'Áo mới hội làng' },
  { name: 'Bé Lụa', title: 'Nết na thanh lịch' },
  { name: 'Bé Nhài', title: 'Thơm ngát vườn quê' },
];

const MALE_HAIRS: HairStyle[] = ['khan_dong', 'chom_dao', 'ba_chom', 'non_la', 'mai_ngo'];
const FEMALE_HAIRS: HairStyle[] = ['bim_hai_ben', 'khan_mo_qua', 'bui_hoa', 'non_la', 'mai_ngo'];

const MALE_OUTFITS: OutfitType[] = ['ao_dai_ngu_than', 'ao_ba_ba'];
const FEMALE_OUTFITS: OutfitType[] = ['ao_tu_than', 'ao_yem', 'ao_ba_ba', 'ao_dai_ngu_than'];

const DONG_HO_PALETTE = [
  { primary: '#1E3A5F', secondary: '#D99B26', bg: '#EFE3C8' }, // Indigo & Gold
  { primary: '#8C4A27', secondary: '#2E5A88', bg: '#F4E8CE' }, // Brown & Indigo
  { primary: '#B93829', secondary: '#F2C94C', bg: '#F6EBD4' }, // Vermilion & Diep Gold
  { primary: '#2F6B3B', secondary: '#D9822B', bg: '#ECF0DF' }, // Bamboo Green & Ochre
  { primary: '#C85A32', secondary: '#1F4E5F', bg: '#F7EAD2' }, // Terracotta & Teal
  { primary: '#6A3E2E', secondary: '#C83E2B', bg: '#F2E5CB' }, // Bark & Crimson
  { primary: '#2E5E4E', secondary: '#E5B242', bg: '#EAF0E4' }, // Jade & Gold
  { primary: '#9E2A2B', secondary: '#E09F3E', bg: '#F5E8D0' }, // Deep Red & Saffron
  { primary: '#3D5A80', secondary: '#EE6C4D', bg: '#EBF0F2' }, // Slate Blue & Coral
  { primary: '#B5651D', secondary: '#386641', bg: '#F4EBD9' }, // Amber & Leaf
];

const SKIN_TONES = ['#F3C69F', '#EDC095', '#E8B68B', '#F5CBA7', '#E4AE80'];
const ACCESSORIES: AccessoryType[] = ['none', 'quat_giay', 'sao_truc', 'canh_sen', 'hat_dau', 'canh_mai'];
const SMILES: Array<'wide' | 'cheer' | 'gentle'> = ['wide', 'cheer', 'gentle'];

export const FOLK_CHARACTERS: FolkCharacter[] = [
  ...MALE_NAMES.map((entry, idx): FolkCharacter => {
    const pal = DONG_HO_PALETTE[idx % DONG_HO_PALETTE.length];
    return {
      id: `nam-${idx + 1}`,
      name: entry.name,
      gender: 'nam',
      title: entry.title,
      skinTone: SKIN_TONES[idx % SKIN_TONES.length],
      hairStyle: idx === 0 ? 'khan_dong' : MALE_HAIRS[(idx * 3) % MALE_HAIRS.length],
      outfitType: idx === 0 ? 'ao_dai_ngu_than' : MALE_OUTFITS[idx % MALE_OUTFITS.length],
      primaryColor: idx === 0 ? '#233D63' : pal.primary,
      secondaryColor: idx === 0 ? '#D99B26' : pal.secondary,
      bgColor: pal.bg,
      accessory: idx === 0 ? 'quat_giay' : ACCESSORIES[(idx + 1) % ACCESSORIES.length],
      smileVariant: SMILES[idx % SMILES.length],
    };
  }),
  ...FEMALE_NAMES.map((entry, idx): FolkCharacter => {
    const pal = DONG_HO_PALETTE[(idx + 3) % DONG_HO_PALETTE.length];
    return {
      id: `nu-${idx + 1}`,
      name: entry.name,
      gender: 'nu',
      title: entry.title,
      skinTone: SKIN_TONES[(idx + 2) % SKIN_TONES.length],
      hairStyle: FEMALE_HAIRS[(idx * 2 + 1) % FEMALE_HAIRS.length],
      outfitType: FEMALE_OUTFITS[idx % FEMALE_OUTFITS.length],
      primaryColor: pal.primary,
      secondaryColor: pal.secondary,
      bgColor: pal.bg,
      accessory: ACCESSORIES[(idx + 3) % ACCESSORIES.length],
      smileVariant: SMILES[(idx + 1) % SMILES.length],
    };
  }),
];

export const DEFAULT_PLAYER_CHARACTER = FOLK_CHARACTERS[0]; // Trạng Quỳnh Tí
export const DEFAULT_SECOND_CHARACTER = FOLK_CHARACTERS[25]; // Cô Tấm

export function pickRandomCharacter(excludeId?: string, gender?: Gender): FolkCharacter {
  const pool = FOLK_CHARACTERS.filter(
    (c) => (!excludeId || c.id !== excludeId) && (!gender || c.gender === gender),
  );
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] || FOLK_CHARACTERS[0];
}
