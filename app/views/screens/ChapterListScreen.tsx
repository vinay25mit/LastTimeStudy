import React, { useEffect, useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { theme } from "../../utils/theme";
import { ContentController } from "../../controllers/ContentController";
import type { Chapter } from "../../models/Content";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RootStackParamList } from "../../navigation/types";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

export default function ChapterListScreen() {
  const route = useRoute<any>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [chapters, setChapters] = useState<Chapter[]>([]);

  useEffect(() => {
    (async () => {
      const data = await ContentController.getChapters(route.params.subjectId);
      setChapters(data);
    })();
  }, [route.params.subjectId]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
      contentContainerStyle={{ padding: theme.spacing(2) }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: theme.spacing(1),
        }}
      >
        <Text
          style={{ color: theme.colors.text, fontSize: 20, fontWeight: "700" }}
        >
          Chapters
        </Text>
        <Pressable
          onPress={() =>
            nav.navigate("ChatBot", {
              context: String(route.params.subjectId),
            })
          }
        >
          <Text style={{ color: theme.colors.primaryAlt }}>Ask Bot</Text>
        </Pressable>
      </View>
      {chapters.map((c) => (
        <Pressable
          key={c.id}
          onPress={() =>
            nav.navigate("ChapterDetail", {
              chapterId: Number(c.id),
              chapterName: c.name,
            })
          }
          style={({ pressed }) => ({
            backgroundColor: theme.colors.card,
            padding: theme.spacing(1.5),
            borderRadius: theme.radius,
            borderWidth: 1,
            borderColor: theme.colors.border,
            marginBottom: theme.spacing(1),
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <Text style={{ color: theme.colors.text, fontWeight: "600" }}>
            {c.name}
          </Text>
        </Pressable>
      ))}
      {chapters.length === 0 && (
        <Text style={{ color: theme.colors.muted }}>No chapters found.</Text>
      )}
    </ScrollView>
  );
}
