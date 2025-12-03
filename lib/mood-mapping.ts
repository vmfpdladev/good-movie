// 무드와 키워드/장르 매핑

export interface MoodConfig {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  genreIds: number[];
  colorPalette: string[];
}

// TMDb 장르 ID 매핑
export const GENRE_IDS = {
  ACTION: 28,
  ADVENTURE: 12,
  ANIMATION: 16,
  COMEDY: 35,
  CRIME: 80,
  DOCUMENTARY: 99,
  DRAMA: 18,
  FAMILY: 10751,
  FANTASY: 14,
  HISTORY: 36,
  HORROR: 27,
  MUSIC: 10402,
  MYSTERY: 9648,
  ROMANCE: 10749,
  SCIENCE_FICTION: 878,
  TV_MOVIE: 10770,
  THRILLER: 53,
  WAR: 10752,
  WESTERN: 37,
};

export const MOODS: MoodConfig[] = [
  {
    id: 'peaceful-meditative',
    name: '고요하고 명상적인',
    description: '차분하고 사색적인 분위기의 영화',
    keywords: ['meditation', 'contemplation', 'quiet', 'serene', 'philosophical'],
    genreIds: [GENRE_IDS.DRAMA, GENRE_IDS.MYSTERY],
    colorPalette: ['#2C3E50', '#34495E', '#7F8C8D', '#95A5A6', '#ECF0F1'],
  },
  {
    id: 'tense-noir',
    name: '긴장감 넘치는 느와르',
    description: '어둡고 긴장감 있는 범죄 스릴러',
    keywords: ['noir', 'crime', 'thriller', 'dark', 'suspense'],
    genreIds: [GENRE_IDS.CRIME, GENRE_IDS.THRILLER, GENRE_IDS.MYSTERY],
    colorPalette: ['#1A1A1A', '#2C2C2C', '#4A4A4A', '#6B6B6B', '#8B8B8B'],
  },
  {
    id: 'warm-nostalgic',
    name: '따뜻하고 노스탤지어적인',
    description: '따뜻하고 향수를 불러일으키는 영화',
    keywords: ['nostalgia', 'warm', 'family', 'coming-of-age', 'heartwarming'],
    genreIds: [GENRE_IDS.DRAMA, GENRE_IDS.FAMILY, GENRE_IDS.COMEDY],
    colorPalette: ['#F39C12', '#E67E22', '#D35400', '#E8C547', '#F4D03F'],
  },
  {
    id: 'vibrant-primary',
    name: '강렬한 원색의',
    description: '밝고 생동감 넘치는 색감의 영화',
    keywords: ['colorful', 'vibrant', 'energetic', 'bright', 'lively'],
    genreIds: [GENRE_IDS.ACTION, GENRE_IDS.ADVENTURE, GENRE_IDS.COMEDY],
    colorPalette: ['#E74C3C', '#3498DB', '#2ECC71', '#F1C40F', '#9B59B6'],
  },
  {
    id: 'melancholic-blue',
    name: '멜랑꼴리한 블루',
    description: '우울하고 감성적인 분위기',
    keywords: ['melancholy', 'sad', 'emotional', 'dramatic', 'blue'],
    genreIds: [GENRE_IDS.DRAMA, GENRE_IDS.ROMANCE],
    colorPalette: ['#34495E', '#5D6D7E', '#85929E', '#AEB6BF', '#D5DBDB'],
  },
  {
    id: 'dark-horror',
    name: '어둡고 공포스러운',
    description: '공포와 스릴이 가득한 영화',
    keywords: ['horror', 'scary', 'dark', 'thriller', 'suspense'],
    genreIds: [GENRE_IDS.HORROR, GENRE_IDS.THRILLER],
    colorPalette: ['#000000', '#1C1C1C', '#2D2D2D', '#3D3D3D', '#4D4D4D'],
  },
  {
    id: 'sci-fi-futuristic',
    name: '미래지향적 SF',
    description: '미래적이고 기술적인 분위기',
    keywords: ['sci-fi', 'futuristic', 'technology', 'space', 'future'],
    genreIds: [GENRE_IDS.SCIENCE_FICTION, GENRE_IDS.ACTION],
    colorPalette: ['#1ABC9C', '#16A085', '#2ECC71', '#27AE60', '#3498DB'],
  },
  {
    id: 'romantic-pastel',
    name: '로맨틱한 파스텔',
    description: '부드럽고 로맨틱한 분위기',
    keywords: ['romance', 'love', 'sweet', 'romantic', 'heartwarming'],
    genreIds: [GENRE_IDS.ROMANCE, GENRE_IDS.COMEDY],
    colorPalette: ['#F8BBD0', '#F48FB1', '#F06292', '#EC407A', '#E91E63'],
  },
];

export function getMoodById(id: string): MoodConfig | undefined {
  return MOODS.find(mood => mood.id === id);
}

