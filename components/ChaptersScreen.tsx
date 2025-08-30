import React from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";

import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

type RootStackParamList = {
  ChaptersScreen: { subject: { name: string } };
  ChapterDetail: { chapter: { id: number; name: string; summary: string } };
};

type ChaptersScreenRouteProp = RouteProp<RootStackParamList, 'ChaptersScreen'>;
type ChaptersScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ChaptersScreen'>;

type Props = {
  route: ChaptersScreenRouteProp;
  navigation: ChaptersScreenNavigationProp;
};

const ChaptersScreen: React.FC<Props> = ({ route, navigation }) => {
  const { subject } = route.params;

  // Dummy chapters
  const chapters = Array.from({ length: 5 }).map((_, i) => ({
    id: i + 1,
    name: `Chapter ${i + 1}`,
    summary: `This is the summary of Chapter ${i + 1} for ${subject.name}.`
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chapters - {subject.name}</Text>
      <FlatList
        data={chapters}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("ChapterDetail", { chapter: item })}
          >
            <Text style={styles.name}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fefefe" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 12,
    borderRadius: 10,
    elevation: 2,
  },
  name: { fontSize: 16, fontWeight: "500" },
});

export default ChaptersScreen;
