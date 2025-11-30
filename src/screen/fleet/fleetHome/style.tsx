import { StyleSheet } from "react-native";
import { fontSizes, windowHeight } from "../../../theme/appConstant";
import appFonts from "../../../theme/appFonts";
import appColors from "../../../theme/appColors";

const SIZE = windowHeight(7);
const OUTER_SIZE = SIZE + windowHeight(1.2);

const styles = StyleSheet.create({
    text: {
        color: appColors.white,
        fontSize: fontSizes.FONT4,
        fontFamily: appFonts.medium,
    },
    container: {
        alignSelf: 'center',
        position: 'absolute',
        top: '73.7%',
        height: SIZE * 3,
        width: SIZE * 3,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pulse: {
        position: 'absolute',
        height: SIZE,
        width: SIZE,
        borderRadius: SIZE / 2,
        zIndex: 0,
    },
    staticOuterCircle: {
        position: 'absolute',
        height: OUTER_SIZE,
        width: OUTER_SIZE,
        borderRadius: OUTER_SIZE / 2,
        zIndex: 1,
    },
    button: {
        height: SIZE,
        width: SIZE,
        borderRadius: SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: 'white',
        borderWidth: windowHeight(0.15),
        zIndex: 2,
    },


})

export default styles