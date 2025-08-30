import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/app/navigation/types";

interface Subject {
  id: string | number;
  name: string;
  classId: string | number;
  streamId?: string | number;
}

interface SubjectTileProps {
  subject: Subject;
}

const SubjectTile: React.FC<SubjectTileProps> = ({ subject }) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handlePress = () => {
    navigation.navigate("ChapterList", {
      subjectId: typeof subject.id === "string" ? parseInt(subject.id, 10) : subject.id,
      subjectName: subject.name,
    });
  };

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Text style={styles.name}>{subject.name}</Text>
      <Text style={styles.meta}>Class {subject.classId}</Text>
      {subject.streamId && (
        <Text style={styles.meta}>Stream {subject.streamId}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2c3e50",
    marginBottom: 8,
  },
  meta: {
    fontSize: 12,
    color: "#7f8c8d",
  },
});

export default SubjectTile;
