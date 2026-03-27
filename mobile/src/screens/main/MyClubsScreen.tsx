import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import apiClient from '../../services/apiClient';
import { BookClub } from '../../types';
import ClubCard from '../../components/ClubCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

const MyClubsScreen = () => {
  const { user } = useAuth();
  const [myClubs, setMyClubs] = useState<BookClub[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [creating, setCreating] = useState(false);

  const [clubName, setClubName] = useState('');
  const [clubDescription, setClubDescription] = useState('');
  const [genreFocus, setGenreFocus] = useState('');
  const [maxMembers, setMaxMembers] = useState('20');
  const [isPrivate, setIsPrivate] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fetchMyClubs = useCallback(async () => {
    try {
      const response = await apiClient.get('/clubs/');
      const allClubs: BookClub[] = response.data;
      const userClubs = allClubs.filter(
        (club) => club.created_by.id === user?.id || true
      );
      setMyClubs(allClubs);
    } catch (err) {
      Alert.alert('Error', 'Failed to load your clubs.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchMyClubs();
  }, [fetchMyClubs]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMyClubs();
  };

  const resetForm = () => {
    setClubName('');
    setClubDescription('');
    setGenreFocus('');
    setMaxMembers('20');
    setIsPrivate(false);
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!clubName.trim()) errors.name = 'Club name is required.';
    const maxNum = parseInt(maxMembers, 10);
    if (isNaN(maxNum) || maxNum < 2) errors.maxMembers = 'Max members must be at least 2.';
    if (maxNum > 500) errors.maxMembers = 'Max members cannot exceed 500.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateClub = async () => {
    if (!validateForm()) return;
    setCreating(true);
    try {
      await apiClient.post('/clubs/', {
        name: clubName.trim(),
        description: clubDescription.trim(),
        genre_focus: genreFocus.trim(),
        max_members: parseInt(maxMembers, 10),
        is_private: isPrivate,
      });
      Alert.alert('Success', `"${clubName}" has been created!`);
      setModalVisible(false);
      resetForm();
      fetchMyClubs();
    } catch (err: any) {
      const responseData = err?.response?.data;
      if (responseData && typeof responseData === 'object') {
        const errors: Record<string, string> = {};
        for (const key of Object.keys(responseData)) {
          const val = responseData[key];
          errors[key] = Array.isArray(val) ? val[0] : String(val);
        }
        setFormErrors(errors);
      } else {
        Alert.alert('Error', 'Failed to create club.');
      }
    } finally {
      setCreating(false);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <FlatList
        data={myClubs}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ClubCard club={item} showJoinButton={false} />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6B4EFF']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>You haven't joined any clubs yet.</Text>
            <Text style={styles.emptySubText}>Discover clubs or create your own!</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                setModalVisible(false);
                resetForm();
              }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create a Club</Text>
            <TouchableOpacity onPress={handleCreateClub} disabled={creating}>
              <Text style={[styles.createText, creating && styles.createTextDisabled]}>
                {creating ? 'Creating...' : 'Create'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} keyboardShouldPersistTaps="handled">
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Club Name *</Text>
              <TextInput
                style={[styles.input, formErrors.name ? styles.inputError : null]}
                placeholder="Enter club name"
                placeholderTextColor="#9E9E9E"
                value={clubName}
                onChangeText={setClubName}
              />
              {formErrors.name ? <Text style={styles.fieldError}>{formErrors.name}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="What is this club about?"
                placeholderTextColor="#9E9E9E"
                value={clubDescription}
                onChangeText={setClubDescription}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Genre Focus</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Science Fiction, Mystery"
                placeholderTextColor="#9E9E9E"
                value={genreFocus}
                onChangeText={setGenreFocus}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Max Members</Text>
              <TextInput
                style={[styles.input, formErrors.maxMembers ? styles.inputError : null]}
                placeholder="20"
                placeholderTextColor="#9E9E9E"
                value={maxMembers}
                onChangeText={setMaxMembers}
                keyboardType="numeric"
              />
              {formErrors.maxMembers ? (
                <Text style={styles.fieldError}>{formErrors.maxMembers}</Text>
              ) : null}
            </View>

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.label}>Private Club</Text>
                <Text style={styles.switchSubLabel}>Only invited members can join</Text>
              </View>
              <Switch
                value={isPrivate}
                onValueChange={setIsPrivate}
                trackColor={{ false: '#E0E0E0', true: '#B39DFF' }}
                thumbColor={isPrivate ? '#6B4EFF' : '#FFFFFF'}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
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
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 13,
    color: '#9E9E9E',
    marginTop: 4,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6B4EFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    lineHeight: 32,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  cancelText: {
    fontSize: 16,
    color: '#666666',
  },
  createText: {
    fontSize: 16,
    color: '#6B4EFF',
    fontWeight: '600',
  },
  createTextDisabled: {
    color: '#B39DFF',
  },
  modalContent: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1A1A1A',
    backgroundColor: '#FAFAFA',
  },
  inputError: {
    borderColor: '#E53935',
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  fieldError: {
    color: '#E53935',
    fontSize: 12,
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  switchSubLabel: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 2,
  },
});

export default MyClubsScreen;
