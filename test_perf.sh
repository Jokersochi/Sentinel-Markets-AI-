#!/bin/bash
echo "Testing build..."
./gradlew assembleDebug --no-configuration-cache
echo "Running tests..."
./gradlew test --no-configuration-cache
