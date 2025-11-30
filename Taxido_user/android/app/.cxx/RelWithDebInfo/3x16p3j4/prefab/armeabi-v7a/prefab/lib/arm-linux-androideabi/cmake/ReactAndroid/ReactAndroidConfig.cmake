if(NOT TARGET ReactAndroid::hermestooling)
add_library(ReactAndroid::hermestooling SHARED IMPORTED)
set_target_properties(ReactAndroid::hermestooling PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/hermestooling/libs/android.armeabi-v7a/libhermestooling.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/hermestooling/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::jsctooling)
add_library(ReactAndroid::jsctooling SHARED IMPORTED)
set_target_properties(ReactAndroid::jsctooling PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/jsctooling/libs/android.armeabi-v7a/libjsctooling.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/jsctooling/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::jsi)
add_library(ReactAndroid::jsi SHARED IMPORTED)
set_target_properties(ReactAndroid::jsi PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/jsi/libs/android.armeabi-v7a/libjsi.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/jsi/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::reactnative)
add_library(ReactAndroid::reactnative SHARED IMPORTED)
set_target_properties(ReactAndroid::reactnative PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/reactnative/libs/android.armeabi-v7a/libreactnative.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/627d256fc8e3faa2f1fc9abd15a9d2e2/transformed/jetified-react-android-0.77.3-release/prefab/modules/reactnative/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

