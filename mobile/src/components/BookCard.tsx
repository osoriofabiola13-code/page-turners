import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Book } from '../types';

interface BookCardProps {
  book: Book;
  rating?: number;
  onPress?: () => void;
}

const BookCard = ({ book, rating, onPress }: BookCardProps) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Text key={i} style={styles.star}>
        {i < rating ? '★' : '☆'}
      </Text>
    ));
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
    >
      <View style={styles.coverPlaceholder}>
        <Text style={styles.coverIcon}>📗</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          by {book.author}
        </Text>

        {book.genre ? (
          <View style={styles.genreTag}>
            <Text style={styles.genreTagText}>{book.genre}</Text>
          </View>
        ) : null}

        {book.published_year ? (
          <Text style={styles.year}>{book.published_year}</Text>
        ) : null}

        {rating !== undefined && (
          <View style={styles.ratingRow}>{renderStars(rating)}</View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  coverPlaceholder: {
    width: 56,
    height: 80,
    backgroundColor: '#F5F3FF',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  coverIcon: {
    fontSize: 28,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  author: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 6,
  },
  genreTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5F3FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#D1C4FF',
    marginBottom: 4,
  },
  genreTagText: {
    fontSize: 11,
    color: '#6B4EFF',
    fontWeight: '500',
  },
  year: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  ratingRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  star: {
    fontSize: 16,
    color: '#FFB300',
  },
});

export default BookCard;
