
import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Share, Image, Alert, Platform } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Note {
  id: string;
  title: string;
  content: string;
}

// Type guard to check if an object is a valid Note
const isNote = (obj: any): obj is Note => {
  return obj && typeof obj.id === 'string' && typeof obj.title === 'string' && typeof obj.content === 'string';
};

// Type guard to check if an array is a valid Note[]
const isNoteArray = (arr: any): arr is Note[] => {
  return Array.isArray(arr) && arr.every(isNote);
};

export default function Index() {
  const [notes, setNotes] = useState<Note[]>([]);

  const loadNotes = async () => {
    try {
      const existingNotes = await AsyncStorage.getItem('notes');
      if (existingNotes) {
        const parsedNotes = JSON.parse(existingNotes);
        if (isNoteArray(parsedNotes)) {
          setNotes(parsedNotes);
        } else {
          // Data is malformed, so treat as no notes
          setNotes([]);
        }
      } else {
        setNotes([]);
      }
    } catch (error) {
      console.error(error);
      setNotes([]); // Reset notes on error
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const onShare = async (note: Note) => {
    if (Platform.OS === 'web') {
      alert('Sharing is not supported on the web.');
      return;
    }
    try {
      await Share.share({
        message: `${note.title}\n\n${note.content}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const deleteNote = async (id: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: async () => {
            try {
              const existingNotes = await AsyncStorage.getItem('notes');
              let notes: Note[] = [];
              if (existingNotes) {
                const parsedNotes = JSON.parse(existingNotes);
                if (isNoteArray(parsedNotes)) {
                  notes = parsedNotes;
                }
              }
              notes = notes.filter((note: Note) => note.id !== id);
              await AsyncStorage.setItem('notes', JSON.stringify(notes));
              loadNotes();
            } catch (error) {
              console.error(error);
              Alert.alert('Error', 'Failed to delete note.');
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  const renderItem = ({ item }: { item: Note }) => (
    <View style={styles.noteContainer}>
      <Text style={styles.noteTitle}>{item.title}</Text>
      <Text style={styles.noteContent}>{item.content}</Text>
      <View style={styles.noteActions}>
        <TouchableOpacity onPress={() => onShare(item)} style={styles.actionButton}>
          <Feather name="share-2" size={24} color="#000" />
        </TouchableOpacity>
        <Link href={`/note/${item.id}`} style={styles.actionButton}>
          <Feather name="edit" size={24} color="#000" />
        </Link>
        <TouchableOpacity onPress={() => deleteNote(item.id)} style={styles.actionButton}>
          <Feather name="trash-2" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={['#023E8A', '#0077B6', '#0096C7', '#00B4D8', '#48CAE4', '#90E0EF', '#ADE8F4', '#CAF0F8']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Image source={require('../assets/images/logo.png')} style={styles.logo} resizeMode='contain' />
      </View>
      {notes.length === 0 ? (
        <View style={styles.emptyNotesContainer}>
          <Text style={styles.emptyNotesText}>Please add new note</Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}
      <Link href="/note/new" style={styles.addButton}>
        <Feather name="plus" size={32} color="#000" />
      </Link>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#000',
  },
  listContent: {
    padding: 16,
  },
  noteContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  noteContent: {
    fontSize: 16,
    color: '#000',
    marginTop: 8,
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  actionButton: {
    marginLeft: 16,
  },
  addButton: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    backgroundColor: '#0077B6',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  emptyNotesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyNotesText: {
    fontSize: 18,
    color: '#000',
  },
});
