import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAck } from '../components/AckDialog';
import { TopicBadge } from '../components/StatusBadge';
import { useProblems } from '../context/ProblemContext';
import { recogniseMathImage } from '../services/ocrService';
import { solveMathProblem } from '../services/solverService';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import { formatMathExpression, identifyTopic } from '../utils/mathUtils';
import { validateMathQuestion } from '../utils/validation';

export default function ScanProblemScreen({ navigation }) {
  const { showAck } = useAck();
  const { addProblem } = useProblems();
  const [imageAsset, setImageAsset] = useState(null);
  const [recognising, setRecognising] = useState(false);
  const [solving, setSolving] = useState(false);
  const [expression, setExpression] = useState('');
  const [ocrWarning, setOcrWarning] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [detectedConfidence, setDetectedConfidence] = useState(null);

  const pickImage = async (source) => {
    setErrorMessage('');
    setOcrWarning('');
    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        const msg =
          source === 'camera'
            ? 'Please allow camera access in settings to photograph maths problems.'
            : 'Please allow photo library access to upload a maths problem.';
        showAck('Permission Required', msg);
        return;
      }

      const pickerOptions = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
        base64: false,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (result.canceled || !result.assets || !result.assets.length) {
        showAck('Cancelled', source === 'camera' ? 'Camera capture was cancelled.' : 'Image selection was cancelled.');
        return;
      }

      setImageAsset(result.assets[0]);
      setExpression('');
      setDetectedConfidence(null);
      setPreviewExpanded(false);
      showAck('Image Selected', source === 'camera' ? 'Photo captured successfully.' : 'Image uploaded successfully.');
    } catch (err) {
      const msg = 'Unable to open the camera or gallery on this device. You can also type the problem below.';
      setErrorMessage(msg);
      showAck('Action Failed', msg);
    }
  };

  const handleRecognise = async () => {
    if (!imageAsset || recognising) return;
    setRecognising(true);
    setErrorMessage('');
    setOcrWarning('');
    try {
      const result = await recogniseMathImage(imageAsset);
      setExpression(result.expression);
      setDetectedConfidence(result.confidence);
      if (result.warning) {
        setOcrWarning(result.warning);
      }
      showAck('Recognition Complete', result.warning ? `Text extracted with a note: ${result.warning}` : 'Maths problem recognised. You can edit it before solving.');
    } catch (err) {
      const msg = err?.message || 'Recognition failed. Please retake a clearer photo or enter the question manually.';
      setErrorMessage(msg);
      showAck('Recognition Failed', msg);
    } finally {
      setRecognising(false);
    }
  };

  const handleRetake = () => {
    setImageAsset(null);
    setExpression('');
    setOcrWarning('');
    setErrorMessage('');
    setDetectedConfidence(null);
    setPreviewExpanded(false);
    showAck('Image Cleared', 'You can capture or upload a new problem image.');
  };

  const togglePreview = () => {
    const expanded = !previewExpanded;
    setPreviewExpanded(expanded);
    showAck(
      expanded ? 'Preview Expanded' : 'Preview Shrunk',
      expanded ? 'The image preview was enlarged.' : 'The image preview was resized.'
    );
  };

  const handleSolve = async () => {
    if (solving) return;
    const validationError = validateMathQuestion(expression);
    if (validationError) {
      setErrorMessage(validationError);
      showAck('Invalid Question', validationError);
      return;
    }

    setSolving(true);
    setErrorMessage('');
    try {
      const cleaned = formatMathExpression(expression);
      const solution = await solveMathProblem(cleaned);
      const result = addProblem({
        question: solution.question,
        topic: solution.topic,
        difficulty: solution.difficulty,
        solutionSteps: solution.solutionSteps,
        finalAnswer: solution.finalAnswer,
        hints: solution.hints,
        imageUri: imageAsset?.uri || null,
        completed: false,
        status: 'pending',
        userAnswer: '',
      });

      const targetProblem = result && result.problem
        ? result.problem
        : {
            ...solution,
            id: `prob-${Date.now()}`,
            status: 'pending',
            completed: false,
            createdAt: new Date().toISOString(),
            practiceAttempts: [],
          };

      const wasDuplicate = result?.added === false;
      showAck(
        wasDuplicate ? 'Problem Already Saved' : 'Problem Solved',
        wasDuplicate
          ? 'This problem was already saved recently. Opening the existing solution.'
          : 'Solution generated and saved to your history.',
        () => {
          navigation.navigate('Solution', { problemId: targetProblem.id, problem: targetProblem });
        }
      );
    } catch (err) {
      const msg = err?.message || 'Could not generate a solution right now. Please try again.';
      setErrorMessage(msg);
      showAck('Solve Failed', msg);
    } finally {
      setSolving(false);
    }
  };

  const detectedTopic = expression.trim() ? identifyTopic(expression) : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Capture or Upload a Problem</Text>
          <Text style={styles.subheading}>
            Keep the maths question well-lit and centered. You can edit any recognised text before
            solving.
          </Text>

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {ocrWarning ? (
            <View style={styles.warningBanner}>
              <Ionicons name="information-circle" size={18} color={colors.warning} />
              <Text style={styles.warningText}>{ocrWarning}</Text>
            </View>
          ) : null}

          {/* Image Picker or Preview Card */}
          <View style={styles.card}>
            {imageAsset ? (
              <View>
                <TouchableOpacity activeOpacity={0.9} onPress={togglePreview}>
                  <Image
                    source={{ uri: imageAsset.uri }}
                    style={[styles.previewImage, previewExpanded && styles.previewExpanded]}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                <View style={styles.previewActions}>
                  <AppButton
                    title={previewExpanded ? 'Shrink' : 'Preview'}
                    icon={previewExpanded ? 'contract-outline' : 'expand-outline'}
                    variant="soft"
                    size="sm"
                    fullWidth={false}
                    onPress={togglePreview}
                  />
                  <AppButton
                    title="Retake"
                    icon="camera-reverse-outline"
                    variant="outline"
                    size="sm"
                    fullWidth={false}
                    onPress={handleRetake}
                  />
                  <AppButton
                    title="Cancel"
                    icon="close-outline"
                    variant="ghost"
                    size="sm"
                    fullWidth={false}
                    onPress={() => {
                      showAck('Scan Cancelled', 'Returning to your problems.', () => {
                        navigation.goBack();
                      });
                    }}
                  />
                </View>

                <AppButton
                  title="Recognise Problem"
                  icon="scan-outline"
                  onPress={handleRecognise}
                  loading={recognising}
                  style={styles.recogniseBtn}
                />
              </View>
            ) : (
              <View style={styles.pickerPlaceholder}>
                <Text style={styles.placeholderEmoji}>📷</Text>
                <Text style={styles.placeholderTitle}>No image selected yet</Text>
                <Text style={styles.placeholderHint}>
                  Snap a clear photo of your notebook or choose an image from your gallery.
                </Text>
                <View style={styles.sourceButtons}>
                  <AppButton
                    title="Camera"
                    icon="camera-outline"
                    onPress={() => pickImage('camera')}
                    style={styles.halfBtn}
                  />
                  <AppButton
                    title="Gallery"
                    icon="images-outline"
                    variant="secondary"
                    onPress={() => pickImage('gallery')}
                    style={styles.halfBtn}
                  />
                </View>
              </View>
            )}
          </View>

          {/* Editable Recognised Question */}
          <View style={styles.card}>
            <View style={styles.editorHeader}>
              <Text style={styles.editorTitle}>Recognised Maths Question</Text>
              {detectedTopic ? <TopicBadge topic={detectedTopic} /> : null}
            </View>

            {detectedConfidence !== null ? (
              <Text style={styles.confidenceText}>
                OCR confidence: {Math.round(detectedConfidence * 100)}% — fix any mistakes before
                solving.
              </Text>
            ) : null}

            <AppTextInput
              value={expression}
              onChangeText={(text) => {
                setExpression(text);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="e.g. 2x + 6 = 14 or 3/4 + 1/2"
              multiline
              numberOfLines={3}
              leftIcon="calculator-outline"
              autoCapitalize="none"
              style={styles.expressionInput}
            />

            <View style={styles.quickExamplesRow}>
              {['3x + 5 = 20', '2/3 + 1/6', 'x^2 - 5x + 6 = 0'].map((sample) => (
                <TouchableOpacity
                  key={sample}
                  onPress={() => {
                    setExpression(sample);
                    setErrorMessage('');
                    showAck('Example Selected', `"${sample}" was added to the question field.`);
                  }}
                  style={styles.quickChip}
                >
                  <Text style={styles.quickChipText}>{sample}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <AppButton
              title="Solve Problem"
              icon="sparkles-outline"
              size="lg"
              onPress={handleSolve}
              loading={solving}
              disabled={!expression.trim()}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  heading: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  subheading: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  pickerPlaceholder: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  placeholderEmoji: {
    fontSize: 44,
    marginBottom: spacing.sm,
  },
  placeholderTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  placeholderHint: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    textAlign: 'center',
    marginBottom: spacing.lg,
    maxWidth: 280,
    lineHeight: 20,
  },
  sourceButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  halfBtn: {
    flex: 1,
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceAlt,
  },
  previewExpanded: {
    height: 360,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  recogniseBtn: {
    marginTop: spacing.xs,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  editorTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  confidenceText: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    marginBottom: spacing.sm,
  },
  expressionInput: {
    marginBottom: spacing.sm,
  },
  quickExamplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  quickChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  quickChipText: {
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
    fontWeight: fontWeights.semibold,
  },
});
