import { Text, ActivityIndicator, TouchableOpacity } from "react-native";
import React from "react";
import { commonStyles } from "../../styles/commonStyle";
import { styles } from "./styles";
import { appColors } from "@src/themes";
import { ButtonInterface } from "../type";

export function Button({ title, onPress, width, backgroundColor, textColor, loading, disabled }: ButtonInterface) {
  const widthNumber = width || "100%";

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[
        styles.container,
        {
          width: widthNumber,
          backgroundColor: backgroundColor || appColors.primary,

        },
      ]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator
          size="large"
          color={textColor || appColors.whiteColor}
          style={{ alignSelf: "center" }}
        />
      ) : (
        <Text
          style={[
            commonStyles.extraBold,
            { color: textColor || appColors.whiteColor },
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
