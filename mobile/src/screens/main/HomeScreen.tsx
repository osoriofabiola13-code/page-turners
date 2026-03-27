import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';
import { Meeting, BookClub } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { MainTabsParamList } from '../../navigation/MainTabs';

type HomeNavigationProp = BottomTabNavigationProp<MainTabsParamList, 'Home'>;

const HomeScreen = () => {
  const { user } = useAuth();
  const navigation = useNavigation<HomeNavigationProp>();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [myClubs, setMyClubs] = useState<BookClub[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [meetingsRes, clubsRes] = await Promise.all([
        apiClient.get('/meetings/'),
        apiClient.get('/clubs/'),
      ]);

      const upcomingMeetings: Meeting[] = meetingsRes.data
        .filter((m: Meeting) => new Date(m.scheduled_at) >= new Date())
        .slice(0, 3);
      setMeetings(upcomingMeetings);

      const userClubs: BookClub[] = clubsRes.data.filter(
        (club: BookClub) => club.members_count > 0
      );
      setMyClubs(userClubs.slice(0, 3));
    } catch (err) {
      Alert.alert('Error', 'Failed to load home data.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6B4EFF']} />}
    >
      <View style={styles.welcomeSection}>
        <Text style={styles.greeting}>Hello, {user?.username}! 👋</Text>
        <Text style={styles.subGreeting}>Ready to dive into a great book?</Text>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Discover')}
        >
          <Text style={styles.actionIcon}>🔍</Text>
          <Text style={styles.actionLabel}>Browse Clubs</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonSecondary]}
          onPress={() => navigation.navigate('MyClubs')}
        >
          <Text style={styles.actionIcon}>➕</Text>
          <Text style={styles.actionLabel}>Create Club</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Meetings</Text>
        {meetings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>No upcoming meetings.</Text>
            <Text style={styles.emptySubText}>Join a club to see scheduled meetings.</Text>
          </View>
        ) : (
          meetings.map((meeting) => (
            <View key={meeting.id} style={styles.meetingCard}>
              <View style={styles.meetingHeader}>
                <Text style={styles.meetingTitle}>{meeting.title}</Text>
                {meeting.is_virtual && (
                  <View style={styles.virtualBadge}>
                    <Text style={styles.virtualBadgeText}>Virtual</Text>
                  </View>
                )}
              </View>
              <Text style={styles.meetingDate}>{formatDate(meeting.scheduled_at)}</Text>
              {meeting.location ? (
                <Text style={styles.meetingLocation}>📍 {meeting.location}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Currently Reading</Text>
        {myClubs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>Not reading anything yet.</Text>
            <Text style={styles.emptySubText}>Join a book club to get started.</Text>
          </View>
        ) : (
          myClubs
            .filter((club) => club.current_book)
            .map((club) => (
              <View key={club.id} style={styles.bookCard}>
                <View style={styles.bookCover}>
                  <Text style={styles.bookCoverIcon}>📖</Text>
                </View>
                <View style={styles.bookInfo}>
                  <Text style={styles.bookTitle}>{club.current_book!.title}</Text>
                  <Text style={styles.bookAuthor}>by {club.current_book!.author}</Text>
                  <Text style={styles.bookClubName}>In: {club.name}</Text>
                </View>
              </View>
            ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  welcomeSection: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  subGreeting: {
    fontSize: 15,
    color: '#666666',
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#6B4EFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: '#FF7043',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  emptySubText: {
    fontSize: 13,
    color: '#9E9E9E',
    marginTop: 4,
  },
  meetingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  meetingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  meetingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
  },
  virtualBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  virtualBadgeText: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
  },
  meetingDate: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '500',
  },
  meetingLocation: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },
  bookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  bookCover: {
    width: 52,
    height: 72,
    backgroundColor: '#F5F3FF',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  bookCoverIcon: {
    fontSize: 28,
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  bookClubName: {
    fontSize: 12,
    color: '#6B4EFF',
    marginTop: 4,
    fontWeight: '500',
  },
});

export default HomeScreen;
