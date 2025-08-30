import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { AuthProvider } from "./state/AuthContext";
import RootNavigator from "./navigation/RootNavigator";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
      
          <RootNavigator />
        
      </AuthProvider>
    </SafeAreaProvider>
  );
}
