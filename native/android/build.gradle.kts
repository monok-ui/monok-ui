plugins {
    id("com.android.library")
    kotlin("android")
}

android {
    namespace = "monok.core"
    compileSdk = 34

    defaultConfig {
        minSdk = 23
        consumerProguardFiles("consumer-rules.pro")
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    // Pure Kotlin + Android SDK only. Zero React Native or uni-app UTS imports.
}
