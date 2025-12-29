
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Note {
  id: string;
  title: string;
  content: string;
}

export default function EditNote() {
  const router = useRouter();
  const { id: idParam } = useLocalSearchParams();
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    const loadNote = async () => {
      if (!id || typeof id !== 'string') {
        Alert.alert('Error', 'Invalid note ID.');
        router.back();
        return;
      }
      try {
        const existingNotes = await AsyncStorage.getItem('notes');
        const notes: Note[] = existingNotes ? JSON.parse(existingNotes) : [];
        const noteToEdit = notes.find((note) => note.id === id);
        if (noteToEdit) {
          setTitle(noteToEdit.title);
          setContent(noteToEdit.content);
        } else {
          Alert.alert('Error', 'Note not found.');
          router.back();
        }
      } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to load note.');
      }
    };
    loadNote();
  }, [id, router]);

  const saveNote = async () => {
    if (title.trim() === '' || content.trim() === '') {
      Alert.alert('Error', 'Please enter a title and content for your note.');
      return;
    }
    if (!id || typeof id !== 'string') {
        Alert.alert('Error', 'Invalid note ID.');
        router.back();
        return;
      }

    try {
      const existingNotes = await AsyncStorage.getItem('notes');
      let notes: Note[] = existingNotes ? JSON.parse(existingNotes) : [];
      notes = notes.map((note) =>
        note.id === id ? { ...note, title, content } : note
      );
      await AsyncStorage.setItem('notes', JSON.stringify(notes));
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save note.');
    }
  };

  return (
    <LinearGradient
      colors={['#023E8A', '#0077B6', '#0096C7', '#00B4D8', '#48CAE4', '#90E0EF', '#ADE8F4', '#CAF0F8']}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Note</Text>
        <TouchableOpacity onPress={saveNote}>
          <Feather name="save" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.titleInput}
        placeholder="Title"
        placeholderTextColor="#ccc"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.contentInput}
        placeholder="Content"
        placeholderTextColor="#ccc"
        multiline
        value={content}
        onChangeText={setContent}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  titleInput: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.5)',
  },
  contentInput: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
    padding: 16,
    textAlignVertical: 'top',
  },
});
