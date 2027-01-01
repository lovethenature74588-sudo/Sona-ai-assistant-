# Keep Kotlin/JSON models and foreground service entry points intact
-keepattributes *Annotation*
-keep class com.sonaai.app.service.** { *; }
-keep class com.sonaai.app.model.** { *; }
