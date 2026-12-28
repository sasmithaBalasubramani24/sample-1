# MathLens – Smart Mathematics Learning Mobile Application

## 1. App Name

**MathLens – Smart Mathematics Learning Through Image Recognition**

## 2. App Description

MathLens is an educational mobile application designed to help students understand and solve mathematical problems easily.

Students can capture a photograph of a handwritten or printed mathematics question using their mobile phone, or upload an existing image. The application recognises the mathematical expression when a remote OCR endpoint is configured, or provides an offline demo mode with an editable sample expression, and then explains the solution step by step.

Instead of directly showing the final answer, MathLens provides hints to encourage students to think independently. It also generates similar practice questions and provides topic-wise performance reports to identify students' strengths and weaknesses.

The main objective of MathLens is to make mathematics learning easier, smarter, and more interactive.

## 3. Five Main Features

### 1. Image-Based Mathematics Question Recognition
Students can capture or upload an image of a handwritten or printed mathematics problem using the device camera or gallery. Image assets are validated for format, resolution, and size before recognition through a configured remote OCR endpoint; when no endpoint is configured, an offline demo mode supplies a deterministic sample expression that the student can edit before solving.

### 2. Step-by-Step Solution
The application explains the mathematical problem through clear, sequential steps so students can understand how the answer is obtained.

### 3. Smart Hint System
Before displaying the final answer, the application provides hints to help students think logically and solve problems independently.

### 4. Similar Practice Questions
Students can practise additional mathematics problems related to the original question to improve their knowledge and problem-solving skills.

### 5. Topic-Wise Performance Analysis
The application analyses students' practice performance and identifies topics where they need more improvement through a weakness report.

## 4. Sequence of Coding

The development of MathLens follows these coding stages:

1. **Project Setup:** Created the mobile application project using React Native and Expo and configured the development environment.

2. **User Interface Development:** Designed the application screens, layouts, buttons, navigation, and user interaction components.

3. **Image Capture and Upload:** Implemented the functionality for capturing mathematics questions using the mobile camera or selecting images from the gallery with `expo-image-picker`.

4. **OCR Integration:** Developed the image recognition module (`src/services/ocrService.js`) to validate images and extract mathematical text through a configured remote OCR endpoint, with an offline demo fallback.

5. **Mathematical Solution Module:** Developed the solver (`src/services/solverService.js`) to process recognised questions and generate step-by-step solutions, using a configured remote solver endpoint or a local deterministic maths engine.

6. **Hint Generation:** Implemented the hint functionality to guide students before revealing the final answer.

7. **Practice Question Module:** Developed functionality to provide similar mathematics practice questions.

8. **Performance Analysis:** Implemented topic-wise performance tracking to identify students' weak areas.

9. **Testing and Debugging:** Tested application functionality with Jest, corrected errors, and improved the application experience.

10. **APK Generation:** Configured Expo Application Services (EAS Build) in `eas.json` to generate the Android APK for installation on mobile devices.

## 5. Technical Aspects

| Technical Component | Description |
|---|---|
| Frontend | React Native (`react-native` 0.76.9) |
| Development Framework | Expo (`expo` ~52.0.0) |
| Programming Language | JavaScript |
| Navigation | React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`) |
| Image Capture and Upload | `expo-image-picker` (camera and gallery) with asset validation in `src/services/ocrService.js` |
| OCR / Question Recognition | `src/services/ocrService.js` — optional remote OCR API (`EXPO_PUBLIC_OCR_API_URL`, optional `EXPO_PUBLIC_OCR_API_KEY`) with a deterministic offline demo fallback; not on-device handwriting OCR |
| Solution Processing | `src/services/solverService.js` — optional remote solver API (`EXPO_PUBLIC_SOLVER_API_URL`) plus a local deterministic engine for linear/quadratic equations, fractions, arithmetic (BODMAS), algebra simplification, and geometry word problems |
| Local Data Storage | `@react-native-async-storage/async-storage` for accounts, saved problems, practice attempts, and performance history |
| Testing | Jest (`__tests__/`) for utilities, validation, OCR validation, and solver logic |
| Mobile Platform | Android (APK); `app.json` also contains iOS and web configuration |
| Application Packaging | Android APK |
| Build Service | Expo Application Services (EAS Build), `preview` profile in `eas.json` |
| Version Control | Git and GitHub |

**Technical Working:**

- React Native renders the mobile application interface, with Expo providing the development and runtime environment.
- React Navigation manages the authentication and main application stacks; `@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`, and `expo-status-bar` support the UI.
- `expo-image-picker` captures or selects an image, and `validateImageAsset()` checks the file format, resolution, size, and obvious blur/blank indicators.
- `recogniseMathImage()` posts the image to the configured remote OCR endpoint with a timeout, or falls back to a deterministic offline demo expression. The recognised expression is editable on `ScanProblemScreen` before solving.
- `solveMathProblem()` calls the configured remote solver endpoint or uses the local solver engine to classify the topic and difficulty, produce solution steps, hints, and similar practice questions.
- `SolutionScreen` reveals hints before allowing the student to view full steps or the final answer, and records similar-practice attempts; `computeWeaknessReport()` in `src/utils/mathUtils.js` produces the topic-wise report shown on `WeaknessReportScreen`.
- `AuthContext` and `ProblemContext` persist accounts, problem history, and practice data locally via AsyncStorage.
- EAS Build generates the Android APK for distribution.

## 6. Project Outcomes

The MathLens application provides the following outcomes:

- Makes mathematics learning easier and more interactive.
- Reduces the difficulty of understanding complex mathematical problems.
- Helps students learn the problem-solving process instead of memorising answers.
- Encourages independent learning through hints.
- Improves mathematical knowledge through additional practice questions.
- Helps students identify their weak mathematical topics.
- Provides a convenient mobile-based learning experience.

The overall outcome is to develop a smart educational application that supports students in improving their mathematical understanding and confidence.

## 7. How Does the Application Reach the End User?

MathLens is developed as an Android mobile application and distributed to end users through an APK file.

The application reaches students through the following process:

1. The developer completes the application development using React Native and Expo.
2. The application is tested to ensure that its main features work correctly.
3. The developer generates an Android APK using Expo Application Services (EAS Build) with the `preview` profile in `eas.json`.
4. The generated APK file can be shared through a sharing platform, website, or other distribution source.
5. Students receive the APK download link or QR code.
6. Students download the APK file to their Android mobile phones.
7. Students install the application by following the Android installation instructions.
8. After installation, students can open MathLens and use its available learning features.

**End User Delivery Flow:**

Developer → Application Development → Testing → APK Generation → APK Distribution → Student Downloads → Installation → MathLens Usage

This method allows students to access the application directly on their Android mobile devices without requiring the development environment.

## 8. Application Workflow

The MathLens application follows this workflow:

1. **Open Application:** The student opens the MathLens mobile application.
2. **Select Mathematics Question:** The student captures an image or uploads an existing image containing a mathematics problem.
3. **Image Processing:** The application validates the selected image and checks its format, resolution, and size.
4. **Question Recognition:** A configured remote OCR endpoint extracts the mathematical question, or the offline demo mode supplies an editable sample expression.
5. **Question Processing:** The recognised question is passed to the mathematical solver module.
6. **Hint Generation:** The application provides hints to guide the student towards the solution.
7. **Step-by-Step Explanation:** The application displays the solution with explanations for each step.
8. **Practice Questions:** Students can attempt similar questions to strengthen their understanding.
9. **Performance Analysis:** The application tracks practice performance and identifies weak topics.
10. **Learning Improvement:** Students use the performance report to focus on topics that require improvement.

### Workflow Diagram

```mermaid
flowchart TD
    A[Open MathLens App] --> B[Capture or Upload Image]
    B --> C[Image Validation]
    C --> D[OCR Question Recognition]
    D --> E[Mathematical Solver]
    E --> F[Display Hints]
    F --> G[Step-by-Step Solution]
    G --> H[Similar Practice Questions]
    H --> I[Track Student Performance]
    I --> J[Topic-Wise Weakness Report]
    J --> K[Improve Mathematics Learning]
```

## 9. Future Feature Enhancements

The following features are proposed for future versions of MathLens and are not implemented in the current build:

1. **AI-Powered Personalised Learning:** Introduce intelligent learning recommendations based on individual student performance.

2. **Voice-Based Question Input:** Allow students to speak mathematical questions instead of capturing images.

3. **Multilingual Support:** Provide explanations in regional languages to support students from different backgrounds.

4. **Advanced Mathematical Recognition:** Improve recognition of handwritten equations, graphs, fractions, and complex mathematical expressions.

5. **Student Progress Dashboard:** Provide detailed progress charts, learning statistics, and improvement reports.

6. **Difficulty-Based Practice:** Generate beginner, intermediate, and advanced questions based on student ability.

7. **Offline Learning Support:** Allow students to access selected learning materials without an internet connection.

8. **Gamification:** Introduce points, badges, achievements, and learning challenges to encourage students.

9. **Teacher Monitoring:** Provide a teacher dashboard to monitor student progress and identify learning difficulties.

10. **Cloud-Based Data Synchronisation:** Allow students to securely access their learning progress across multiple devices.
