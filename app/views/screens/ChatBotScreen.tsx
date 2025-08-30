import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { theme } from "../../utils/theme";
import { BotController } from "../../controllers/BotController";
import { useRoute } from "@react-navigation/native";

interface Message {
  role: "user" | "bot";
  text: string;
}

export default function ChatBotScreen() {
  const route = useRoute<any>();
  const [input, setInput] = useState("Explain displacement vs distance");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const answer = await BotController.askBot(
        userMsg.text,
        route.params?.context
      );
      setMessages((prev) => [...prev, { role: "bot", text: answer }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: theme.spacing(2) }}
      >
        {messages.map((m, idx) => (
          <View
            key={idx}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              backgroundColor:
                m.role === "user" ? theme.colors.primary : theme.colors.card,
              padding: theme.spacing(1.5),
              borderRadius: theme.radius,
              marginBottom: theme.spacing(1),
              maxWidth: "85%",
            }}
          >
            <Text
              style={{ color: m.role === "user" ? "white" : theme.colors.text }}
            >
              {m.text}
            </Text>
          </View>
        ))}
        {messages.length === 0 && (
          <Text style={{ color: theme.colors.muted }}>
            Ask anything about the chapter or subject. Your context is used if
            provided.
          </Text>
        )}
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          gap: theme.spacing(1),
          padding: theme.spacing(2),
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
        }}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Type your question…"
          placeholderTextColor={theme.colors.muted}
          style={{
            flex: 1,
            backgroundColor: theme.colors.card,
            color: theme.colors.text,
            padding: theme.spacing(1.5),
            borderRadius: theme.radius,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        />
        <Pressable
          onPress={send}
          style={({ pressed }) => ({
            backgroundColor: theme.colors.primary,
            padding: theme.spacing(1.5),
            borderRadius: theme.radius,
            opacity: pressed ? 0.9 : 1,
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>
            {loading ? "…" : "Send"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
