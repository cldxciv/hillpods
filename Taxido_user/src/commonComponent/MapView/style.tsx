import { StyleSheet } from 'react-native';
import { windowHeight } from '@src/themes';


const styles = StyleSheet.create({
    driverMarker: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    marker: {
        width: windowHeight(25),
        height: windowHeight(25),
        resizeMode: 'contain'
    },
    container: {
        flex: 1,
        backgroundColor: '#000'
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent'
    },
    loadingIndicator: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
export { styles };
