if(NOT TARGET hermes-engine::libhermes)
add_library(hermes-engine::libhermes SHARED IMPORTED)
set_target_properties(hermes-engine::libhermes PROPERTIES
    IMPORTED_LOCATION "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/6e8917ece1ca1f5ddc2aa31e3298413f/transformed/jetified-hermes-android-0.77.3-release/prefab/modules/libhermes/libs/android.armeabi-v7a/libhermes.so"
    INTERFACE_INCLUDE_DIRECTORIES "/home/freakbleak1337/.gradle/caches/8.11.1/transforms/6e8917ece1ca1f5ddc2aa31e3298413f/transformed/jetified-hermes-android-0.77.3-release/prefab/modules/libhermes/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

