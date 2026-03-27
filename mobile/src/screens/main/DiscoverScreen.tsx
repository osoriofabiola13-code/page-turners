import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import apiClient from '../../services/apiClient';
import { BookClub } from '../../types';
import ClubCard from '../../components/ClubCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const DiscoverScreen = () => {
  const [clubs, setClubs] = useState<BookClub[]>([]);
  const [filteredClubs, setFilteredClubs] = useState<BookClub[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [joiningClubId, setJoiningClubId] = useState<number | null>(null);

  const fetchClubs = useCallback(async () => {
    try {
      const response = await apiClient.get('/clubs/');
      setClubs(response.data);
      setFilteredClubs(response.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load clubs.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchClubs();
  }, [fetchClubs]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredClubs(clubs);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = clubs.filter(
      (club) =>
        club.name.toLowerCase().includes(query) ||
        club.genre_focus.toLowerCase().includes(query) ||
        club.description.toLowerCase().includes(query)
    );
    setFilteredClubs(filtered);
  }, [searchQuery, clubs]);

  const handleJoin = async (clubId: number) => {
    setJoiningClubId(clubId);
    try {
      await apiClient.post(`/clubs/${clubId}/join/`);
      Alert.alert('Success', 'You have joined the club!');
      fetchClubs();
    } catch (err: any) {
      const message = err?.response?.data?.detail || 'Failed to join the club.';
      Alert.alert('Error', message);
    } finally {
      setJoiningClubId(null);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchClubs();
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search clubs by name or genre..."
          placeholderTextColor="#9E9E9E"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      <FlatList
        data={filteredClubs}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ClubCard
            club={item}
            onJoin={() => handleJoin(item.id)}
            isJoining={joiningClubId === item.id}
            showJoinButton
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6B4EFF']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No clubs match your search.' : 'No public clubs available yet.'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchInput: {
    backgroundColor: '#F5F3FF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A1A1A',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
});

export default DiscoverScreen;
