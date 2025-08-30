// import React, { useEffect, useState } from "react";
// import { ScrollView, View, Text, Pressable } from "react-native";
// import { theme } from "../../utils/theme";
// import { ContentController } from "../../controllers/ContentController";
// import ChapterBullet from "../../../components/ChapterBullet";
// import type { Chapter } from "../../models/Content";
// import { useRoute, useNavigation } from "@react-navigation/native";
// import type { RootStackParamList } from "../../navigation/types";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// export default function ChapterDetailScreen() {
//   const route = useRoute<any>();
//   const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
//   const [chapter, setChapter] = useState<Chapter | null>(null);

//   useEffect(() => {
//     (async () => {
//       const data = await ContentController.getChapterDetail(
//         route.params.chapterId
//       );
//       setChapter(data);
//     })();
//   }, [route.params.chapterId]);

//   return (
//     <ScrollView
//       style={{ flex: 1, backgroundColor: theme.colors.bg }}
//       contentContainerStyle={{ padding: theme.spacing(2) }}
//     >
//       <View
//         style={{
//           flexDirection: "row",
//           justifyContent: "space-between",
//           alignItems: "center",
//           marginBottom: theme.spacing(1),
//         }}
//       >
//         <Text
//           style={{ color: theme.colors.text, fontSize: 20, fontWeight: "700" }}
//         >
//           Chapter Details
//         </Text>
//         <Pressable
//           onPress={() =>
//             nav.navigate("ChatBot", { context: String(route.params.chapterId) })
//           }
//         >
//           <Text style={{ color: theme.colors.primaryAlt }}>Ask Bot</Text>
//         </Pressable>
//       </View>
//       {!chapter ? (
//         <Text style={{ color: theme.colors.muted }}>Loading…</Text>
//       ) : (
//         <View
//           style={{
//             backgroundColor: theme.colors.card,
//             borderRadius: theme.radius,
//             padding: theme.spacing(2),
//             borderWidth: 1,
//             borderColor: theme.colors.border,
//           }}
//         >
//           <Text
//             style={{
//               color: theme.colors.text,
//               fontSize: 18,
//               fontWeight: "700",
//               marginBottom: theme.spacing(1),
//             }}
//           >
//             {chapter.name}
//           </Text>
//           {chapter.bullets.map((b, i) => (
//             <ChapterBullet key={i} text={b} index={i} />
//           ))}
//         </View>
//       )}
//     </ScrollView>
//   );
// }
import React from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";

interface Chapter {
  name: string;
  summary: string;
}

interface ChapterDetailScreenProps {
  route: {
    params: {
      chapter: Chapter;
    };
  };
  navigation: any;
}

const ChapterDetailScreen: React.FC<ChapterDetailScreenProps> = ({ route, navigation }) => {
  const { chapter } = route.params;

  const questions = Array.from({ length: 5 }).map((_, i) => ({
    id: i + 1,
    text: `Question ${i + 1} of ${chapter.name}`,
    solution: `Solution for Question ${i + 1}`
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{chapter.name}</Text>
      <Text style={styles.summary}>{chapter.summary}</Text>

      <Text style={styles.subtitle}>Questions</Text>
      <FlatList
        data={questions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("QuestionDetail", { question: item })}
          >
            <Text>{item.text}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  summary: { fontSize: 14, marginBottom: 16, color: "#555" },
  subtitle: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  card: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
});

export default ChapterDetailScreen;
