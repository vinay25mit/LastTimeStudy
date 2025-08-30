import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { api } from "@/app/api/api";
import SubjectTile from "@/components/SubjectTile";
// Update the import path below to the correct relative path if needed
import type { RootStackParamList } from "../../navigation/types"; // adjust import path if necessary

type DashboardRoute = RouteProp<
  { Dashboard: { classId: string; streamId: string | null } },
  "Dashboard"
>;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Dashboard">;

const DashboardScreen: React.FC = () => {
  const route = useRoute<DashboardRoute>();
  const navigation = useNavigation<NavigationProp>();
  const { classId, streamId } = route.params;

  const [subjects, setSubjects] = useState<any[]>([]);

  useEffect(() => {
    async function loadSubjects() {
      try {
        const data = await api.get("/subjects", { classId, streamId });
        console.log("Fetched subjects: ->", data);
        setSubjects(data);
      } catch (err) {
        console.error("Error fetching subjects:", err);
      }
    }
    loadSubjects();
  }, [classId, streamId]);

  const handleSubjectPress = (subject: any) => {
    navigation.navigate("ChapterList", {
      subjectId: subject.id,
      subjectName: subject.name,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Subjects</Text>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleSubjectPress(item)}>
            <SubjectTile subject={item} />
          </TouchableOpacity>
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f4f6fa",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    color: "#333",
  },
  row: {
    justifyContent: "flex-start",
    marginBottom: 16,
  },
});

export default DashboardScreen;
