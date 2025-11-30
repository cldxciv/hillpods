import React, { useEffect, useState, useCallback } from "react";
import { Alert, Text, View } from "react-native";
import images from "../../../utils/images/images";
import styles from "./styles";
import { getValue, setValue, deleteValue } from "../../../utils/localstorage/index";
import { selfDriverData, settingDataGet, translateDataGet, taxidosettingDataGet, currentZone } from "../../../api/store/action";
import { useDispatch, useSelector } from "react-redux";
import { useAppNavigation } from "../../../utils/navigation";
import DeviceInfo from "react-native-device-info";
import { AppDispatch } from "../../../api/store";
import { requestLocationPermission } from "../../../commonComponents/helper/permissionHelper";

export function Splash() {
  const { replace } = useAppNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { settingData, taxidoSettingData } = useSelector((state) => state.setting);
  const [splashImage, setSplashImage] = useState<string | null>(null);
  const [showNoInternet, setShowNoInternet] = useState(false);
  const { zoneValue } = useSelector((state) => state.zoneUpdate)



  useEffect(() => {
    const loadSplashImage = async () => {
      try {
        const cachedImage = await getValue('splashImage')
        if (cachedImage) {
          setSplashImage(cachedImage)
        }
      } catch (error) {
        console.error('Error loading splash image:', error)
      }
    }
    loadSplashImage()
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      await dispatch(taxidosettingDataGet())
      await dispatch(settingDataGet())
        .unwrap()
        .then((res) => {
          if (res._status === 500) {
            replace('NoInternalServer');
          } else {
          }
        })
        .catch((error) => {
          console.error('Thunk failed:', error);
        });
      await dispatch(translateDataGet())
      await dispatch(selfDriverData())
    }
    fetchData()
  }, [dispatch])




  useEffect(() => {
    const updateSplashImage = async () => {
      const serverImage = taxidoSettingData?.taxido_values?.setting?.driver_splash_screen_url
      try {
        if (serverImage && typeof serverImage === 'string') {
          await setValue('splashImage', serverImage)
        } else {
          await deleteValue('splashImage')
        }
      } catch (error) {
        console.error('Error updating splash image:', error)
      }
    }
    if (taxidoSettingData) {
      updateSplashImage()
    }
  }, [taxidoSettingData])

  useEffect(() => {
    const init = async () => {
      if (!settingData?.values?.maintenance) return;
      const { maintenance_mode } = settingData?.values?.maintenance;
      if (maintenance_mode === '1' || maintenance_mode === 1) {
        setShowNoInternet(true);
      } else {
        const permissionGranted = await requestLocationPermission();
        if (permissionGranted) {
          proceedToNextScreen();
        }
      }
    };
    init();
  }, [settingData]);


  const proceedToNextScreen = useCallback(async () => {
    try {
      const token = await getValue("token");
      const versionCode = parseInt(await DeviceInfo.getBuildNumber(), 10);
      const requiredVersion = parseInt(taxidoSettingData?.taxido_values?.setting?.app_version, 10) || 0;
      const forceUpdate = taxidoSettingData?.taxido_values?.activation?.force_update === "1";

      if (forceUpdate && versionCode < requiredVersion) {
        Alert.alert("Update Required", "A new version of the app is available. Please update to continue.", [
          { text: "OK", },
        ]);
        return;
      }

      const waitForZone = async () => {
        if (token) {
          dispatch(selfDriverData())
          replace("TabNav");
        } else {
          replace("OnBoarding");
        }
      };

      await waitForZone();
    } catch (error) {
      console.error("Error in proceedToNextScreen:", error);
    }
  }, [dispatch, replace, taxidoSettingData, zoneValue]);

  if (showNoInternet) {
    return (
      <View></View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: '#199675' }]}>
      <View style={[styles.imageContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 48, fontWeight: 'bold', color: '#fff', letterSpacing: 2 }}>
          HILLPODS
        </Text>
        <Text style={{ fontSize: 20, fontWeight: '600', color: '#fff', marginTop: 10 }}>
          DRIVER
        </Text>
      </View>
    </View>
  )
}
