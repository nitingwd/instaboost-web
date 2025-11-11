import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import axios from 'axios';
import * as Clipboard from 'expo-clipboard';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export default function CaptionScreen() {
  const [topic, setTopic] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [loading, setLoading] = useState(false);
  const [captionHistory, setCaptionHistory] = useState([]);
  const [template, setTemplate] = useState('default');
  const [image, setImage] = useState(null);

  const templates = [
    { label: 'Default', value: 'default' },
    { label: 'Motivational 💫', value: 'motivational' },
    { label: 'Travel 📸', value: 'travel' },
    { label: 'Product Promo 🛍️', value: 'promo' },
    { label: 'Event 🎉', value: 'event' },
  ];

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const saved = await AsyncStorage.getItem('captionHistory');
        if (saved) {
          setCaptionHistory(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Failed to load caption history:', error);
      }
    };
    loadHistory();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const generateCaption = async () => {
    if (topic.trim() === '') return;
    setLoading(true);
    try {
      const response = await axios.post('http://192.168.129.122:8000/generate-caption', {
        topic: topic,
        template: template,
      });
      const newCaption = response.data.caption;
      setCaption(newCaption);
      const updatedHistory = [newCaption, ...captionHistory];
      setCaptionHistory(updatedHistory);
      await AsyncStorage.setItem('captionHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error(error);
      setCaption('Error generating caption');
    }
    setLoading(false);
  };

  const generateHashtags = async () => {
    if (topic.trim() === '') return;
    setLoading(true);
    try {
      const response = await axios.post('http://192.168.129.122:8000/generate-hashtags', {
        topic: topic,
      });
      setHashtags(response.data.hashtags);
    } catch (error) {
      console.error(error);
      setHashtags('Error generating hashtags');
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    Clipboard.setString(caption);
  };

  const clearHistory = async () => {
    await AsyncStorage.removeItem('captionHistory');
    setCaptionHistory([]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Caption Generator</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter topic (e.g. sunset selfie)"
        value={topic}
        onChangeText={setTopic}
      />
      <Text style={styles.label}>Select Template:</Text>
      <Picker
        selectedValue={template}
        onValueChange={(itemValue) => setTemplate(itemValue)}
        style={styles.picker}
      >
        {templates.map((t) => (
          <Picker.Item key={t.value} label={t.label} value={t.value} />
        ))}
      </Picker>
      <Button title="Pick Image" onPress={pickImage} />
      {image && (
        <Image source={{ uri: image }} style={styles.imagePreview} />
      )}
      <Button title="Generate Caption" onPress={generateCaption} />
      <Button title="Generate Hashtags" onPress={generateHashtags} />
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
      ) : (
        <>
          {caption !== '' && (
            <View style={styles.captionBox}>
              <Text style={styles.caption}>{caption}</Text>
              <Button title="Copy Caption" onPress={copyToClipboard} />
            </View>
          )}
          {hashtags !== '' && (
            <View style={styles.hashtagBox}>
              <Text style={styles.hashtagTitle}>Suggested Hashtags:</Text>
              <Text style={styles.hashtagText}>{hashtags}</Text>
            </View>
          )}
        </>
      )}
      {captionHistory.length > 0 && (
        <View style={styles.history}>
          <Text style={styles.historyTitle}>Recent Captions:</Text>
          {captionHistory.slice(0, 5).map((item, index) => (
            <Text key={index} style={styles.historyItem}>• {item}</Text>
          ))}
          <Button title="Clear History" onPress={clearHistory} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    marginBottom: 20,
    fontFamily: 'Montserrat_700Bold',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 20,
    borderRadius: 5,
    fontFamily: 'Montserrat_400Regular',
  },
  label: {
    marginBottom: 5,
    fontSize: 16,
    fontFamily: 'Montserrat_400Regular',
  },
  picker: {
    marginBottom: 20,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    marginVertical: 15,
    borderRadius: 10,
  },
  captionBox: {
    marginTop: 20,
    marginBottom: 20,
  },
  caption: {
    fontSize: 18,
    fontFamily: 'Montserrat_400Regular',
    fontStyle: 'italic',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  hashtagBox: {
    marginBottom: 20,
  },
  hashtagTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    fontFamily: 'Montserrat_700Bold',
  },
  hashtagText: {
    fontSize: 14,
    color: '#555',
    fontFamily: 'Montserrat_400Regular',
  },
  history: {
    marginTop: 30,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    fontFamily: 'Montserrat_700Bold',
  },
  historyItem: {
    fontSize: 14,
    marginBottom: 5,
    fontFamily: 'Montserrat_400Regular',
  },
});
