import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const TEAL = "#26a69a"; // same colour as Author's choice in the Discover menu

const AuthorsChoiceBadge = ({ picked, note, colors, theme }) => {
  if (!picked) return null;
  const dark = theme === "dark";
  const labelColors = dark ? ["#7e57c2", "#512da8"] : ["#6a1b9a", "#4527a0"];
  const labelColor = "#ffffff";

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Author's choice${note ? `. ${note}` : ""}`}>
      <LinearGradient
        colors={labelColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.labelPill, dark ? styles.darkPill : styles.lightPill]}
      >
        <Ionicons name="ribbon" size={12} color={labelColor} />
        <Text style={[styles.label, { color: labelColor }]}>AUTHOR'S CHOICE</Text>
      </LinearGradient>
      {note ? (
        <View style={[styles.quote, { borderLeftColor: TEAL }]}>
          <Text style={[styles.note, { color: colors.text }]} numberOfLines={3}>
            {note}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default React.memo(AuthorsChoiceBadge);

const styles = StyleSheet.create({
  wrap: { marginBottom: 10, gap: 5, alignItems: "flex-start" },
  labelPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 3,
  },
  lightPill: {
    borderColor: "rgba(255,255,255,0.45)",
    shadowColor: "#673ab7",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 5,
  },
  darkPill: {
    borderColor: "rgba(255,255,255,0.3)",
    shadowColor: "#9575cd",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.38,
    shadowRadius: 6,
  },
  label: { fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  quote: { borderLeftWidth: 2, paddingLeft: 8, alignSelf: "stretch" },
  note: { fontSize: 11.5, lineHeight: 15, opacity: 0.76 },
});