import { View, Text, ScrollView, Platform } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Button, Header } from '../../../../commonComponents'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigation, useRoute, useTheme } from '@react-navigation/native'
import { useValues } from '../../../../utils/context'
import appColors from '../../../../theme/appColors'
import { TitleView } from '../../../auth/component'
import styles from './styles'
import DocumentPicker, { DocumentPickerResponse } from 'react-native-document-picker';
import renderDocumentUpload from './component'
import { documentGet } from '../../../../api/store/action'
import DateTimePicker from '@react-native-community/datetimepicker';

export function AddDocument() {
    const dispatch = useDispatch();
    const { colors } = useTheme()
    const { translateData } = useSelector(state => state.setting)
    const { textRtlStyle, setDocumentDetail, isDark, viewRtlStyle } = useValues();
    const { documentData } = useSelector((state) => state.documents);
    const route = useRoute();
    const { formDatas } = route.params || {};
    const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, DocumentPickerResponse | null>>({});
    const [expiryDates, setExpiryDates] = useState<Record<string, Date | null>>({});
    const [showWarning, setShowWarning] = useState<Record<string, boolean>>({});
    const [showDatePicker, setShowDatePicker] = useState<{
        visible: boolean;
        slug: string | null;
    }>({ visible: false, slug: null });
    const bars = Array(2).fill(0)

    useEffect(() => {
        getDocument();
    }, []);

    const getDocument = () => {
        dispatch(documentGet());
    };

    const navigation = useNavigation();
    const gotoDocument = () => {
        let warnings: Record<string, boolean> = {};
        let hasEmptyDocument = false;
        let hasMissingExpiryDate = false;

        documentData?.data?.forEach((doc) => {
            const isDocUploaded = uploadedDocuments[doc.slug];
            const requiresExpiryDate = doc.need_expired_date === 1;
            const expiryDateValue = expiryDates[doc.slug];

            if (!isDocUploaded) {
                warnings[doc.slug] = true;
                hasEmptyDocument = true;
            }

            if (isDocUploaded && requiresExpiryDate && !expiryDateValue) {
                warnings[doc.slug] = true;
                hasMissingExpiryDate = true;
            }
        });

        setShowWarning(warnings);

        if (hasEmptyDocument || hasMissingExpiryDate) {
            return;
        }

        const result = Object.keys(uploadedDocuments).reduce((acc, key) => {
            acc[key] = {
                file: uploadedDocuments[key],
                expiryDate: documentData?.data?.find(d => d.slug === key)?.need_expired_date === 1
                    ? expiryDates[key] || null
                    : null,
            };
            return acc;
        }, {} as Record<string, { file: DocumentPickerResponse | null; expiryDate: Date | null }>);

        setDocumentDetail(result);
        addVehicle();
    };


    const handleDocumentUpload = async (documentType: string) => {
        try {
            const res = await DocumentPicker.pick({
                type: [DocumentPicker.types.images],
            });

            setUploadedDocuments((prevDocs) => ({
                ...prevDocs,
                [documentType]: res,
            }));

            setShowWarning((prevWarnings) => ({
                ...prevWarnings,
                [documentType]: false,
            }));
        } catch (err) {
            if (!DocumentPicker.isCancel(err)) {
                console.error('Document picker error:', err);
            }
        }
    };

    const onDateChange = (event, selectedDate) => {
        const currentSlug = showDatePicker.slug;

        if (event.type === 'set' && selectedDate && currentSlug) {
            const formattedDate = new Date(selectedDate).toISOString().split('T')[0];

            const updatedDates = {
                ...expiryDates,
                [currentSlug]: formattedDate,
            };

            setExpiryDates(updatedDates);

            Object.entries(updatedDates).forEach(([slug, date]) => {
            });
        } else {
        }

        setShowDatePicker({ visible: false, slug: null });
    };

    const getValidDate = (value) => {
        const date = new Date(value);
        return isNaN(date.getTime()) ? new Date() : date;
    };


    const addVehicle = () => {

    }

    return (
        <View>
            <Header title='Add Vehicle' backgroundColor={isDark ? colors.card : appColors.white} />
            <View style={{ backgroundColor: isDark ? colors.card : appColors.white }}>
                <View style={[styles.container, { flexDirection: viewRtlStyle }]}>
                    {bars?.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                index < 2
                                    ? styles.filledBar
                                    : [
                                        styles.emptyBar,
                                        {
                                            backgroundColor: isDark
                                                ? appColors.darkFillBar
                                                : appColors.subPrimary,
                                        },
                                    ],
                            ]}
                        />
                    ))}
                </View>
            </View>
            <ScrollView>
                <View style={styles.space}>
                    <TitleView
                        title={'Add Vehicle Details'}
                        subTitle={'Enter vehicle info for quick setup.'}
                    />
                    {documentData?.data?.map((doc) => (
                        <View key={doc.id} style={styles.dateContainer}>
                            {renderDocumentUpload({
                                uploadedDocuments,
                                handleDocumentUpload,
                                documentType: doc.slug,
                                label: `Upload ${doc.name}`,
                                expiryDate: expiryDates[doc.slug],
                                needExpiryDate: doc.need_expired_date === 1,
                                onPressDate: (slug) => setShowDatePicker({ visible: true, slug }),
                            })}

                            {showWarning[doc.slug] && (
                                <Text
                                    style={[
                                        styles.titleText,
                                        {
                                            textAlign: textRtlStyle,
                                            color: appColors.red,
                                            marginTop: 5,
                                        },
                                    ]}
                                >
                                    {uploadedDocuments[doc.slug] && doc.need_expired_date === 1 && !expiryDates[doc.slug]
                                        ? translateData.expiryDateRequired
                                        : `${doc.name} ${translateData.isRequired}`}
                                </Text>
                            )}
                        </View>
                    ))}
                </View>
                {/* <Button title='Submit' backgroundColor={appColors.primary} color={appColors.white} onPress={addVehicle} /> */}
            </ScrollView>
            <Button
                onPress={gotoDocument}
                title={'Submit'}
                backgroundColor={appColors.primary}
                color={appColors.white}
            />
            {showDatePicker.visible && showDatePicker.slug && (
                <DateTimePicker
                    value={getValidDate(expiryDates[showDatePicker.slug])}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    minimumDate={new Date()}
                />
            )}
        </View>
    )
}

