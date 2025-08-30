import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

interface Question {
  text: string;
  solution: string;
}

interface QuestionDetailScreenProps {
  route: {
    params: {
      question: Question;
    };
  };
  navigation: any;
}

const QuestionDetailScreen: React.FC<QuestionDetailScreenProps> = ({ route, navigation }) => {
  const { question } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{question.text}</Text>
      <Text style={styles.solution}>💡 {question.solution}</Text>

      <View style={styles.chatbot}>
        <Text style={styles.chatbotText}>🤖 Chatbot Placeholder</Text>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => navigation.navigate("ChatBot", { context: question.text })}
        >
          <Text style={styles.chatButtonText}>Ask the Chatbot</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  solution: { fontSize: 16, marginBottom: 20, color: "#2c3e50" },
  chatbot: {
    marginTop: 20,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#f0f4ff",
    alignItems: "center",
  },
  chatbotText: { fontSize: 16, marginBottom: 10, color: "#555" },
  chatButton: {
    backgroundColor: "#4a90e2",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  chatButtonText: { color: "#fff", fontWeight: "bold" },
});

export default QuestionDetailScreen;
