import { View, Text, Image, TouchableOpacity, BackHandler, Platform } from 'react-native'
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useTheme, useRoute, useFocusEffect } from '@react-navigation/native'
import styles from './styles'
import { BackButton, notificationHelper } from '../../../commonComponents'
import { TotalFair } from './component'
import appColors from '../../../theme/appColors'
import { DriverProfile } from '../../../commonComponents'
import { Button } from '../../../commonComponents'
import { useDispatch, useSelector } from 'react-redux'
import { ArrivedMap } from '../../../commonComponents/maps/arrivedMap'
import { useAppNavigation } from '../../../utils/navigation'
import { cancelationDataGet, rideDataPut } from '../../../api/store/action'
import { BottomSheetModal, BottomSheetModalProvider, BottomSheetView, BottomSheetBackdropProps } from '@gorhom/bottom-sheet'
import { fontSizes, windowHeight, windowWidth } from '../../../theme/appConstant'
import appFonts from '../../../theme/appFonts'
import Animated, { useAnimatedStyle, interpolate, Extrapolate } from 'react-native-reanimated'
import { useValues } from '../../../utils/context'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, onSnapshot } from 'firebase/firestore'
import { AppDispatch } from '../../../api/store'
import { firebaseConfig } from '../../../../firebase'

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const CustomBackdrop = ({ animatedIndex, style }: BottomSheetBackdropProps) => {
  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      animatedIndex.value,
      [-1, 0],
      [0, 0.5],
      Extrapolate.CLAMP,
    ),
  }))

  const containerStyle = useMemo(
    () => [style, containerAnimatedStyle],
    [style, containerAnimatedStyle],
  )

  return <Animated.View style={containerStyle} pointerEvents="box-none" />
}

export function AcceptFare() {
  const navigation = useAppNavigation()
  const { colors } = useTheme()
  const route = useRoute()
  const { ride_Id }: any = route.params
  const { selfDriver } = useSelector((state: any) => state.account)
  const { canceldata } = useSelector((state: any) => state.cancelationReason)
  const [arrivedLoading, setArrivedLoading] = useState<boolean>(false)
  const [cancelLoading, setCancelloading] = useState<boolean>(false)
  const Driver_Id = selfDriver?.id
  const [rideData, setRideData] = useState<null | any>(null)
  const dispatch = useDispatch<AppDispatch>()
  const ambulanceRef = useRef<BottomSheetModal>(null)
  const cancelReasonRef = useRef<BottomSheetModal>(null)
  const snapPoints = useMemo(() => [Platform.OS === 'ios' ? '43%' : '41%'], [])
  const snapCancelReason = useMemo(() => ['40%'], [])
  const { isDark } = useValues()
  const { translateData } = useSelector((state: any) => state.setting)
  const [cancelationreason, setCancelationReason] = useState<any>(null)
  const [selectedId, setSelectedId] = useState<null>(null)

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        navigation.navigate('Home')
        return true
      }
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      )
      return () => backHandler.remove()
    }, [navigation]),
  )

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <CustomBackdrop {...props} />,
    [],
  )

  useEffect(() => {
    const ride_start = 'after'
    dispatch(cancelationDataGet({ ride_start }))
  }, [cancelReasonRef])

  useEffect(() => {
    if (!ride_Id) return

    const unsub = onSnapshot(
      doc(db, 'rides', ride_Id.toString()),
      docSnap => {
        if (docSnap.exists()) {
          const data: any = docSnap.data()

          setRideData(data)

          if (data?.ride_status?.slug === 'cancelled') {
            navigation.goBack()
          }
        } else {
          console.warn('❗ Ride not found')
          setRideData(null)
        }
      },
      error => {
        console.error('🔥 Firestore real-time error:', error)
      },
    )

    return () => unsub()
  }, [ride_Id])

  const gotoPickup = async () => {
    setArrivedLoading(true)
    dispatch(
      rideDataPut({
        data: {
          status: 'arrived',
        },
        ride_id: ride_Id,
      }),
    ).then(async (res: any) => {
      navigation.navigate('OtpRide', { rideData: rideData, ride_Id: ride_Id })
      setArrivedLoading(false)
    })
  }

  const cancelOpen = () => {
    ambulanceRef.current?.close()
    cancelReasonRef.current?.present()
  }

  const cancelRide = () => {
    setCancelloading(true)
    dispatch(
      rideDataPut({
        data: {
          status: 'cancelled',
          cancellation_reason: cancelationreason,
        },
        ride_id: ride_Id,
      }),
    )
      .then(async (res: any) => {
        setCancelloading(false)
        if (res?.payload?.ride_status?.slug == 'cancelled') {
          cancelReasonRef.current?.close()
          navigation.navigate('TabNav')
          notificationHelper('', 'Ride Cancelled', 'error')
        }
      })
      .catch((error: any) => {
        setCancelloading(true)
        notificationHelper('', error, 'error')
      })
  }

  useEffect(() => {
    ambulanceRef.current?.present()
  }, [])

  const handleSelect = (item: any) => {
    if (selectedId === item.id) {
      setCancelationReason(item)
      setSelectedId(null)
    } else {
      setCancelationReason(item)
      setSelectedId(item.id)
    }
  }

  return (
    <BottomSheetModalProvider>
      <View style={styles.container}>
        <View style={styles.mapSection}>
          <ArrivedMap
            Pickuplocation={rideData?.location_coordinates[0]}
            driverId={Driver_Id}
          />
        </View>
        <View style={styles.backButton}>
          <BackButton />
        </View>

        <BottomSheetModal
          ref={ambulanceRef}
          index={0}
          snapPoints={snapPoints}
          enablePanDownToClose={false}
          handleIndicatorStyle={{
            width: '13%',
            backgroundColor: appColors.primary,
          }}
          backdropComponent={renderBackdrop}
          backgroundStyle={{
            backgroundColor: isDark ? appColors.bgDark : appColors.white,
          }}
        >
          <BottomSheetView>
            <View
              style={[
                styles.additionalSection,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <DriverProfile
                iconColor={appColors.primary}
                backgroundColor={appColors.graybackground}
                borderRadius={windowHeight(25)}
                showInfoIcon={true}
                userDetails={rideData?.rider}
                rideDetails={rideData}
              />
            </View>
            <TotalFair
              onPress={gotoPickup}
              totalAmount={rideData?.total}
              paymentMethod={rideData?.payment_method}
            />
            <View style={{ marginBottom: windowHeight(2) }}>
              <Button
                title={translateData.arrived}
                backgroundColor={appColors.primary}
                color={appColors.white}
                onPress={gotoPickup}
                loading={arrivedLoading}
              />
            </View>
            <View style={{ marginBottom: windowHeight(2) }}>
              <Button
                title={translateData.cancelTextT}
                backgroundColor={appColors.alertRed}
                color={appColors.white}
                onPress={cancelOpen}
              />
            </View>
          </BottomSheetView>
        </BottomSheetModal>

        <BottomSheetModal
          ref={cancelReasonRef}
          index={1}
          snapPoints={snapCancelReason}
          enablePanDownToClose={true}
          onDismiss={() => {
            ambulanceRef.current?.present()
          }}
          handleIndicatorStyle={{
            width: '13%',
            backgroundColor: appColors.primary,
          }}
          backdropComponent={renderBackdrop}
          backgroundStyle={{
            backgroundColor: isDark ? appColors.bgDark : appColors.white,
          }}
        >
          <BottomSheetView>
            <Text
              style={{
                textAlign: 'center',
                fontFamily: appFonts.medium,
                fontSize: fontSizes.FONT4,
                marginVertical: windowHeight(2),
                color: isDark ? appColors.darkText : appColors.black,
              }}
            >
              {translateData.whyyouWanttoCancel}
            </Text>

            {canceldata?.data
              ?.filter((item: any) => item.status === 1)
              .map((item: any, index: number) => (
                <TouchableOpacity
                  onPress={() => handleSelect(item)}
                  key={index}
                  style={[
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: windowHeight(1),
                      backgroundColor:
                        selectedId === item.id
                          ? appColors.primaryBg
                          : isDark
                            ? appColors.darkThemeSub
                            : appColors.graybackground,
                      marginHorizontal: windowWidth(3.5),
                      padding: windowHeight(1.5),
                      borderRadius: windowHeight(0.8),
                    },
                    selectedId === item.id && {
                      borderColor: appColors.primary,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: item?.icon_image_url }}
                    style={{
                      height: windowHeight(3.5),
                      width: windowHeight(3.5),
                    }}
                  />
                  <View
                    style={{
                      borderLeftWidth: 1,
                      borderLeftColor: appColors.border,
                      marginHorizontal: windowWidth(2),
                      height: '100%',
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: appFonts.regular,
                      color: isDark ? appColors.darkText : appColors.black,
                    }}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
            <View style={{ marginTop: windowHeight(3) }}>
              <Button
                title={translateData.confirm}
                backgroundColor={appColors.primary}
                color={appColors.white}
                onPress={cancelRide}
                loading={cancelLoading}
              />
            </View>
          </BottomSheetView>
        </BottomSheetModal>
      </View>
    </BottomSheetModalProvider>
  )
}
