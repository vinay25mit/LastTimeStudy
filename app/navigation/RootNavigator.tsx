import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "./types";
import LoginScreen from "../views/screens/LoginScreen";
import ClassStreamScreen from "../views/screens/ClassStreamScreen";
import ChapterListScreen from "../views/screens/ChapterListScreen";
import ChapterDetailScreen from "../views/screens/ChapterDetailScreen";
import ChatBotScreen from "../views/screens/ChatBotScreen";
import { useAuth } from "../state/AuthContext";
import DashboardScreen from "../views/screens/DashboardScreen";
import SubjectsScreen from "../views/screens/SubjectsScreen"
const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator>
      {!user ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="ClassStream"
            component={ClassStreamScreen}
            options={{ title: "Choose Class & Stream" }}
          />
          <Stack.Screen
            name="Subjects"
            component={SubjectsScreen}
            options={{ title: "Subjects" }}
          />
          <Stack.Screen
            name="ChapterList"
            component={ChapterListScreen}
            options={({ route }) => ({ title: route.params.subjectName })}
          />
          <Stack.Screen
            name="ChapterDetail"
            component={ChapterDetailScreen}
            options={({ route }) => ({ title: route.params.chapterName })}
          />
          <Stack.Screen
            name="ChatBot"
            component={ChatBotScreen}
            options={{ title: "Ask the Bot" }}
          />
          <Stack.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ title: "Dashboard" }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default RootNavigator;
