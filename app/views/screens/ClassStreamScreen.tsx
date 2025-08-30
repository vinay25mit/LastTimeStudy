import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Button } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { getAllClasses } from "@/app/controllers/classController";
import { api } from "@/app/services/api";
import { useNavigation } from "@react-navigation/native";

const ClassStreamSelectScreen: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [streams, setStreams] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");   // empty string, not null
  const [selectedStream, setSelectedStream] = useState<string>(""); // empty string, not null
  const [streamId, setStreamId] = useState<string | null>(null); // null or string

  const navigation = useNavigation<any>();

  useEffect(() => {
    async function loadClasses() {
      const data = await getAllClasses();
      setClasses(data);
    }
    loadClasses();
  }, []);

  useEffect(() => {
    async function loadStreams() {
      if (selectedClass === "11" || selectedClass === "12") {
        const data = await api.get("/streams", { classId: Number(selectedClass) ,streamId:Number(streamId)});
        setStreams(data);
      } else {
        setStreams([]);
        setSelectedStream(""); // reset to empty string
      }
    }
    if (selectedClass) loadStreams();
  }, [selectedClass]);

  const handleSubmit = () => {
  if (!selectedClass) return;

  let streamIdToPass: number | null = null;

  if (Number(selectedClass) >= 11) {
    // For class 11 and 12, streamId must be selected
    if (!selectedStream) {
      alert("Please select a stream");
      return;
    }
    streamIdToPass = Number(selectedStream); // convert from string
  }
  console.log("Navigating to Dashboard with:", {
    classId: Number(selectedClass),
    streamId: streamIdToPass,
  });

  navigation.navigate("Dashboard", {
    classId: Number(selectedClass),
    streamId: streamIdToPass, // null for class 1-10, actual streamId for 11/12
  });
};



  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Class:</Text>
      <Picker
        selectedValue={selectedClass}
        onValueChange={(val) => setSelectedClass(val)}
        style={styles.picker}
      >
        <Picker.Item label="-- Select Class --" value="" />
        {classes.map((cls) => (
          <Picker.Item key={cls.id} label={cls.name} value={String(cls.id)} />
        ))}
      </Picker>

      <Text style={styles.label}>Select Stream:</Text>
      <Picker
        selectedValue={selectedStream}
        onValueChange={(val) => setSelectedStream(val)}
        enabled={selectedClass === "11" || selectedClass === "12"}
        style={[
          styles.picker,
          { backgroundColor: selectedClass === "11" || selectedClass === "12" ? "#fff" : "#eee" }
        ]}
      >
        <Picker.Item label="-- Select Stream --" value="" />
        {streams.map((s) => (
          <Picker.Item key={s.id} label={s.name} value={String(s.id)} />
        ))}
      </Picker>

      <Button title="Continue" onPress={handleSubmit} disabled={!selectedClass} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 16, marginVertical: 8 },
  picker: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 20,
  },
});

export default ClassStreamSelectScreen;
