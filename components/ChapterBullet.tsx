import React from 'react';
import { Text, View } from 'react-native';
// Update the import path below if your theme file is located elsewhere, e.g. '../theme' or '../../theme'
import { theme } from "../app/utils/theme"
// If the file does not exist, create 'theme.ts' in '../../utils/' with your theme object.


export default function ChapterBullet({ text, index }: { text: string; index: number }) {
return (
<View style={{ flexDirection: 'row', gap: theme.spacing(1), marginBottom: theme.spacing(1) }}>
<Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{index + 1}.</Text>
<Text style={{ color: theme.colors.text, flex: 1 }}>{text}</Text>
</View>
);
}