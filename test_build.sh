#!/bin/bash
./gradlew lint
./gradlew test
./gradlew assembleDebug --offline
