if(NOT TARGET hermes-engine::libhermes)
add_library(hermes-engine::libhermes SHARED IMPORTED)
set_target_properties(hermes-engine::libhermes PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/5ab17f7f58a19d55d8f49565d39149c4/transformed/jetified-hermes-android-0.77.3-debug/prefab/modules/libhermes/libs/android.armeabi-v7a/libhermes.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/5ab17f7f58a19d55d8f49565d39149c4/transformed/jetified-hermes-android-0.77.3-debug/prefab/modules/libhermes/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

