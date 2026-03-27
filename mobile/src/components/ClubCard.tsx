import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { BookClub } from '../types';

interface ClubCardProps {
  club: BookClub;
  onJoin?: () => void;
  isJoining?: boolean;
  showJoinButton?: boolean;
  onPress?: () => void;
}

const ClubCard = ({
  club,
  onJoin,
  isJoining = false,
  showJoinButton = true,
  onPress,
}: ClubCardProps) => {
  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength).trim() + '...';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.clubName}>{club.name}</Text>
          {club.is_private && (
            <View style={styles.privateBadge}>
              <Text style={styles.privateBadgeText}>Private</Text>
            </View>
          )}
        </View>
        {club.genre_focus ? (
          <View style={styles.genreTag}>
            <Text style={styles.genreTagText}>{club.genre_focus}</Text>
          </View>
        ) : null}
      </View>

      {club.description ? (
        <Text style={styles.description}>{truncate(club.description, 100)}</Text>
      ) : null}

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>👥</Text>
          <Text style={styles.metaText}>
            {club.members_count} / {club.max_members} members
          </Text>
        </View>

        {club.current_book && (
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>📖</Text>
            <Text style={styles.metaText} numberOfLines={1}>
              {club.current_book.title}
            </Text>
          </View>
        )}
      </View>

      {showJoinButton && (
        <TouchableOpacity
          style={[styles.joinButton, isJoining && styles.joinButtonDisabled]}
          onPress={onJoin}
          disabled={isJoining}
        >
          {isJoining ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.joinButtonText}>Join Club</Text>
          )}
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  clubName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1A1A1A',
    flex: 1,
    marginRight: 8,
  },
  privateBadge: {
    backgroundColor: '#FFF3E0',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  privateBadgeText: {
    fontSize: 11,
    color: '#E65100',
    fontWeight: '600',
  },
  genreTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5F3FF',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#D1C4FF',
  },
  genreTagText: {
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#555555',
    lineHeight: 20,
    marginBottom: 10,
  },
  meta: {
    gap: 4,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 14,
  },
  metaText: {
    fontSize: 13,
    color: '#666666',
    flex: 1,
  },
  joinButton: {
    backgroundColor: '#6B4EFF',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  joinButtonDisabled: {
    backgroundColor: '#B39DFF',
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ClubCard;
