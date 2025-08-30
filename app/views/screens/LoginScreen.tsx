import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../../state/AuthContext";
import { isEmail } from "../../utils/validators";
import { theme } from "../../utils/theme";

const Input = (props: any) => (
  <TextInput
    {...props}
    placeholderTextColor={theme.colors.muted}
    style={{
      backgroundColor: theme.colors.card,
      color: theme.colors.text,
      padding: theme.spacing(1.5),
      marginBottom: theme.spacing(1.5),
      borderRadius: theme.radius,
      borderWidth: 1,
      borderColor: theme.colors.border,
    }}
  />
);

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("asha@demo.com");
  const [password, setPassword] = useState("password");

  const onSubmit = async () => {
    console.log("Logging in with", email, password);
    if (!isEmail(email)) return Alert.alert("Invalid email");
    try {
      await login(email, password);
    } catch (e: any) {
      Alert.alert("Login failed", e.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
    >
      <View
        style={{ flex: 1, justifyContent: "center", padding: theme.spacing(2) }}
      >
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 28,
            fontWeight: "800",
            marginBottom: theme.spacing(2),
          }}
        >
          Welcome 👋
        </Text>
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Input
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
        />
        <Pressable
          onPress={onSubmit}
          style={({ pressed }) => ({
            backgroundColor: theme.colors.primary,
            padding: theme.spacing(1.75),
            borderRadius: theme.radius,
            opacity: pressed ? 0.9 : 1,
            alignItems: "center",
          })}
        >
          <Text style={{ color: "white", fontWeight: "700" }}>Login</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
