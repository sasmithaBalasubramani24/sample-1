# MathLens – Smart Mathematics Learning Through Image Recognition

## App Name
**MathLens** (MathLens – Smart Mathematics Learning Through Image Recognition)

## Description
MathLens is an educational mobile application designed to help students understand and solve mathematical problems easily.

Students can capture a photograph of a handwritten or printed mathematics question using their mobile phone, or upload an existing image from the gallery. The application recognises the mathematical expression when a remote OCR endpoint is configured, or provides an offline demo mode with an editable sample expression when no endpoint is configured. The recognised question can then be solved step by step.

Instead of showing only the final answer, MathLens provides hints to encourage students to think independently. It also generates similar practice questions and provides a topic-wise weakness report to help students identify areas that need improvement.

The main objective of MathLens is to make mathematics learning easier, smarter, and more interactive.

## 5 Features
1. **Image-Based Mathematics Question Recognition**  
   Students can capture or upload an image of a handwritten or printed mathematics problem using the device camera or gallery. The selected image is validated for format, resolution, and size before recognition. MathLens uses a configured remote OCR endpoint for text extraction and falls back to an offline demo mode with a deterministic sample expression when no endpoint is configured.

2. **Step-by-Step Solution**  
   The application explains the mathematical problem through clear, sequential steps so students can understand how the answer is obtained, not just the final result.

3. **Smart Hint System**  
   Before displaying the full solution and final answer, the application provides hints to guide students logically and help them solve problems independently.

4. **Similar Practice Questions**  
   After solving a problem, students can attempt similar mathematics questions related to the same topic to strengthen understanding and improve problem-solving skills.

5. **Topic-Wise Performance Analysis (Weakness Report)**  
   The application tracks solved problems and practice attempts, then generates a topic-wise performance report that highlights strengths, weak areas, and accuracy to support focused learning.

## Sequence of Coding
The development of MathLens followed these coding stages:

1. **Project Setup** – Created the mobile application project using React Native and Expo, and configured the required dependencies and development environment.
2. **User Interface Development** – Designed screens, layouts, buttons, navigation flows, and reusable UI components.
3. **Authentication & Session Handling** – Implemented user registration/login flow and local session handling using context and AsyncStorage.
4. **Image Capture and Upload** – Implemented camera capture and gallery selection using `expo-image-picker`, including image asset validation.
5. **OCR Integration** – Developed the recognition module (`src/services/ocrService.js`) to extract mathematical text via a configured remote OCR endpoint, with an offline demo fallback.
6. **Mathematical Solution Module** – Developed the solver (`src/services/solverService.js`) to classify topic/difficulty and generate step-by-step solutions using a remote solver endpoint or a local deterministic maths engine.
7. **Hint Generation** – Added hint display before revealing full steps and the final answer to encourage independent thinking.
8. **Practice Question Module** – Implemented similar question generation and practice attempt tracking.
9. **Performance Analysis** – Built topic-wise grouping and weakness reporting using saved problem/practice data (`src/utils/mathUtils.js` and report screens).
10. **Testing and Debugging** – Tested core utilities and solver/validation logic with Jest, fixed issues, and improved the user experience.
11. **APK Generation** – Configured Expo Application Services (EAS Build) in `eas.json` to generate the Android APK for installation.

## Technical Aspects

| Technical Component | Description |
|---|---|
| Frontend | React Native (`react-native` 0.76.9) |
| Development Framework | Expo (`expo` ~52.0.0) |
| Programming Language | JavaScript |
| Navigation | React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`) |
| State Management | React Context API (`AuthContext`, `ProblemContext`) |
| Image Capture & Upload | `expo-image-picker` (camera and gallery) |
| Image Validation | Format, size, resolution, and basic quality checks in `src/services/ocrService.js` |
| OCR / Question Recognition | `src/services/ocrService.js` — optional remote OCR API (`EXPO_PUBLIC_OCR_API_URL`, optional `EXPO_PUBLIC_OCR_API_KEY`) with deterministic offline demo fallback |
| Solution Processing | `src/services/solverService.js` — optional remote solver API (`EXPO_PUBLIC_SOLVER_API_URL`) plus local deterministic engine for linear/quadratic equations, fractions, arithmetic (BODMAS), algebra simplification, and geometry word problems |
| Local Data Storage | `@react-native-async-storage/async-storage` for accounts, session, saved problems, and practice history |
| UI Support Libraries | `@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`, `expo-status-bar` |
| Testing | Jest (`jest`) with tests in `__tests__/` for utilities, validation, OCR validation, and solver logic |
| Mobile Platform | Android (APK); project also includes Expo configuration for iOS and web |
| Build / Packaging | Expo Application Services (EAS Build), `preview` profile in `eas.json` |
| Version Control | Git and GitHub |

**Technical Working (Summary):**
- React Native + Expo render the mobile UI and handle cross-platform app runtime.
- React Navigation manages authentication and main app navigation stacks.
- `expo-image-picker` captures/selects an image, and `validateImageAsset()` checks the image before recognition.
- `recogniseMathImage()` sends the image to a configured remote OCR endpoint (with timeout handling) or returns an offline demo expression.
- `solveMathProblem()` generates hints, step-by-step explanation, topic/difficulty, and similar practice questions using a remote solver or local solver engine.
- `SolutionScreen` reveals hints before full steps/final answer and records practice attempts.
- `computeWeaknessReport()` calculates topic-wise performance for the Weakness Report screen.
- `AuthContext` and `ProblemContext` persist user and learning data locally using AsyncStorage.
- EAS Build packages the app as an Android APK for distribution.

## Outcomes
The MathLens application provides the following outcomes:

- Makes mathematics learning easier and more interactive.
- Reduces the difficulty of understanding complex mathematical problems.
- Helps students learn the problem-solving process instead of memorising answers.
- Encourages independent learning through guided hints.
- Improves mathematical knowledge through similar practice questions.
- Helps students identify weak mathematical topics through performance analysis.
- Provides a convenient mobile-based learning experience.

Overall, MathLens supports students in improving their mathematical understanding, confidence, and practice habits.

## End User (How the Application Reaches the End User)
MathLens is developed as an Android mobile application and distributed to end users through an APK file.

The application reaches students through the following process:

1. The developer completes the application development using React Native and Expo.
2. The application is tested to ensure the main features work correctly.
3. An Android APK is generated using Expo Application Services (EAS Build) with the `preview` profile in `eas.json`.
4. The generated APK file is shared through a website, drive link, QR code, or another distribution platform.
5. Students receive the APK download link or QR code.
6. Students download the APK file to their Android mobile phones.
7. Students install the application by allowing installation from trusted/unknown sources (if required by the device).
8. After installation, students open MathLens, register/login, and start using the learning features.

**End User Delivery Flow:**  
Developer → Application Development → Testing → APK Generation → APK Distribution → Student Downloads → Installation → MathLens Usage

This method allows students to access the application directly on Android devices without needing the development environment.

## Workflow
The MathLens application follows this workflow:

1. **Open Application** – The student opens the MathLens mobile application.
2. **Register/Login** – The student creates an account or logs in to access saved learning data.
3. **Select Mathematics Question** – The student captures an image or uploads an existing image containing a mathematics problem.
4. **Image Processing** – The application validates the selected image (format, size, and quality checks).
5. **Question Recognition** – A configured remote OCR endpoint extracts the mathematical question, or offline demo mode provides an editable sample expression.
6. **Question Processing** – The recognised question is sent to the solver module for analysis.
7. **Hint Generation** – The application displays hints to guide the student toward the solution.
8. **Step-by-Step Explanation** – The application shows the solution steps and final answer in a clear sequence.
9. **Practice Questions** – The student attempts similar questions to strengthen understanding.
10. **Performance Analysis** – The app tracks performance and updates the topic-wise weakness report.
11. **Learning Improvement** – The student reviews weak areas and continues practicing.

### Workflow Diagram

```mermaid
flowchart TD
    A[Open MathLens App] --> B[Register / Login]
    B --> C[Capture or Upload Maths Question Image]
    C --> D[Image Validation]
    D --> E[OCR Question Recognition / Offline Demo Fallback]
    E --> F[Maths Solver Processing]
    F --> G[Show Hints]
    G --> H[Step-by-Step Solution and Final Answer]
    H --> I[Similar Practice Questions]
    I --> J[Track Practice Performance]
    J --> K[Topic-Wise Weakness Report]
    K --> L[Improve Mathematics Learning]
```

## Future Feature Enhancement
The following features are proposed for future versions of MathLens and are not fully implemented in the current build:

1. **AI-Powered Personalised Learning** – Provide intelligent recommendations based on individual student performance.
2. **Voice-Based Question Input** – Allow students to speak mathematical questions instead of capturing images.
3. **Multilingual Support** – Provide explanations in regional languages for better accessibility.
4. **Advanced Mathematical Recognition** – Improve recognition for complex handwriting, graphs, matrices, and advanced expressions.
5. **Student Progress Dashboard** – Add detailed progress charts, learning streaks, and improvement analytics.
6. **Difficulty-Based Practice** – Generate beginner, intermediate, and advanced questions based on student ability.
7. **Offline Learning Support** – Enable selected solving/practice features without internet connectivity.
8. **Gamification** – Add points, badges, achievements, and challenges to motivate learners.
9. **Teacher/Parent Monitoring** – Provide a dashboard to monitor student progress and learning difficulties.
10. **Cloud-Based Data Synchronisation** – Sync learning progress securely across multiple devices.
