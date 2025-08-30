import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface SubjectTileProps {
  subject: { id: number; name: string };
  onPress: () => void;
}

const SubjectTile: React.FC<SubjectTileProps> = ({ subject, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.text}>{subject.name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    margin: 10,
    borderRadius: 10,
    elevation: 2,
    alignItems: 'center',
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default SubjectTile;
