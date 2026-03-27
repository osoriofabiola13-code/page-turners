export interface User {
  id: number;
  username: string;
  email: string;
  bio: string;
  profile_picture: string | null;
  favorite_genres: string;
  date_joined: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  description: string;
  cover_image: string | null;
  genre: string;
  published_year: number | null;
}

export interface BookClub {
  id: number;
  name: string;
  description: string;
  created_by: User;
  current_book: Book | null;
  is_private: boolean;
  max_members: number;
  genre_focus: string;
  members_count: number;
  created_at: string;
}

export interface Membership {
  user: User;
  club: BookClub;
  role: 'admin' | 'member';
  joined_at: string;
}

export interface Meeting {
  id: number;
  club: number;
  title: string;
  description: string;
  scheduled_at: string;
  location: string;
  is_virtual: boolean;
  meeting_link: string;
}

export interface BookReview {
  id: number;
  user: User;
  book: number;
  rating: 1 | 2 | 3 | 4 | 5;
  review_text: string;
  created_at: string;
}
