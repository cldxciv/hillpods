import { View, Text, TouchableOpacity, Modal, Linking, ActivityIndicator } from "react-native";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { SolidLine, Button, notificationHelper, Map } from "@src/commonComponent";
import styles from "./styles";
import { Call, Message, Back, CloseIcon } from "@utils/icons";
import { useRoute } from "@react-navigation/native";
import { appColors, windowHeight } from "@src/themes";
import { useValues } from '@src/utils/context/index';
import { ModalContect } from "./component/modalContect/index";
import { TexiDetail } from "./component/texiDetails/index";
import { DriverData } from "./component/driverData/index";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { cancelationDataGet } from "../../api/store/actions/cancelationAction";
import { sosData } from "../../api/store/actions/sosAction";
import { CustomBackHandler } from "@src/components";
import { allRides, rideDataPut } from "@src/api/store/actions/allRideAction";
import { useAppNavigation } from "@src/utils/navigation";
import GetLocation from "react-native-get-location";
import { external } from "@src/styles/externalStyle";
import Sound from "react-native-sound";
import { requestLocationPermission } from "@src/components/helper/permissionHelper";
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetModalProvider, BottomSheetView } from "@gorhom/bottom-sheet";
import { getFirestore, doc, onSnapshot } from "firebase/firestore";
import { AppDispatch } from "@src/api/store";

const db = getFirestore();

export function RideActive() {
  const dispatch = useDispatch<AppDispatch>();
  const route = useRoute();
  const { activeRideOTP }: any = route?.params;
  const {
    textColorStyle,
    linearColorStyle,
    bgFullStyle,
    bgContainer,
    textRTLStyle,
    viewRTLStyle,
    Google_Map_Key,
    notificationValue,
    isDark,
  } = useValues();
  const [modalVisible, setModalVisible] = useState(false);
  const { navigate }: any = useAppNavigation();
  const [pickupLocation, setPickupLocation] = useState<{
    lat: 21.197905;
    lng: 72.797856;
  } | any>({ lat: 21.197905, lng: 72.797856 });
  const { rideData } = useSelector((state: any) => state.allRide);
  const { canceldata } = useSelector((state: any) => state.cancelationReason);
  const { translateData } = useSelector((state: any) => state.setting);
  const [location, setLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const markerRef = useRef(null);
  const previousLocation = useRef(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const updatedLocation = rideData?.location_coordinates?.map((coord: any) => ({
    latitude: parseFloat(coord.lat),
    longitude: parseFloat(coord.lng),
  }));
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPointsMain = useMemo(() => ["24%"], []);
  const ambulanceRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["38%"], []);

  useEffect(() => {
    bottomSheetRef.current?.present();
  }, []);

  let isSoundPlaying = false;
  const playArrivalSound = () => {
    if (isSoundPlaying) return;
    isSoundPlaying = true;
    try {
      const sound = new Sound(
        "https://res.cloudinary.com/dwsbvqylx/video/upload/v1748766815/mixkit-happy-bells-notification-937_tbin83.wav",
        undefined,
        error => {
          if (error) {
            isSoundPlaying = false;
            return;
          }
          sound.play(success => {
            if (success) {
            } else {
            }
            sound.release();
            isSoundPlaying = false;
          });
          setTimeout(() => {
            sound.stop(() => {
              sound.release();
              isSoundPlaying = false;
            });
          }, 5000);
        },
      );
    } catch (err) {
      isSoundPlaying = false;
    }
  };

  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    hasNavigatedRef.current = false;
    if (!activeRideOTP?.id) return;

    const rideRef = doc(db, "rides", activeRideOTP.id.toString());

    const unsubscribe = onSnapshot(rideRef, docSnap => {
      if (!docSnap.exists() || hasNavigatedRef.current) return;

      const data = docSnap.data();
      const status = data?.ride_status?.slug;

      if (status === "started") {
        hasNavigatedRef.current = true;

        if (data?.service_category?.service_category_type === "package") {
          navigate("PaymentRental", { rideId: activeRideOTP?.id });
        } else {
          navigate("Payment", { rideId: activeRideOTP?.id });
        }
      } else if (status === "arrived") {
        notificationHelper("", translateData.driverArrived, "success");
        playArrivalSound();
      } else if (status === "cancelled") {
        notificationHelper("", translateData.rideCancelled, "error");
        dispatch(allRides());
        navigate("MyTabs");
      }
    });

    return () => unsubscribe();
  }, [activeRideOTP?.id, notificationValue, dispatch]);

  const calculateBearing = (startLat: any, startLng: any, endLat: any, endLng: any) => {
    const toRadians = (degree: any) => degree * (Math.PI / 180);
    const toDegrees = (radian: any) => radian * (180 / Math.PI);

    const lat1 = toRadians(startLat);
    const lat2 = toRadians(endLat);
    const dLng = toRadians(endLng - startLng);

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    const bearing = toDegrees(Math.atan2(y, x));
    return (bearing + 360) % 360;
  };

  const requestAndTrackLocation = async () => {
    const granted = await requestLocationPermission();
    if (granted) {
      startTrackingLocation();
    } else {
      console.warn("Location permission denied");
    }
  };
  const startTrackingLocation = () => {
    getCurrentLocation();
    const locationInterval = setInterval(() => {
      getCurrentLocation();
    }, 1000);
    return () => clearInterval(locationInterval);
  };

  const getCurrentLocation = () => {
    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    })
      .then(loc => {
        const newLocation: any = {
          latitude: loc.latitude,
          longitude: loc.longitude,
        };

        if (previousLocation.current) {
          const newHeading = calculateBearing(
            previousLocation.current.latitude,
            previousLocation.current.longitude,
            newLocation.latitude,
            newLocation.longitude,
          );
          setHeading(newHeading);
        }

        animateMarker(newLocation);
        setLocation(newLocation);
        previousLocation.current = newLocation;
      })
      .catch(error => {
        const { code, message } = error;
        console.warn(code, message);
      });
  };

  const animateMarker = (newLocation: any) => {
    if (markerRef.current) {
      markerRef.current.animateMarkerToCoordinate(newLocation, 500);
    }
  };

  const handleDirectionsReady = (result: any) => {
    const coords = result.coordinates;
    setRouteCoordinates(coords);
  };

  useEffect(() => {
    requestAndTrackLocation();
    return () => clearInterval(startTrackingLocation);
  }, []);

  useEffect(() => {
    const zone_id = 2;
    dispatch(sosData(zone_id));
    dispatch(cancelationDataGet());
  }, []);

  useEffect(() => {
    const fetchCoordinates = async () => {
      try {
        const response = await axios.get(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
            pickupLocation,
          )}&key=${Google_Map_Key}`,
        );
        const { results } = response.data;
        if (results.length > 0) {
          const { geometry } = results[0];
          const { location } = geometry;
        }
      } catch (error) {
        console.error("Error fetching coordinates:", error);
      }
    };
    fetchCoordinates();
  }, [pickupLocation]);

  const handlePreeCancel = () => {
    ambulanceRef.current?.present();
  };

  const driverData = () => {
    navigate("DriverInfos", { driverInfo: activeRideOTP?.driver });
  };

  const gotoChat = (activeRideOTP: any) => {
    navigate("ChatScreen", {
      driverId: activeRideOTP?.driver?.id,
      riderId: activeRideOTP?.rider?.id,
      rideId: activeRideOTP?.id,
      driverName: activeRideOTP?.driver?.name,
      driverImage: activeRideOTP?.driver?.profile_image_url,
    });
  };

  const handleCall = (activeRideOTP: any) => {
    const phoneNumber = `${activeRideOTP?.driver?.phone}`;
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const [loader, setLoader] = useState<boolean>(false)

  const gotoHome = (selectedItem: any) => {

    setLoader(true)

    const ride_id = activeRideOTP.id;
    let payload: any = {
      status: "cancelled",
      cancellation_reason: selectedItem.title,
      end_time: "",
      distance: 8,
      distance_unit: "km",
    };


    dispatch(rideDataPut({ payload, ride_id }))
      .unwrap()
      .then((res: any) => {
        if (res?.ride_status?.slug == "cancelled") {
          const rideId = activeRideOTP?.id;
          if (rideId) {
            setLoader(false)
            ambulanceRef.current?.close();
            navigate("MyTabs");
            dispatch(allRides());
          } else {
            setLoader(false)
            console.warn("rideId not found");
          }
        }
      })
      .catch((error) => {
        setLoader(false)
        ambulanceRef.current?.close();
      })
  };

  const bottomSheetClose = () => {
    setLoader(false)
    ambulanceRef.current?.close();
  };
  const [selectedId, setSelectedId] = useState(null);
  const [selectedItem, setSelectedItem] = useState();


  const handleSelect = (item: any) => {
    if (selectedId === item.id) {
      setSelectedId(null);
    } else {
      setSelectedId(item.id);
    }
    setSelectedItem(item)
  };

  const handleConfirm = () => {
    gotoHome(selectedItem);
  }


  return (
    <View style={external.main}>
      <CustomBackHandler />
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: bgContainer }]}
        onPress={() => navigate("MyTabs")}
        activeOpacity={0.7}>
        <Back />
      </TouchableOpacity>
      <View style={styles.mapSection}>
        {activeRideOTP?.location_coordinates?.[0] ? (
          <Map
            markerImage={rideData?.vehicle_type?.vehicle_map_icon_url}
            userLocation={activeRideOTP?.location_coordinates?.[0] || {}}
            driverId={activeRideOTP?.driver?.id || ""}
          />
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: isDark ? appColors.bgDark : appColors.whiteColor,
            }}>
            <ActivityIndicator size="large" color={appColors.primary} />
          </View>
        )}
      </View>
      <View style={{ flex: 0.3, backgroundColor: linearColorStyle }} />
      <BottomSheetModalProvider>
        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPointsMain}
          enablePanDownToClose={false}
          enableDismissOnClose={false}
          handleIndicatorStyle={{
            backgroundColor: appColors.primary,
            width: "13%",
          }}
          backgroundStyle={{
            backgroundColor: isDark ? appColors.bgDark : appColors.lightGray,
          }}>
          <BottomSheetView>
            <View style={styles.card}>
              <View
                style={[
                  styles.subContainer,
                  {
                    backgroundColor: isDark
                      ? appColors.bgDark
                      : appColors.lightGray,
                  },
                ]}>
                <View
                  style={[
                    styles.profileContainer,
                    { flexDirection: viewRTLStyle },
                  ]}>
                  <DriverData
                    driverData={driverData}
                    driverDetail={activeRideOTP?.driver}
                  />
                  <View style={{ flexDirection: viewRTLStyle }}>
                    <TouchableOpacity
                      style={[
                        styles.message,
                        {
                          backgroundColor: isDark
                            ? appColors.darkHeader
                            : appColors.lightGray,
                        },
                      ]}
                      onPress={() => gotoChat(activeRideOTP)}
                      activeOpacity={0.7}>
                      <Message />
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[
                        styles.call,
                        {
                          backgroundColor: isDark
                            ? appColors.darkHeader
                            : appColors.lightGray,
                        },
                      ]}
                      onPress={() => handleCall(activeRideOTP)}>
                      <Call />
                    </TouchableOpacity>
                  </View>
                  <Modal
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => {
                      setModalVisible(false);
                    }}>
                    <ModalContect onpress={() => setModalVisible(false)} />
                  </Modal>
                </View>
                <SolidLine
                  color={isDark ? appColors.darkBorder : appColors.border}
                />
                <TexiDetail
                  otp={activeRideOTP?.otp}
                  vehicleData={activeRideOTP}
                />
                <SolidLine
                  color={isDark ? appColors.darkBorder : appColors.border}
                />
                <View
                  style={[
                    styles.cancelBtnView,
                    {
                      flexDirection: viewRTLStyle,
                    },
                  ]}>
                  <Button
                    title={translateData.cancelRide}
                    width={"100%"}
                    backgroundColor={appColors.textRed}
                    textColor={appColors.whiteColor}
                    onPress={handlePreeCancel}
                  />
                </View>
              </View>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </BottomSheetModalProvider>
      <BottomSheetModalProvider>
        <BottomSheetModal
          ref={ambulanceRef}
          index={1}
          enablePanDownToClose
          handleIndicatorStyle={{
            backgroundColor: appColors.primary,
            width: "13%",
          }}
          snapPoints={snapPoints}
          backdropComponent={props => (
            <BottomSheetBackdrop {...props} pressBehavior="close" />
          )}
          backgroundStyle={{
            backgroundColor: isDark ? appColors.bgDark : appColors.lightGray,
          }}>
          <BottomSheetView>
            <View style={[styles.subContainer, { backgroundColor: bgFullStyle }]}>
              <View
                style={[
                  styles.profileContainer,
                  { flexDirection: viewRTLStyle },
                ]}>
                <DriverData
                  driverData={driverData}
                  driverDetail={activeRideOTP?.driver}
                />
                <View style={{ flexDirection: viewRTLStyle }}>
                  <TouchableOpacity
                    style={styles.message}
                    onPress={() => gotoChat(activeRideOTP)}
                    activeOpacity={0.7}>
                    <Message />
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.call}
                    onPress={() => handleCall(activeRideOTP)}>
                    <Call />
                  </TouchableOpacity>
                </View>
                <Modal
                  transparent={true}
                  visible={modalVisible}
                  onRequestClose={() => {
                    setModalVisible(false);
                  }}>
                  <ModalContect onpress={() => setModalVisible(false)} />
                </Modal>
              </View>
              <SolidLine />
              <TexiDetail
                otp={activeRideOTP?.otp}
                vehicleData={activeRideOTP}
              />
              <SolidLine />
              <View
                style={[
                  styles.cancelBtnView,
                  {
                    flexDirection: viewRTLStyle,
                  },
                ]}>
                <Button
                  title={translateData.cancelRide}
                  width={"100%"}
                  backgroundColor={appColors.textRed}
                  textColor={appColors.whiteColor}
                  onPress={handlePreeCancel}
                />
              </View>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </BottomSheetModalProvider>
      <BottomSheetModalProvider>
        <BottomSheetModal
          ref={ambulanceRef}
          index={1}
          enablePanDownToClose
          handleIndicatorStyle={{
            backgroundColor: appColors.primary,
            width: "13%",
          }}
          snapPoints={snapPoints}
          backdropComponent={props => (
            <BottomSheetBackdrop {...props} pressBehavior="close" />
          )}
          backgroundStyle={{
            backgroundColor: isDark ? appColors.bgDark : appColors.whiteColor,
          }}>
          <BottomSheetView>
            <View style={styles.modalBg}>
              <View style={[styles.modalBgMain]}>
                <View style={{ alignItems: 'center', justifyContent: 'space-between', flexDirection: viewRTLStyle }}>
                  <Text style={[styles.cancelTitle, { color: textColorStyle }]}>
                    {translateData.whyCancel}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}

                    style={styles.closeIcon}
                    onPress={bottomSheetClose}
                  >
                    <CloseIcon fill={appColors.blackColor} />
                  </TouchableOpacity>
                </View>
                {canceldata?.data?.map(item => (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    key={item.id}
                    style={[
                      styles.container2,
                      {
                        backgroundColor:
                          selectedId === item.id
                            ? appColors.dotLight
                            : isDark
                              ? appColors.darkHeader
                              : appColors.lightGray,
                        flexDirection: viewRTLStyle,
                        borderWidth: selectedId === item.id ? 1 : 0,
                        borderColor:
                          selectedId === item.id
                            ? appColors.primary
                            : "transparent",
                      },
                    ]}
                    onPress={() => handleSelect(item)}>
                    <View style={styles.textContainer}>
                      <Text
                        style={[
                          styles.text,
                          {
                            color: textColorStyle,
                            textAlign: textRTLStyle,
                          },
                        ]}>
                        {item.title}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}

                <View style={{ marginTop: windowHeight(8) }}>
                  <Button
                    backgroundColor={appColors.primary}
                    width={"100%"}
                    title={translateData.confirm}
                    onPress={handleConfirm}
                    loading={loader}
                  />
                </View>
              </View>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </BottomSheetModalProvider>
    </View>
  );
}
export default RideActive;
